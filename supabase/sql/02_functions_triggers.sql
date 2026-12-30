-- 1. Helper pengecekan role admin (digunakan di RLS dan RPC admin)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 2. Helper pengecekan apakah akun terpetakan sebagai siswa LEVANTRA
CREATE OR REPLACE FUNCTION public.is_levantra_student()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND student_id IS NOT NULL
  );
$$;

REVOKE ALL ON FUNCTION public.is_levantra_student() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_levantra_student() TO authenticated;

-- 3. Auto-update kolom `updated_at`
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_students_updated_at ON public.students;
CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_homeroom_teacher_updated_at ON public.homeroom_teacher;
CREATE TRIGGER trg_homeroom_teacher_updated_at
  BEFORE UPDATE ON public.homeroom_teacher
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_schedule_assets_updated_at ON public.schedule_assets;
CREATE TRIGGER trg_schedule_assets_updated_at
  BEFORE UPDATE ON public.schedule_assets
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Auto-buat baris `public.profiles` setiap kali user baru mendaftar di `auth.users`
--    Keamanan: `role` selalu 'user' dan `student_id` selalu NULL (tidak pernah diambil dari metadata klien).
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
  v_full_name TEXT;
  v_avatar_url TEXT;
BEGIN
  v_email := COALESCE(NEW.email, '');

  v_full_name := LEFT(
    COALESCE(
      NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(split_part(v_email, '@', 1), ''),
      'Pengguna'
    ),
    100
  );

  v_avatar_url := NULLIF(btrim(NEW.raw_user_meta_data ->> 'avatar_url'), '');
  IF v_avatar_url IS NOT NULL AND v_avatar_url !~ '^https://' THEN
    v_avatar_url := NULL;
  END IF;

  INSERT INTO public.profiles (id, student_id, full_name, email, avatar_url, role)
  VALUES (NEW.id, NULL, v_full_name, v_email, v_avatar_url, 'user')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 5. Sinkronisasi email jika pengguna mengubah email melalui Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_auth_user_email_updated()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email IS DISTINCT FROM OLD.email AND NEW.email IS NOT NULL THEN
    UPDATE public.profiles
    SET email = NEW.email
    WHERE id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_auth_user_email_updated() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;
CREATE TRIGGER on_auth_user_email_updated
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_auth_user_email_updated();

-- 6. Proteksi kolom sensitif `public.profiles` (defense-in-depth selain GRANT kolom)
--    PENTING: Sengaja TIDAK memakai SECURITY DEFINER agar `current_user` tetap
--    mencerminkan pemanggil asli (SQL Editor/postgres/service_role/RPC tetap bisa update).
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF NOT public.is_admin() THEN
      IF NEW.role IS DISTINCT FROM OLD.role
         OR NEW.student_id IS DISTINCT FROM OLD.student_id
         OR NEW.id IS DISTINCT FROM OLD.id
         OR NEW.email IS DISTINCT FROM OLD.email
         OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
        RAISE EXCEPTION 'Tidak diizinkan mengubah kolom sensitif profil.'
          USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;

  NEW.full_name := btrim(NEW.full_name);
  IF char_length(NEW.full_name) = 0 THEN
    RAISE EXCEPTION 'Nama lengkap tidak boleh kosong.'
      USING ERRCODE = '22023';
  END IF;

  IF NEW.avatar_url IS NOT NULL THEN
    NEW.avatar_url := NULLIF(btrim(NEW.avatar_url), '');
    IF NEW.avatar_url IS NOT NULL AND NEW.avatar_url !~ '^https://' THEN
      RAISE EXCEPTION 'URL avatar harus menggunakan protokol https://.'
        USING ERRCODE = '22023';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_sensitive_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_sensitive_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_sensitive_columns();

-- 7. Sinkronisasi otomatis `moment_posts.likes_count` dari `moment_likes`
--    Memakai COUNT(*) agar selalu akurat tanpa risiko selisih saat klik bersamaan.
CREATE OR REPLACE FUNCTION public.sync_moment_likes_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.moment_posts
    SET likes_count = (
      SELECT COUNT(*)::INT
      FROM public.moment_likes
      WHERE post_id = NEW.post_id
    )
    WHERE id = NEW.post_id;
    RETURN NEW;

  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.moment_posts
    SET likes_count = (
      SELECT COUNT(*)::INT
      FROM public.moment_likes
      WHERE post_id = OLD.post_id
    )
    WHERE id = OLD.post_id;
    RETURN OLD;

  ELSIF TG_OP = 'UPDATE' AND NEW.post_id IS DISTINCT FROM OLD.post_id THEN
    UPDATE public.moment_posts
    SET likes_count = (
      SELECT COUNT(*)::INT
      FROM public.moment_likes
      WHERE post_id = OLD.post_id
    )
    WHERE id = OLD.post_id;

    UPDATE public.moment_posts
    SET likes_count = (
      SELECT COUNT(*)::INT
      FROM public.moment_likes
      WHERE post_id = NEW.post_id
    )
    WHERE id = NEW.post_id;
    RETURN NEW;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

REVOKE ALL ON FUNCTION public.sync_moment_likes_count() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_sync_moment_likes_count ON public.moment_likes;
CREATE TRIGGER trg_sync_moment_likes_count
  AFTER INSERT OR DELETE OR UPDATE OF post_id ON public.moment_likes
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_moment_likes_count();
