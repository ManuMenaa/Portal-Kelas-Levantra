-- Template pengisian data awal Portal Kelas LEVANTRA.
-- Sengaja dibiarkan dalam bentuk komentar agar tidak menyimpan data pribadi
-- atau data palsu di repositori. Isi dengan data resmi secara privat sebelum
-- dijalankan di SQL Editor Supabase.

-- Contoh 1: Wali Kelas (sesuai file lokal `public/images/wali-kelas.avif`)
-- INSERT INTO public.homeroom_teacher (full_name, nickname, subject_taught, photo_filename)
-- VALUES ('Nama Resmi Wali Kelas', 'Panggilan', 'Mata Pelajaran', 'wali-kelas.avif');

-- Contoh 2: Siswa & Pengurus Kelas
-- INSERT INTO public.students (absen_number, full_name, nickname, extracurriculars, achievements, class_position, position_order)
-- VALUES
--   (1, 'Nama Lengkap Siswa 1', 'Panggilan', ARRAY['OSIS'], ARRAY[]::TEXT[], 'Ketua Kelas', 1),
--   (2, 'Nama Lengkap Siswa 2', 'Panggilan', ARRAY['Basket'], ARRAY[]::TEXT[], NULL, 99);

-- Contoh 3: Menjadikan satu akun yang SUDAH terdaftar sebagai Admin Kelas pertama
-- (ganti dengan alamat email akun admin yang sudah diverifikasi di Supabase Auth)
-- UPDATE public.profiles
-- SET role = 'admin'
-- WHERE email = 'email-admin@contoh.invalid';

-- Contoh 4: Memetakan akun siswa LEVANTRA ke nomor absennya agar dapat membaca tabel kas mingguan
-- UPDATE public.profiles
-- SET student_id = (SELECT id FROM public.students WHERE absen_number = 1)
-- WHERE email = 'email-siswa@contoh.invalid';

-- Contoh 5: Menguji RPC ringkasan kas publik
-- SELECT * FROM public.get_cash_summary();
-- SELECT * FROM public.get_cash_summary(12, 2026);
