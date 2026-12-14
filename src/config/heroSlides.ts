export interface HeroSlideItem {
  id: number;
  imageUrl: string;
  imageAlt: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

export const HERO_AUTOPLAY_INTERVAL_MS = 5500;

export const HERO_SLIDES: readonly HeroSlideItem[] = [
  {
    id: 1,
    imageUrl: "/images/hero/hero-1.avif",
    imageAlt:
      "Kebersamaan 37 Siswa Kelas LEVANTRA (XII 7) di depan Gedung Ki Hajar Dewantara 2",
    badge: "SMA Negeri 2 Kuta Selatan • Kelas XII.7",
    title: "LEARN VISION TRIUMPH",
    subtitle:
      "Portal resmi keluarga besar 37 siswa kelas LEVANTRA — ruang kolaborasi, transparansi kelas, dan arsip perjalanan bersama.",
    ctaLabel: "Kenali 37 Siswa",
    ctaHref: "/siswa",
  },
  {
    id: 2,
    imageUrl: "/images/hero/hero-2.avif",
    imageAlt:
      "Siswa Kelas LEVANTRA berseragam Pramuka di depan ruang kelas XII 7",
    badge: "Solidaritas & Karakter Unggul",
    title: "LEARN VISION TRIUMPH",
    subtitle:
      "Membangun semangat belajar, kedisiplinan, serta kreativitas di dalam maupun di luar ruang kelas SMA Negeri 2 Kuta Selatan.",
    ctaLabel: "Lihat Jadwal Kelas",
    ctaHref: "/jadwal",
  },
  {
    id: 3,
    imageUrl: "/images/hero/hero-3.avif",
    imageAlt:
      "Foto bersama keluarga besar LEVANTRA di tangga Gedung Ki Hajar Dewantara 2",
    badge: "Jejak Langkah & Kenangan",
    title: "LEARN VISION TRIUMPH",
    subtitle:
      "Setiap tawa, kerja keras, dan pencapaian 37 anggota kelas terdokumentasi rapi dalam satu tempat untuk dikenang selamanya.",
    ctaLabel: "Jelajahi Galeri Momen",
    ctaHref: "/momen",
  },
] as const;
