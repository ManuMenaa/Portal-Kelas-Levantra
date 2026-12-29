import { clsx } from "clsx";
import type { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export type { ClassValue };

export const DEFAULT_LOCALE = "id-ID";
export const DEFAULT_TIMEZONE = "Asia/Makassar";

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DUMMY_ORIGIN = "https://example.invalid";
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;

const currencyFormatter = new Intl.NumberFormat(DEFAULT_LOCALE, {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat(DEFAULT_LOCALE);

const defaultDateFormatter = new Intl.DateTimeFormat(DEFAULT_LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: DEFAULT_TIMEZONE,
});

const defaultDateTimeFormatter = new Intl.DateTimeFormat(DEFAULT_LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: DEFAULT_TIMEZONE,
});

const relativeTimeFormatter = new Intl.RelativeTimeFormat(DEFAULT_LOCALE, {
  numeric: "auto",
});

/**
 * Menggabungkan nama class CSS/Tailwind dan menyelesaikan konflik utilitas.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Mengambil inisial nama untuk fallback avatar (mis. "Ayu Sari" -> "AS").
 */
export function getInitials(name: string, maxLength = 2): string {
  const safeLimit =
    Number.isInteger(maxLength) && maxLength > 0 ? maxLength : 2;
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (parts.length === 0) {
    return "";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, safeLimit).toUpperCase();
  }

  const first = parts[0][0] ?? "";
  const last = parts[parts.length - 1][0] ?? "";
  return `${first}${last}`.slice(0, safeLimit).toUpperCase();
}

function normalizeRawUrl(rawUrl: string | null | undefined): string | null {
  if (typeof rawUrl !== "string") {
    return null;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) {
    return null;
  }

  return trimmed;
}

/**
 * Memvalidasi tautan eksternal agar hanya menerima protokol `https:` tanpa kredensial tertanam.
 */
export function getSafeHttpsUrl(
  rawUrl: string | null | undefined,
): string | null {
  const trimmed = normalizeRawUrl(rawUrl);
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Memvalidasi URL gambar agar hanya menerima path relatif internal yang aman atau `https:`.
 */
export function getSafeImageUrl(
  rawUrl: string | null | undefined,
): string | null {
  const trimmed = normalizeRawUrl(rawUrl);
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.includes("\\")) {
      return null;
    }

    try {
      const resolved = new URL(trimmed, DUMMY_ORIGIN);
      if (resolved.origin !== DUMMY_ORIGIN) {
        return null;
      }

      const normalizedPath = `${resolved.pathname}${resolved.search}${resolved.hash}`;
      if (!normalizedPath.startsWith("/") || normalizedPath.startsWith("//")) {
        return null;
      }

      return normalizedPath;
    } catch {
      return null;
    }
  }

  return getSafeHttpsUrl(trimmed);
}

/**
 * Memformat angka ke Rupiah (IDR) tanpa desimal untuk ringkasan uang kas.
 */
export function formatRupiah(amount: number, fallback = "-"): string {
  if (!Number.isFinite(amount)) {
    return fallback;
  }

  return currencyFormatter.format(amount);
}

/**
 * Memformat angka bulat/desimal dengan pemisah ribuan Indonesia.
 */
export function formatNumber(value: number, fallback = "-"): string {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return numberFormatter.format(value);
}

function parseDate(
  input: string | number | Date | null | undefined,
): Date | null {
  if (input === null || input === undefined || input === "") {
    return null;
  }

  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }

  if (typeof input === "string") {
    const trimmed = input.trim();
    const dateOnlyMatch = DATE_ONLY_PATTERN.exec(trimmed);
    if (dateOnlyMatch) {
      const year = Number(dateOnlyMatch[1]);
      const month = Number(dateOnlyMatch[2]);
      const day = Number(dateOnlyMatch[3]);
      const utcNoon = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

      if (
        utcNoon.getUTCFullYear() === year &&
        utcNoon.getUTCMonth() === month - 1 &&
        utcNoon.getUTCDate() === day
      ) {
        return utcNoon;
      }

      return null;
    }

    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if (typeof input === "number" && Number.isFinite(input)) {
    const parsed = new Date(input);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

/**
 * Memformat tanggal ke Bahasa Indonesia (default zona waktu WITA).
 */
export function formatDateId(
  input: string | number | Date | null | undefined,
  options?: Intl.DateTimeFormatOptions,
  fallback = "-",
): string {
  const date = parseDate(input);
  if (!date) {
    return fallback;
  }

  if (!options) {
    return defaultDateFormatter.format(date);
  }

  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    timeZone: DEFAULT_TIMEZONE,
    ...options,
  }).format(date);
}

/**
 * Memformat tanggal dan waktu ke Bahasa Indonesia (default zona waktu WITA).
 */
export function formatDateTimeId(
  input: string | number | Date | null | undefined,
  fallback = "-",
): string {
  const date = parseDate(input);
  if (!date) {
    return fallback;
  }

  return defaultDateTimeFormatter.format(date);
}

/**
 * Memformat waktu relatif (mis. "5 menit lalu") untuk komentar atau postingan.
 * Jika selisih lebih dari 30 hari, otomatis beralih ke format tanggal lengkap.
 */
export function formatRelativeTimeId(
  input: string | number | Date | null | undefined,
  fallback = "-",
): string {
  const date = parseDate(input);
  if (!date) {
    return fallback;
  }

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 45) {
    return diffSeconds <= 0 ? "baru saja" : "sebentar lagi";
  }
  if (absSeconds < 3600) {
    return relativeTimeFormatter.format(Math.round(diffSeconds / 60), "minute");
  }
  if (absSeconds < 86400) {
    return relativeTimeFormatter.format(Math.round(diffSeconds / 3600), "hour");
  }
  if (absSeconds < 604800) {
    return relativeTimeFormatter.format(Math.round(diffSeconds / 86400), "day");
  }
  if (absSeconds < 2592000) {
    return relativeTimeFormatter.format(
      Math.round(diffSeconds / 604800),
      "week",
    );
  }

  return defaultDateFormatter.format(date);
}

/**
 * Memotong teks panjang dengan elipsis agar kartu/pratinjau tetap rapi.
 */
export function truncateText(text: string, maxLength: number): string {
  const normalized = text.trim();
  if (!Number.isInteger(maxLength) || maxLength <= 0) {
    return "";
  }
  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

/**
 * Menyusun tautan menuju direktori siswa dengan sorotan nomor absen tertentu.
 */
export function getStudentHighlightUrl(absen: number | string): string {
  const value = String(absen).trim();
  if (!value) {
    return "/siswa";
  }

  return `/siswa?highlight=${encodeURIComponent(value)}`;
}
