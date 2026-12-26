import { Component, useEffect } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { Link, Route, Routes, useLocation } from "react-router";

const APP_NAME = "Portal Kelas XII.7 - LEVANTRA";
const SCHOOL_NAME = "SMA Negeri 2 Kuta Selatan";
const SLOGAN = "LEARN VISION TRIUMPH";

const PRIMARY_LINKS = [
  { to: "/siswa", label: "Direktori Siswa" },
  { to: "/jadwal", label: "Jadwal Kelas" },
  { to: "/kas", label: "Uang Kas" },
  { to: "/momen", label: "Galeri Momen" },
] as const;

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error(
        "Kesalahan render tertangkap oleh ErrorBoundary:",
        error,
        errorInfo,
      );
    }
  }

  private handleReload = (): void => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex min-h-screen items-center justify-center bg-amber-50 px-4 py-12 text-neutral-900"
        >
          <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
            <h1 className="text-xl font-bold text-neutral-900">
              Terjadi kesalahan pada aplikasi
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700">
              Halaman mengalami gangguan saat ditampilkan. Silakan muat ulang
              halaman untuk mencoba kembali.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                Muat Ulang Halaman
              </button>
              <a
                href="/"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                Kembali ke Beranda
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function RouteEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, hash]);

  return null;
}

interface PagePlaceholderProps {
  title: string;
  description: string;
  note?: string;
  showQuickLinks?: boolean;
  showBackHome?: boolean;
}

