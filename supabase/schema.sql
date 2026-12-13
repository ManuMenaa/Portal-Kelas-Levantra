-- ============================================================================
-- SKEMA DATABASE PORTAL KELAS LEVANTRA (SMA NEGERI 2 KUTA SELATAN)
-- ============================================================================

-- 1. Membuat Tipe ENUM
DO $$
BEGIN
    CREATE TYPE public.user_role AS ENUM ('user', 'admin');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TYPE public.day_of_week AS ENUM ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 2. Tabel Profil Pengguna (Untuk Login Review, Komentar Momen, dan Admin)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email TEXT UNIQUE NOT NULL,
    avatar_url TEXT,
    role public.user_role DEFAULT 'user' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Data 37 Siswa LEVANTRA & Jabatan Struktural
CREATE TABLE IF NOT EXISTS public.students (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    absen_number INT UNIQUE NOT NULL CHECK (absen_number BETWEEN 1 AND 37),
    full_name VARCHAR(100) NOT NULL,
    nickname VARCHAR(50) NOT NULL,
    photo_filename VARCHAR(100),            -- Opsional, default otomatis ke 'absen-XX.avif' di public/images/students/
    extracurriculars TEXT[] DEFAULT '{}',   -- Contoh: {'Basket', 'OSIS'}
    achievements TEXT[] DEFAULT '{}',       -- Daftar prestasi siswa
    class_position VARCHAR(50),             -- 'Ketua Kelas', 'Wakil Ketua', 'Sekretaris 1', 'Sekretaris 2', 'Bendahara 1', 'Bendahara 2'
    position_order INT DEFAULT 99,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Informasi Wali Kelas (Puncak Pohon Struktur Kelas)
CREATE TABLE IF NOT EXISTS public.homeroom_teacher (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    nickname VARCHAR(50) NOT NULL,
    subject_taught VARCHAR(100),
    photo_filename VARCHAR(100) DEFAULT 'wali-kelas.avif',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabel Website Review (Kritik & Saran di Beranda)
CREATE TABLE IF NOT EXISTS public.website_reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5) DEFAULT 5,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabel Jadwal Kelas (Data Terstruktur & Poster Gambar Cloudinary)
CREATE TABLE IF NOT EXISTS public.class_schedules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    day public.day_of_week NOT NULL,
    period_order INT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    subject_name VARCHAR(100) NOT NULL,
    teacher_name VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.schedule_assets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(100) DEFAULT 'Jadwal Pelajaran Resmi LEVANTRA',
    image_url TEXT NOT NULL, -- URL Cloudinary resolusi tinggi untuk Download & Fullscreen
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabel Pemasukan Uang Kas Mingguan per Siswa per Bulan
CREATE TABLE IF NOT EXISTS public.cash_weekly_payments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
    month INT NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INT NOT NULL,
    week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 5),
    amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
    paid_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, month, year, week_number)
);

-- 8. Tabel Pengeluaran Uang Kas
CREATE TABLE IF NOT EXISTS public.cash_expenses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    expense_date DATE DEFAULT CURRENT_DATE NOT NULL,
    expense_name VARCHAR(150) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Tabel Galeri Momen (Postingan, Like, & Komentar ala Instagram)
CREATE TABLE IF NOT EXISTS public.moment_posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    caption TEXT NOT NULL,
    image_url TEXT NOT NULL,
    cloudinary_public_id TEXT NOT NULL,
    likes_count INT DEFAULT 0 NOT NULL,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.moment_likes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID REFERENCES public.moment_posts(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.moment_comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID REFERENCES public.moment_posts(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEX PERFORMA QUERY
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_students_absen ON public.students(absen_number);
CREATE INDEX IF NOT EXISTS idx_cash_payments_period ON public.cash_weekly_payments(year, month);
CREATE INDEX IF NOT EXISTS idx_cash_expenses_date ON public.cash_expenses(expense_date DESC);
CREATE INDEX IF NOT EXISTS idx_moment_posts_created ON public.moment_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moment_comments_post ON public.moment_comments(post_id, created_at ASC);

-- ============================================================================
-- FUNGSI & TRIGGER OTOMATIS
-- ============================================================================

-- A. Otomatis membuat baris di public.profiles saat user mendaftar lewat Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, avatar_url, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.email,
        NEW.raw_user_meta_data->>'avatar_url',
        'user'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- B. Otomatis menghitung ulang likes_count pada moment_posts saat user Like/Unlike
CREATE OR REPLACE FUNCTION public.sync_moment_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.moment_posts
        SET likes_count = likes_count + 1
        WHERE id = NEW.post_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.moment_posts
        SET likes_count = GREATEST(likes_count - 1, 0)
        WHERE id = OLD.post_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_moment_like_changed ON public.moment_likes;
CREATE TRIGGER on_moment_like_changed
    AFTER INSERT OR DELETE ON public.moment_likes
    FOR EACH ROW EXECUTE FUNCTION public.sync_moment_likes_count();

-- C. Otomatis memperbarui kolom updated_at saat data diubah
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_students_updated_at ON public.students;
CREATE TRIGGER trg_students_updated_at
    BEFORE UPDATE ON public.students
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_homeroom_updated_at ON public.homeroom_teacher;
CREATE TRIGGER trg_homeroom_updated_at
    BEFORE UPDATE ON public.homeroom_teacher
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_schedule_assets_updated_at ON public.schedule_assets;
CREATE TRIGGER trg_schedule_assets_updated_at
    BEFORE UPDATE ON public.schedule_assets
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();