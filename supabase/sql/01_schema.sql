CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Enum
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'user_role' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.user_role AS ENUM ('user', 'admin');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'day_of_week' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.day_of_week AS ENUM ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu');
  END IF;
END
$$;

-- 2. Tabel Profil Pengguna
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  student_id UUID UNIQUE,
  full_name VARCHAR(100) NOT NULL CHECK (char_length(btrim(full_name)) > 0),
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  role public.user_role DEFAULT 'user' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Data Direktori 37 Siswa LEVANTRA & Jabatan Struktural
CREATE TABLE IF NOT EXISTS public.students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  absen_number INT UNIQUE NOT NULL CHECK (absen_number BETWEEN 1 AND 37),
  full_name VARCHAR(100) NOT NULL CHECK (char_length(btrim(full_name)) > 0),
  nickname VARCHAR(50) NOT NULL CHECK (char_length(btrim(nickname)) > 0),
  photo_filename VARCHAR(100), -- Opsional; default frontend: absen-XX.avif di public/images/students/
  extracurriculars TEXT[] DEFAULT '{}',
  achievements TEXT[] DEFAULT '{}',
  class_position VARCHAR(50), -- Contoh: 'Ketua Kelas', 'Wakil Ketua', 'Sekretaris 1', dst.
  position_order INT DEFAULT 99,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_student_id_fkey'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_student_id_fkey
      FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE SET NULL;
  END IF;
END
$$;

-- 4. Tabel Informasi Wali Kelas
CREATE TABLE IF NOT EXISTS public.homeroom_teacher (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL CHECK (char_length(btrim(full_name)) > 0),
  nickname VARCHAR(50) NOT NULL CHECK (char_length(btrim(nickname)) > 0),
  subject_taught VARCHAR(100),
  photo_filename VARCHAR(100) DEFAULT 'wali-kelas.avif',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabel Website Review
CREATE TABLE IF NOT EXISTS public.website_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  rating INT CHECK (rating BETWEEN 1 AND 5) DEFAULT 5,
  content TEXT NOT NULL CHECK (char_length(btrim(content)) > 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabel Jadwal Kelas Terstruktur & Aset Gambar Resmi
CREATE TABLE IF NOT EXISTS public.class_schedules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  day public.day_of_week NOT NULL,
  period_order INT NOT NULL CHECK (period_order > 0),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  subject_name VARCHAR(100) NOT NULL CHECK (char_length(btrim(subject_name)) > 0),
  teacher_name VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (end_time > start_time)
);

CREATE TABLE IF NOT EXISTS public.schedule_assets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(100) DEFAULT 'Jadwal Pelajaran Resmi LEVANTRA',
  image_url TEXT NOT NULL CHECK (image_url ~ '^https://'),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabel Pemasukan Uang Kas Mingguan per Siswa per Bulan
CREATE TABLE IF NOT EXISTS public.cash_weekly_payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  month INT NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INT NOT NULL CHECK (year BETWEEN 2000 AND 2100),
  week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 4),
  amount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  paid_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (student_id, month, year, week_number)
);

-- 8. Tabel Pengeluaran Uang Kas
CREATE TABLE IF NOT EXISTS public.cash_expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  expense_date DATE DEFAULT CURRENT_DATE NOT NULL,
  expense_name VARCHAR(150) NOT NULL CHECK (char_length(btrim(expense_name)) > 0),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Tabel Galeri Momen (Postingan, Like, dan Komentar)
CREATE TABLE IF NOT EXISTS public.moment_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  caption TEXT NOT NULL CHECK (char_length(btrim(caption)) > 0),
  image_url TEXT NOT NULL CHECK (image_url ~ '^https://'),
  cloudinary_public_id TEXT NOT NULL CHECK (char_length(btrim(cloudinary_public_id)) > 0),
  likes_count INT NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.moment_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.moment_posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.moment_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.moment_posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  comment_text TEXT NOT NULL CHECK (char_length(btrim(comment_text)) BETWEEN 1 AND 1000),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Indeks untuk performa query & relasi
CREATE INDEX IF NOT EXISTS idx_students_position_order
  ON public.students (position_order, absen_number);

CREATE INDEX IF NOT EXISTS idx_class_schedules_day_period
  ON public.class_schedules (day, period_order);

CREATE INDEX IF NOT EXISTS idx_cash_weekly_payments_period
  ON public.cash_weekly_payments (year, month, week_number);

CREATE INDEX IF NOT EXISTS idx_cash_expenses_date
  ON public.cash_expenses (expense_date DESC);

CREATE INDEX IF NOT EXISTS idx_website_reviews_created_at
  ON public.website_reviews (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_website_reviews_user_id
  ON public.website_reviews (user_id);

CREATE INDEX IF NOT EXISTS idx_moment_posts_created_at
  ON public.moment_posts (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_moment_likes_user_id
  ON public.moment_likes (user_id);

CREATE INDEX IF NOT EXISTS idx_moment_comments_post_created
  ON public.moment_comments (post_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_moment_comments_user_id
  ON public.moment_comments (user_id);
