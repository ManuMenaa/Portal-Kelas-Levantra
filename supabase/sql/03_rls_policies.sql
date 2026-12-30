-- 1. Aktifkan RLS pada seluruh 11 tabel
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

-- 2. Hardening GRANT dasar
--    `anon` sama sekali tidak diberi akses tulis, dan tidak diberi akses baca ke `profiles` maupun `cash_weekly_payments`.
REVOKE ALL ON TABLE public.profiles FROM anon;
REVOKE ALL ON TABLE public.cash_weekly_payments FROM anon;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE
  public.students,
  public.homeroom_teacher,
  public.website_reviews,
  public.class_schedules,
  public.schedule_assets,
  public.cash_expenses,
  public.moment_posts,
  public.moment_likes,
  public.moment_comments
FROM anon;

GRANT SELECT ON TABLE
  public.students,
  public.homeroom_teacher,
  public.website_reviews,
  public.class_schedules,
  public.schedule_assets,
  public.cash_expenses,
  public.moment_posts,
  public.moment_likes,
  public.moment_comments
TO anon, authenticated;

-- Batasi kolom `UPDATE` pengguna pada `public.profiles` hanya ke `full_name` dan `avatar_url`.
-- Perubahan `role` dan `student_id` hanya dilakukan melalui SQL Editor atau RPC `admin_update_profile_access`.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.profiles FROM authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url) ON TABLE public.profiles TO authenticated;

-- 3. Policy: profiles
DROP POLICY IF EXISTS "User baca profil sendiri" ON public.profiles;
CREATE POLICY "User baca profil sendiri" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "Admin baca semua profil" ON public.profiles;
CREATE POLICY "Admin baca semua profil" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "User ubah profil sendiri" ON public.profiles;
CREATE POLICY "User ubah profil sendiri" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 4. Policy baca publik untuk konten kelas
DROP POLICY IF EXISTS "Publik baca siswa" ON public.students;
CREATE POLICY "Publik baca siswa" ON public.students
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca wali kelas" ON public.homeroom_teacher;
CREATE POLICY "Publik baca wali kelas" ON public.homeroom_teacher
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca review" ON public.website_reviews;
CREATE POLICY "Publik baca review" ON public.website_reviews
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca jadwal" ON public.class_schedules;
CREATE POLICY "Publik baca jadwal" ON public.class_schedules
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca aset jadwal" ON public.schedule_assets;
CREATE POLICY "Publik baca aset jadwal" ON public.schedule_assets
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca pengeluaran kas" ON public.cash_expenses;
CREATE POLICY "Publik baca pengeluaran kas" ON public.cash_expenses
  FOR SELECT TO anon, authenticated
  USING (true);

-- Pemasukan kas mingguan TIDAK punya policy publik.
-- Hanya siswa LEVANTRA terverifikasi (memiliki `student_id`) dan admin yang dapat membaca.
DROP POLICY IF EXISTS "Siswa LEVANTRA baca pemasukan kas" ON public.cash_weekly_payments;
CREATE POLICY "Siswa LEVANTRA baca pemasukan kas" ON public.cash_weekly_payments
  FOR SELECT TO authenticated
  USING (public.is_levantra_student());

DROP POLICY IF EXISTS "Publik baca momen" ON public.moment_posts;
CREATE POLICY "Publik baca momen" ON public.moment_posts
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca like" ON public.moment_likes;
CREATE POLICY "Publik baca like" ON public.moment_likes
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Publik baca komentar" ON public.moment_comments;
CREATE POLICY "Publik baca komentar" ON public.moment_comments
  FOR SELECT TO anon, authenticated
  USING (true);

-- 5. Policy interaksi pengguna login (Review, Like, Komentar)
DROP POLICY IF EXISTS "User login kirim review" ON public.website_reviews;
CREATE POLICY "User login kirim review" ON public.website_reviews
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "User login like momen" ON public.moment_likes;
CREATE POLICY "User login like momen" ON public.moment_likes
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "User login unlike momen" ON public.moment_likes;
CREATE POLICY "User login unlike momen" ON public.moment_likes
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "User login komentar momen" ON public.moment_comments;
CREATE POLICY "User login komentar momen" ON public.moment_comments
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 6. Policy hak kelola penuh untuk Admin Kelas
DROP POLICY IF EXISTS "Admin kelola siswa" ON public.students;
CREATE POLICY "Admin kelola siswa" ON public.students
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola wali kelas" ON public.homeroom_teacher;
CREATE POLICY "Admin kelola wali kelas" ON public.homeroom_teacher
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin hapus review" ON public.website_reviews;
CREATE POLICY "Admin hapus review" ON public.website_reviews
  FOR DELETE TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola jadwal" ON public.class_schedules;
CREATE POLICY "Admin kelola jadwal" ON public.class_schedules
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola aset jadwal" ON public.schedule_assets;
CREATE POLICY "Admin kelola aset jadwal" ON public.schedule_assets
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola pemasukan kas" ON public.cash_weekly_payments;
CREATE POLICY "Admin kelola pemasukan kas" ON public.cash_weekly_payments
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola pengeluaran kas" ON public.cash_expenses;
CREATE POLICY "Admin kelola pengeluaran kas" ON public.cash_expenses
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin kelola momen" ON public.moment_posts;
CREATE POLICY "Admin kelola momen" ON public.moment_posts
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin hapus komentar" ON public.moment_comments;
CREATE POLICY "Admin hapus komentar" ON public.moment_comments
  FOR DELETE TO authenticated
  USING (public.is_admin());
