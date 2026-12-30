export interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
}

export const HERO_AUTOPLAY_INTERVAL_MS = 6000;

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: "hero-identitas",
    src: "/images/hero/hero-1.avif",
    alt: "Kebersamaan siswa Kelas XII.7 - LEVANTRA SMA Negeri 2 Kuta Selatan",
    eyebrow: "XII.7 · SMA Negeri 2 Kuta Selatan",
    title: "Learn, Vision, Triumph",
    description:
      "Ruang digital tempat kami merangkum cerita, mengenal 37 teman sekelas, dan berbagi semangat perjalanan di tahun terakhir bersama LEVANTRA.",
    ctaLabel: "Kenali Siswa Kami",
    ctaTo: "/siswa",
  },
  {
    id: "hero-momen",
    src: "/images/hero/hero-2.avif",
    alt: "Momen kebersamaan dan kegiatan siswa Kelas XII.7 - LEVANTRA",
    eyebrow: "Galeri Kebersamaan",
    title: "Setiap Momen Layak Disimpan",
    description:
      "Dari obrolan santai di kelas sampai kegiatan bareng di sekolah—semua kenangan dirapikan supaya bisa ditengok lagi kapan saja.",
    ctaLabel: "Lihat Galeri Momen",
    ctaTo: "/momen",
  },
  {
    id: "hero-informasi",
    src: "/images/hero/hero-3.avif",
    alt: "Suasana ruang kelas dan aktivitas belajar Kelas XII.7 - LEVANTRA",
    eyebrow: "Informasi Terbuka",
    title: "Lebih Dekat, Lebih Teratur",
    description:
      "Susunan pengurus, jadwal pelajaran harian, hingga ringkasan uang kas kelas ditata di satu tempat agar mudah dicek siapa pun.",
    ctaLabel: "Cek Jadwal Kelas",
    ctaTo: "/jadwal",
  },
] as const;
