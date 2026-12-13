-- ============================================================================
-- KEBIJAKAN ROW LEVEL SECURITY (RLS) PORTAL KELAS LEVANTRA
-- ============================================================================

-- 1. Aktifkan RLS pada seluruh tabel
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homeroom_teacher ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_weekly_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moment_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moment_comments ENABLE ROW LEVEL SECURITY;

-- 2. Fungsi pengecekan role Admin (SECURITY DEFINER agar terhindar dari rekursi RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- 3. KEBIJAKAN TABEL PROFILES
-- ============================================================================
DROP POLICY IF EXISTS "Publik baca profil dasar" ON public.profiles;
CREATE POLICY "Publik baca profil dasar"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "User update profil sendiri tanpa ubah role" ON public.profiles;
CREATE POLICY "User update profil sendiri tanpa ubah role"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

DROP POLICY IF EXISTS "Admin kelola semua profil" ON public.profiles;
CREATE POLICY "Admin kelola semua profil"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 4. AKSES BACA PUBLIK UNTUK SELURUH INFORMASI KELAS
-- ============================================================================
DROP POLICY IF EXISTS "Publik baca siswa" ON public.students;
CREATE POLICY "Publik baca siswa"
  ON public.students FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca wali kelas" ON public.homeroom_teacher;
CREATE POLICY "Publik baca wali kelas"
  ON public.homeroom_teacher FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca review" ON public.website_reviews;
CREATE POLICY "Publik baca review"
  ON public.website_reviews FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca jadwal" ON public.class_schedules;
CREATE POLICY "Publik baca jadwal"
  ON public.class_schedules FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca aset jadwal" ON public.schedule_assets;
CREATE POLICY "Publik baca aset jadwal"
  ON public.schedule_assets FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca pemasukan kas" ON public.cash_weekly_payments;
CREATE POLICY "Publik baca pemasukan kas"
  ON public.cash_weekly_payments FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca pengeluaran kas" ON public.cash_expenses;
CREATE POLICY "Publik baca pengeluaran kas"
  ON public.cash_expenses FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca momen" ON public.moment_posts;
CREATE POLICY "Publik baca momen"
  ON public.moment_posts FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca like" ON public.moment_likes;
CREATE POLICY "Publik baca like"
  ON public.moment_likes FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca komentar" ON public.moment_comments;
CREATE POLICY "Publik baca komentar"
  ON public.moment_comments FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================================
-- 5. INTERAKSI PENGGUNA LOGIN (REVIEW, LIKE, KOMENTAR)
-- ============================================================================
DROP POLICY IF EXISTS "User login kirim review" ON public.website_reviews;
CREATE POLICY "User login kirim review"
  ON public.website_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "User login like momen" ON public.moment_likes;
CREATE POLICY "User login like momen"
  ON public.moment_likes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "User login unlike momen" ON public.moment_likes;
CREATE POLICY "User login unlike momen"
  ON public.moment_likes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "User login komentar momen" ON public.moment_comments;
CREATE POLICY "User login komentar momen"
  ON public.moment_comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 6. HAK KELOLA PENUH UNTUK ADMIN KELAS
-- ============================================================================
DROP POLICY IF EXISTS "Admin kelola siswa" ON public.students;
CREATE POLICY "Admin kelola siswa"
  ON public.students FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola wali kelas" ON public.homeroom_teacher;
CREATE POLICY "Admin kelola wali kelas"
  ON public.homeroom_teacher FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin hapus review" ON public.website_reviews;
CREATE POLICY "Admin hapus review"
  ON public.website_reviews FOR DELETE
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola jadwal" ON public.class_schedules;
CREATE POLICY "Admin kelola jadwal"
  ON public.class_schedules FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola aset jadwal" ON public.schedule_assets;
CREATE POLICY "Admin kelola aset jadwal"
  ON public.schedule_assets FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola pemasukan kas" ON public.cash_weekly_payments;
CREATE POLICY "Admin kelola pemasukan kas"
  ON public.cash_weekly_payments FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola pengeluaran kas" ON public.cash_expenses;
CREATE POLICY "Admin kelola pengeluaran kas"
  ON public.cash_expenses FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola momen" ON public.moment_posts;
CREATE POLICY "Admin kelola momen"
  ON public.moment_posts FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin hapus komentar" ON public.moment_comments;
CREATE POLICY "Admin hapus komentar"
  ON public.moment_comments FOR DELETE
  TO authenticated
  USING (public.is_admin());