# Portal Kelas LEVANTRA

> **LEVANTRA** — _LEARN VISION TRIUMPH_

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_RLS-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Firebase Hosting](https://img.shields.io/badge/Firebase-Hosting-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-edc112.svg)](LICENSE)

**Sosial Media Kelas LEVANTRA:**  
[![Instagram LEVANTRA](https://img.shields.io/badge/Instagram-@levantra.tsk-E4405F?logo=instagram&logoColor=white)](https://www.instagram.com/levantra.tsk)
[![TikTok LEVANTRA](https://img.shields.io/badge/TikTok-@levantra.tsk-000000?logo=tiktok&logoColor=white)](https://www.tiktok.com/@levantra.tsk/)
[![YouTube LEVANTRA](https://img.shields.io/badge/YouTube-@tsk.levantra-FF0000?logo=youtube&logoColor=white)](https://www.youtube.com/@tsk.levantra)

**Sosial Media Pengembang (`ManuMenaa`):**  
[![Instagram ManuMenaa](https://img.shields.io/badge/Instagram-@inimanumenaa-E4405F?logo=instagram&logoColor=white)](https://www.instagram.com/inimanumenaa)
[![TikTok ManuMenaa](https://img.shields.io/badge/TikTok-@inimanumenaa-000000?logo=tiktok&logoColor=white)](https://www.tiktok.com/@inimanumenaa)
[![YouTube ManuMenaa](https://img.shields.io/badge/YouTube-@inimanumenaa-FF0000?logo=youtube&logoColor=white)](https://www.youtube.com/@inimanumenaa)

Portal web resmi **Kelas LEVANTRA (SMA Negeri 2 Kuta Selatan)** yang dirancang untuk **37 siswa** sekaligus terbuka bagi seluruh warga sekolah. Aplikasi ini dibangun menggunakan arsitektur **Hybrid SPA (Single Page Application) + BaaS** dengan infrastruktur **100% Gratis (_Zero-Cost Architecture_)**.

---

## Fitur Utama

- **Beranda (`/`)**
  - **Hero Slider:** Carousel 3 foto kegiatan utama kelas dengan navigasi otomatis maupun manual serta slogan _LEARN VISION TRIUMPH_.
  - **Struktur Kelas (_Tree Diagram_):** Bagan hierarki interaktif dari Wali Kelas, Ketua & Wakil Kelas, hingga Sekretaris 1–2 dan Bendahara 1–2 yang terhubung langsung ke profil siswa terkait (`/siswa?highlight=<absen>`).
  - **Teaser Direktori Siswa:** Ringkasan perkenalan 37 anggota kelas LEVANTRA.
  - **Website Review:** Kolom kritik dan saran bagi pengguna yang telah masuk (_login_), dilengkapi **Profanity Filter** (penyaring kata kasar bahasa Indonesia & Inggris).
- **Direktori Siswa (`/siswa`)**
  - Daftar lengkap **37 siswa LEVANTRA** dengan pencarian berdasarkan nama atau nomor absen (`01`–`37`).
  - Modal detail profil berisi foto siswa, nama panggilan, daftar ekstrakurikuler, dan catatan prestasi.
- **Jadwal Kelas (`/jadwal`)**
  - Menampilkan jadwal pelajaran harian maupun poster jadwal resmi kelas dari Cloudinary.
  - Dilengkapi fitur **Fullscreen View** untuk keterbacaan optimal di perangkat seluler serta tombol **Download Jadwal**.
  - Admin kelas dapat menambah, mengubah, dan menghapus jadwal secara langsung.
- **Transparansi Uang Kas (`/kas`)**
  - **Ringkasan Saldo:** Menampilkan Total Pemasukan, Total Pengeluaran, dan Total Kas Saat Ini secara keseluruhan.
  - **Filter Bulan & Tahun:** Memudahkan pengecekan riwayat kas per periode.
  - **Tabel Iuran Mingguan & Pengeluaran:** Rincian pembayaran **Minggu 1–4** untuk seluruh 37 siswa serta daftar pengeluaran kelas beserta totalnya.
- **Galeri Momen (`/momen`)**
  - **Tata Letak Responsif ala Instagram:** Tampilan _grid_ 3 kolom horizontal di desktop (dengan modal detail) dan _feed_ vertikal 1 kolom di ponsel.
  - **Interaksi Lengkap:** Fitur _Like_ (pengguna _login_), komentar berfilter kata kasar, _Share_ tautan postingan, _Fullscreen View_, dan _Download_ gambar resolusi tinggi.
- **Keamanan & Hak Akses Berbasis Peran (RLS)**
  - **Pengunjung Publik:** Dapat melihat seluruh informasi beranda, struktur kelas, profil 37 siswa, jadwal, uang kas, dan galeri momen tanpa perlu _login_.
  - **Pengguna Login (`user`):** Dapat memberikan ulasan website, menyukai (_like_), dan mengomentari postingan momen.
  - **Admin Kelas (`admin`):** Memiliki akses penuh untuk mengelola data siswa, struktur kelas, jadwal, pemasukan/pengeluaran kas, postingan momen, serta moderasi ulasan dan komentar.

---

## Tech Stack

| Kategori              | Teknologi                                                            |
| :-------------------- | :------------------------------------------------------------------- |
| **Frontend Core**     | React 19, Vite, TypeScript                                           |
| **Routing & State**   | React Router v7, TanStack Query                                      |
| **Styling & UI**      | Tailwind CSS v4 (`@theme` palet emas LEVANTRA), Lucide Icons         |
| **Database & Auth**   | Supabase (PostgreSQL, Supabase Auth, Row Level Security)             |
| **Aset Statis Lokal** | `public/images/` (Logo sekolah, 3 Hero Slider, 37 foto profil siswa) |
| **Media Dinamis**     | Cloudinary (Unggahan Admin untuk Galeri Momen & Poster Jadwal)       |
| **Hosting & CDN**     | Firebase Hosting (Spark Plan)                                        |

---

## Struktur Proyek & Konvensi Aset Lokal

Foto profil siswa dan aset utama disimpan secara lokal di `public/images/` agar dimuat instan melalui CDN Firebase Hosting dan dapat dilengkapi secara bertahap tanpa mengubah skema database:

```text
Portal-Kelas-Levantra/
├── public/
│   └── images/
│       ├── logo-kelas.png          # Logo Kelas LEVANTRA
│       ├── avatar-placeholder.png  # Fallback otomatis jika foto siswa belum tersedia
│       ├── hero/
│       │   ├── hero-1.avif         # Gambar Slider Hero 1
│       │   ├── hero-2.avif         # Gambar Slider Hero 2
│       │   └── hero-3.avif         # Gambar Slider Hero 3
│       └── students/
│           ├── absen-01.avif       # Foto profil siswa absen 1
│           ├── absen-02.avif       # Foto profil siswa absen 2
│           └── ...                 # s.d. absen-37.avif
├── src/
│   ├── components/
│   │   ├── layout/                 # Navbar, Footer, AuthModal
│   │   ├── shared/                 # ImageLightbox, DownloadButton, StudentAvatar
│   │   └── ui/                     # Komponen antarmuka dasar
│   ├── config/
│   │   └── heroSlides.ts           # Konfigurasi 3 slide hero lokal
│   ├── features/
│   │   ├── home/                   # HeroSlider, OrgTree, StudentTeaser, WebsiteReview
│   │   ├── students/               # StudentGrid, StudentDetailModal
│   │   ├── schedules/              # ScheduleViewer, FullscreenSchedule, AdminScheduleForm
│   │   ├── cash/                   # CashSummaryCards, MonthlyIncomeTable, ExpenseTable
│   │   └── moments/                # MomentFeed, PostDetailModal, CreatePostModal
│   ├── lib/
│   │   ├── supabase.ts             # Inisialisasi Supabase Client
│   │   ├── cloudinary.ts           # Helper unggah & unduh media dinamis
│   │   ├── profanityFilter.ts      # Filter kata kasar untuk ulasan & komentar
│   │   └── utils.ts                # Pemetaan path absen & format mata uang Rupiah
│   ├── types/
│   │   └── database.types.ts       # Definisi tipe TypeScript database
│   ├── App.tsx                     # Rute: /, /siswa, /jadwal, /kas, /momen
│   └── main.tsx
├── firebase.json
├── package.json
└── vite.config.ts
```

---

## Instalasi & Menjalankan Secara Lokal

### 1. Clone Repositori

```bash
git clone https://github.com/ManuMenaa/Portal-Kelas-Levantra.git
cd Portal-Kelas-Levantra
```

### 2. Instal Dependensi

```bash
npm install
```

### 3. Konfigurasi Environment Variables

Salin file `.env.example` menjadi `.env.local` lalu isi kredensial proyek Supabase dan Cloudinary Anda:

```bash
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```

### 4. Setup Database Supabase

Buka **SQL Editor** pada dashboard proyek Supabase Anda, lalu jalankan skema tabel beserta kebijakan **Row Level Security (RLS)** untuk mengaktifkan seluruh tabel dan aturan hak akses pengguna.

### 5. Jalankan Server Pengembangan

```bash
npm run dev
```

Buka `http://localhost:5173` di browser untuk melihat aplikasi berjalan secara lokal.

---

## Build & Deployment (Firebase Hosting)

Untuk memvalidasi tipe TypeScript (`tsc -b`), mem-bundle aplikasi produksi, dan men-deploy ke Firebase Hosting:

```bash
npm run build
firebase deploy --only hosting
```

---

## Sosial Media & Kontributor

- **Kelas LEVANTRA:** [Instagram](https://www.instagram.com/levantra.tsk) • [TikTok](https://www.tiktok.com/@levantra.tsk/) • [YouTube](https://www.youtube.com/@tsk.levantra)
- **Pengembang:** [ManuMenaa](https://github.com/ManuMenaa) ([Instagram](https://www.instagram.com/inimanumenaa) • [TikTok](https://www.tiktok.com/@inimanumenaa) • [YouTube](https://www.youtube.com/@inimanumenaa))
- **Lisensi:** Proyek ini dilisensikan di bawah [MIT License](LICENSE).