function PagePlaceholder({
  title,
  description,
  note,
  showQuickLinks = false,
  showBackHome = true,
}: PagePlaceholderProps) {
  useEffect(() => {
    document.title = `${title} | LEVANTRA`;
  }, [title]);

  return (
    <section
      aria-labelledby="page-heading"
      className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-4 py-16 sm:px-6"
    >
      <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-widest text-amber-800 uppercase">
          {APP_NAME} · {SLOGAN} · {SCHOOL_NAME}
        </p>
        <h1
          id="page-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl"
        >
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-700 sm:text-base">
          {description}
        </p>

        {note ? (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">
            {note}
          </p>
        ) : null}

        {showQuickLinks ? (
          <nav aria-label="Navigasi sementara" className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {PRIMARY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {showBackHome ? (
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              Kembali ke Beranda
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-amber-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-neutral-900"
      >
        Loncat ke konten utama
      </a>

      <RouteEffects />

      <div className="min-h-screen bg-amber-50/60 text-neutral-900">
        <main id="konten-utama" tabIndex={-1} className="outline-none">
          <Routes>
            <Route
              path="/"
              element={
                <PagePlaceholder
                  title="Beranda"
                  description="Selamat datang di ruang digital Kelas XII.7 - LEVANTRA. Halaman ini sedang kami rapikan secara bertahap—nantinya Anda bisa melihat identitas kelas, susunan pengurus, cuplikan daftar siswa, sampai ulasan seputar website ini."
                  note="Kontennya masih belum terisi untuk saat ini. Setelah siap, ulasan bisa dibaca siapa saja, sementara untuk ikut menulis ulasan Anda perlu masuk terlebih dahulu."
                  showQuickLinks
                  showBackHome={false}
                />
              }
            />
            <Route
              path="/siswa"
              element={
                <PagePlaceholder
                  title="Direktori Siswa"
                  description="Kenalan lebih dekat dengan siswa Kelas XII.7 - LEVANTRA. Anda bisa mencari berdasarkan nama atau nomor absen untuk membuka profil lengkapnya, termasuk lewat tautan langsung dari bagan pengurus."
                  note="Belum ada data siswa yang tampil di sini. Daftar teman-teman kelas akan muncul setelah datanya selesai disiapkan."
                />
              }
            />
            <Route
              path="/jadwal"
              element={
                <PagePlaceholder
                  title="Jadwal Kelas"
                  description="Jadwal pelajaran harian Kelas XII.7 - LEVANTRA akan ditata rapi di sini, lengkap dengan gambar jadwal resminya supaya mudah diperbesar atau diunduh."
                  note="Jadwal pelajaran dan gambar resminya belum tersedia untuk saat ini. Cek lagi nanti, ya."
                />
              }
            />
            <Route
              path="/kas"
              element={
                <PagePlaceholder
                  title="Uang Kas"
                  description="Catatan keuangan kelas agar semuanya tetap transparan. Di sini Anda bisa melihat ringkasan total pemasukan, total pengeluaran, sisa saldo, serta daftar pengeluaran kelas."
                  note="Demi privasi bersama, rincian pembayaran kas mingguan tiap siswa tidak dibuka untuk umum. Bagian ini hanya dapat dilihat oleh akun siswa LEVANTRA yang sudah terverifikasi."
                />
              }
            />
            <Route
              path="/momen"
              element={
                <PagePlaceholder
                  title="Galeri Momen"
                  description="Ruang untuk melihat kembali foto dan cerita seru bersama Kelas XII.7 - LEVANTRA. Semua orang bebas menikmati isinya; kalau ingin memberi suka atau menulis komentar, cukup masuk dulu."
                  note="Belum ada momen yang dibagikan. Foto-foto kegiatan kelas akan tampil di sini setelah diunggah oleh admin."
                />
              }
            />
            <Route
              path="/momen/:postId"
              element={
                <PagePlaceholder
                  title="Detail Momen"
                  description="Halaman khusus untuk melihat satu postingan momen secara utuh—mulai dari cerita di balik foto, suka, komentar, tombol bagikan, tampilan layar penuh, hingga opsi unduh."
                  note="Postingan untuk tautan ini belum bisa ditampilkan karena datanya belum tersedia."
                />
              }
            />

            {/* Rute kebijakan dan tata kelola */}
            <Route
              path="/privasi"
              element={
                <PagePlaceholder
                  title="Kebijakan Privasi"
                  description="Penjelasan yang mudah dipahami tentang data apa saja yang dikelola, layanan pendukung yang digunakan (Supabase, Cloudinary, Firebase Hosting, dan Google Fonts), masa simpan data, serta hak Anda atas informasi pribadi."
                  note="Isi halaman ini masih berupa draf dan menunggu tinjauan pihak sekolah sebelum resmi diterapkan."
                />
              }
            />
            <Route
              path="/syarat"
              element={
                <PagePlaceholder
                  title="Syarat & Ketentuan"
                  description="Aturan main bersama supaya Portal Kelas LEVANTRA tetap nyaman digunakan—mencakup etika penggunaan, tanggung jawab pengguna, pengelolaan konten, dan batasan layanan."
                  note="Isi halaman ini masih berupa draf dan menunggu tinjauan pihak sekolah sebelum resmi diterapkan."
                />
              }
            />
            <Route
              path="/konten"
              element={
                <PagePlaceholder
                  title="Kebijakan Konten & Moderasi"
                  description="Panduan sederhana agar ulasan, komentar, dan galeri momen tetap sopan dan nyaman dilihat, lengkap dengan cara melapor jika ada konten yang kurang sesuai."
                  note="Isi halaman ini masih berupa draf dan menunggu tinjauan pihak sekolah sebelum resmi diterapkan."
                />
              }
            />
            <Route
              path="/cookie"
              element={
                <PagePlaceholder
                  title="Kebijakan Cookie & Penyimpanan"
                  description="Penjelasan singkat mengenai penggunaan cookie dan penyimpanan di browser untuk menjaga sesi masuk Anda serta menyimpan preferensi tampilan portal."
                  note="Isi halaman ini masih berupa draf dan menunggu tinjauan pihak sekolah sebelum resmi diterapkan."
                />
              }
            />
            <Route
              path="/hak-data"
              element={
                <PagePlaceholder
                  title="Permintaan Hak Data"
                  description="Jika Anda atau orang tua/wali ingin melihat, memperbaiki, atau meminta penghapusan data pribadi di portal ini, alur pengajuannya akan tersedia lengkap di sini."
                  note="Isi halaman ini masih berupa draf dan menunggu tinjauan pihak sekolah sebelum resmi diterapkan."
                />
              }
            />
            <Route
              path="/kontak"
              element={
                <PagePlaceholder
                  title="Kontak & Pelaporan"
                  description="Ada pertanyaan, saran, laporan konten, atau hal terkait privasi? Kanal kontak resmi sekolah dan pengelola Portal Kelas LEVANTRA akan hadir di halaman ini."
                  note="Kontak resmi belum kami tampilkan karena masih menunggu informasi final dari pihak sekolah dan pengelola."
                />
              }
            />

            <Route
              path="*"
              element={
                <PagePlaceholder
                  title="Halaman Tidak Ditemukan"
                  description="Wah, halaman yang Anda cari sepertinya tidak tersedia atau tautannya sudah berubah. Coba periksa lagi alamatnya, atau kembali ke beranda."
                />
              }
            />
          </Routes>
        </main>
      </div>
    </ErrorBoundary>
  );
}
