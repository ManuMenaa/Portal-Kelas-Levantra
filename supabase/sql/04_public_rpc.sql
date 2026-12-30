-- 1. Ringkasan Uang Kas Publik (hanya mengembalikan 3 angka agregat)
--    - Tanpa parameter: total keseluruhan.
--    - Dengan `p_year`: ringkasan satu tahun.
--    - Dengan `p_month` + `p_year`: ringkasan satu bulan tertentu.
CREATE OR REPLACE FUNCTION public.get_cash_summary(
  p_month INT DEFAULT NULL,
  p_year INT DEFAULT NULL
)
RETURNS TABLE (
  total_pemasukan NUMERIC(14, 2),
  total_pengeluaran NUMERIC(14, 2),
  saldo NUMERIC(14, 2)
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_month IS NOT NULL AND (p_month < 1 OR p_month > 12) THEN
    RAISE EXCEPTION 'Parameter p_month harus di antara 1 sampai 12.'
      USING ERRCODE = '22023';
  END IF;

  IF p_year IS NOT NULL AND (p_year < 2000 OR p_year > 2100) THEN
    RAISE EXCEPTION 'Parameter p_year tidak valid.'
      USING ERRCODE = '22023';
  END IF;

  IF p_month IS NOT NULL AND p_year IS NULL THEN
    RAISE EXCEPTION 'Parameter p_year wajib diisi jika p_month ditentukan.'
      USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  SELECT
    COALESCE(inc.total, 0)::NUMERIC(14, 2) AS total_pemasukan,
    COALESCE(exp.total, 0)::NUMERIC(14, 2) AS total_pengeluaran,
    (COALESCE(inc.total, 0) - COALESCE(exp.total, 0))::NUMERIC(14, 2) AS saldo
  FROM (
    SELECT SUM(amount) AS total
    FROM public.cash_weekly_payments
    WHERE (p_month IS NULL OR month = p_month)
      AND (p_year IS NULL OR year = p_year)
  ) AS inc
  CROSS JOIN (
    SELECT SUM(amount) AS total
    FROM public.cash_expenses
    WHERE (p_month IS NULL OR EXTRACT(MONTH FROM expense_date)::INT = p_month)
      AND (p_year IS NULL OR EXTRACT(YEAR FROM expense_date)::INT = p_year)
  ) AS exp;
END;
$$;

REVOKE ALL ON FUNCTION public.get_cash_summary(INT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_cash_summary(INT, INT) TO anon, authenticated;

-- 2. Profil Publik Aman untuk Penulis Review & Komentar
--    - Hanya mengembalikan `id`, `full_name`, dan `avatar_url` (TANPA email, role, student_id).
--    - Dibatasi hanya untuk pengguna yang memang pernah menulis review atau komentar
--      (atau pemilik sesi sendiri), agar akun pasif tidak bisa ditelusuri dari luar.
CREATE OR REPLACE FUNCTION public.get_public_profiles(
  p_user_ids UUID[]
)
RETURNS TABLE (
  id UUID,
  full_name VARCHAR(100),
  avatar_url TEXT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_user_ids IS NULL OR COALESCE(array_length(p_user_ids, 1), 0) = 0 THEN
    RETURN;
  END IF;

  IF array_length(p_user_ids, 1) > 200 THEN
    RAISE EXCEPTION 'Maksimal 200 ID pengguna per permintaan.'
      USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  SELECT p.id, p.full_name, p.avatar_url
  FROM public.profiles AS p
  WHERE p.id = ANY(p_user_ids)
    AND (
      p.id = auth.uid()
      OR EXISTS (
        SELECT 1
        FROM public.website_reviews AS r
        WHERE r.user_id = p.id
      )
      OR EXISTS (
        SELECT 1
        FROM public.moment_comments AS c
        WHERE c.user_id = p.id
      )
    );
END;
$$;

REVOKE ALL ON FUNCTION public.get_public_profiles(UUID[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_profiles(UUID[]) TO anon, authenticated;

-- 3. RPC Khusus Admin untuk Memetakan `student_id` atau Mengubah `role`
--    Dipakai karena `GRANT UPDATE` kolom sensitif pada `public.profiles` ditutup untuk role `authenticated`.
CREATE OR REPLACE FUNCTION public.admin_update_profile_access(
  p_user_id UUID,
  p_role public.user_role DEFAULT NULL,
  p_student_id UUID DEFAULT NULL,
  p_update_student_id BOOLEAN DEFAULT FALSE
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated public.profiles;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Hanya admin kelas yang diizinkan mengubah akses profil.'
      USING ERRCODE = '42501';
  END IF;

  IF p_user_id = auth.uid() AND p_role IS NOT NULL AND p_role <> 'admin' THEN
    RAISE EXCEPTION 'Admin tidak dapat menurunkan role miliknya sendiri melalui RPC ini.'
      USING ERRCODE = '22023';
  END IF;

  UPDATE public.profiles
  SET
    role = COALESCE(p_role, role),
    student_id = CASE
      WHEN p_update_student_id THEN p_student_id
      ELSE student_id
    END
  WHERE id = p_user_id
  RETURNING * INTO v_updated;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profil pengguna tidak ditemukan.'
      USING ERRCODE = 'P0002';
  END IF;

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_profile_access(UUID, public.user_role, UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_profile_access(UUID, public.user_role, UUID, BOOLEAN) TO authenticated;
