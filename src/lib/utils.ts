import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const AVATAR_PLACEHOLDER_PATH = "/images/avatar-placeholder.png";
export const SCHOOL_LOGO_PATH = "/images/logo-kelas.png";

export const MONTH_NAMES_ID: readonly string[] = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/**
 * Menggabungkan class Tailwind CSS secara aman tanpa konflik utilitas
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Memformat nomor absen menjadi 2 digit (misal: 1 -> "01", 37 -> "37")
 */
export function formatAbsenNumber(absenNumber: number): string {
  return String(Math.max(1, Math.floor(absenNumber))).padStart(2, "0");
}

/**
 * Memetakan path foto profil siswa lokal di public/images/students/
 * Default: /images/students/absen-XX.avif (dapat di-override lewat kolom photo_filename)
 */
export function getStudentPhotoPath(
  absenNumber: number,
  photoFilename?: string | null,
): string {
  const custom = photoFilename?.trim();
  if (custom) {
    if (custom.startsWith("/") || custom.startsWith("http")) {
      return custom;
    }
    return `/images/students/${custom}`;
  }

  return `/images/students/absen-${formatAbsenNumber(absenNumber)}.avif`;
}

/**
 * Memetakan path foto Wali Kelas lokal di public/images/
 */
export function getHomeroomPhotoPath(photoFilename?: string | null): string {
  const custom = photoFilename?.trim();
  if (custom) {
    if (custom.startsWith("/") || custom.startsWith("http")) {
      return custom;
    }
    return `/images/${custom}`;
  }

  return "/images/wali-kelas.avif";
}

/**
 * Mengambil maksimal 2 huruf inisial nama untuk fallback terakhir jika gambar belum tersedia
 */
export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Memformat angka ke mata uang Rupiah (contoh: 15000 -> "Rp 15.000")
 */
export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

/**
 * Mendapatkan nama bulan bahasa Indonesia dari angka 1-12
 */
export function getMonthNameID(month: number): string {
  return MONTH_NAMES_ID[month - 1] ?? "Januari";
}

/**
 * Memformat tanggal ke format Indonesia (contoh: "13 Desember 2026")
 */
export function formatDateID(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Memformat waktu relatif untuk ulasan dan komentar (contoh: "5 menit lalu")
 */
export function formatRelativeTimeID(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Baru saja";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari lalu`;

  return formatDateID(date);
}

/**
 * Memformat string TIME PostgreSQL ("07:30:00") menjadi tampilan ringkas ("07:30")
 */
export function formatScheduleTime(timeValue: string): string {
  const parts = timeValue.trim().split(":");
  if (parts.length < 2) return timeValue;
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
}
