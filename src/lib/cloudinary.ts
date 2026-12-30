import { getSafeHttpsUrl, getSafeImageUrl } from "@/lib/utils";

export type CloudinaryFolderKey = "moments" | "schedules";

export type CloudinaryCropMode = "limit" | "fill" | "fit" | "scale";

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: CloudinaryCropMode;
  quality?: "auto" | number;
  format?: "auto" | "avif" | "webp" | "jpg" | "png";
  dpr?: "auto" | number;
  gravity?: "auto" | "face" | "center";
  attachment?: boolean | string;
}

export interface CloudinaryValidationOptions {
  maxBytes?: number;
  allowedMimeTypes?: readonly string[];
}

export interface CloudinaryValidationResult {
  valid: boolean;
  error: string | null;
}

export interface CloudinaryUploadOptions {
  folder?: CloudinaryFolderKey;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
  timeoutMs?: number;
  validation?: CloudinaryValidationOptions;
}

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  originalFilename: string;
}

export const CLOUDINARY_DELIVERY_HOST = "res.cloudinary.com";
export const DEFAULT_MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const DEFAULT_UPLOAD_TIMEOUT_MS = 60_000;

export const ALLOWED_IMAGE_MIME_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const CLOUD_NAME_PATTERN = /^[a-z0-9_-]+$/i;
const SIGNED_URL_SEGMENT_PATTERN = /\/s--[^/]+--\//;
const UPLOAD_MARKER = "/image/upload/";
const SAFE_ATTACHMENT_NAME_PATTERN = /[^a-zA-Z0-9_-]+/g;

function normalizeEnvValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

const rawCloudName = normalizeEnvValue(
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
);
const rawUploadPreset = normalizeEnvValue(
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
);
const rawBaseFolder = normalizeEnvValue(import.meta.env.VITE_CLOUDINARY_FOLDER);

const hasValidCloudName =
  rawCloudName.length > 0 && CLOUD_NAME_PATTERN.test(rawCloudName);

export const cloudinaryCloudName = hasValidCloudName ? rawCloudName : "";
export const isCloudinaryConfigured = hasValidCloudName;
export const isCloudinaryUploadConfigured =
  hasValidCloudName && rawUploadPreset.length > 0;

if (import.meta.env.DEV && !isCloudinaryConfigured) {
  console.warn(
    "Konfigurasi Cloudinary belum lengkap atau tidak valid. Pastikan VITE_CLOUDINARY_CLOUD_NAME sudah diatur pada file .env.local jika ingin memakai fitur upload/optimasi media.",
  );
}

function sanitizeFolderSegment(segment: string): string {
  return segment
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9/_-]+/g, "-")
    .replace(/\/{2,}/g, "-");
}

function resolveUploadFolder(key?: CloudinaryFolderKey): string | null {
  if (!key) {
    return null;
  }

  const base = sanitizeFolderSegment(rawBaseFolder || "levantra");
  return base ? `${base}/${key}` : key;
}

function sanitizeAttachmentFilename(rawName: string): string {
  // Cloudinary `fl_attachment:<nama>` otomatis menambahkan ekstensi file asli.
  const withoutExtension = rawName.trim().replace(/\.[^.]+$/, "");
  const cleaned = withoutExtension
    .replace(SAFE_ATTACHMENT_NAME_PATTERN, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return cleaned || "levantra-media";
}

function buildTransformString(options: CloudinaryTransformOptions): string {
  const parts: string[] = [];

  if (options.crop) {
    parts.push(`c_${options.crop}`);
  }
  if (options.gravity) {
    parts.push(`g_${options.gravity}`);
  }
  if (
    typeof options.width === "number" &&
    Number.isFinite(options.width) &&
    options.width > 0
  ) {
    parts.push(`w_${Math.round(options.width)}`);
  }
  if (
    typeof options.height === "number" &&
    Number.isFinite(options.height) &&
    options.height > 0
  ) {
    parts.push(`h_${Math.round(options.height)}`);
  }
  if (options.dpr !== undefined) {
    parts.push(`dpr_${options.dpr}`);
  }
  if (options.format) {
    parts.push(`f_${options.format}`);
  }
  if (options.quality !== undefined) {
    if (options.quality === "auto") {
      parts.push("q_auto");
    } else if (
      Number.isFinite(options.quality) &&
      options.quality >= 1 &&
      options.quality <= 100
    ) {
      parts.push(`q_${Math.round(options.quality)}`);
    }
  }
  if (options.attachment === true) {
    parts.push("fl_attachment");
  } else if (
    typeof options.attachment === "string" &&
    options.attachment.trim()
  ) {
    parts.push(
      `fl_attachment:${sanitizeAttachmentFilename(options.attachment)}`,
    );
  }

  return parts.join(",");
}

/**
 * Memastikan URL adalah tautan pengiriman gambar Cloudinary (`https://res.cloudinary.com`).
 */
export function isCloudinaryDeliveryUrl(
  rawUrl: string | null | undefined,
): boolean {
  const safeUrl = getSafeHttpsUrl(rawUrl);
  if (!safeUrl) {
    return false;
  }

  try {
    const parsed = new URL(safeUrl);
    return (
      parsed.hostname === CLOUDINARY_DELIVERY_HOST &&
      parsed.pathname.includes(UPLOAD_MARKER)
    );
  } catch {
    return false;
  }
}

/**
 * Memvalidasi file gambar sebelum diunggah ke Cloudinary.
 */
export function validateCloudinaryImageFile(
  file: File,
  options?: CloudinaryValidationOptions,
): CloudinaryValidationResult {
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_UPLOAD_BYTES;
  const allowedTypes = options?.allowedMimeTypes ?? ALLOWED_IMAGE_MIME_TYPES;

  if (!(file instanceof File) || file.size <= 0) {
    return {
      valid: false,
      error: "File gambar kosong atau tidak terbaca. Silakan pilih file lain.",
    };
  }

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: "Format gambar belum didukung. Gunakan JPG, PNG, WebP, atau AVIF.",
    };
  }

  if (file.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(
      maxBytes % (1024 * 1024) === 0 ? 0 : 1,
    );
    return {
      valid: false,
      error: `Ukuran gambar melebihi batas ${maxMb} MB. Silakan perkecil ukuran file terlebih dahulu.`,
    };
  }

  return { valid: true, error: null };
}

/**
 * Menyisipkan parameter transformasi Cloudinary pada URL gambar yang aman.
 * URL non-Cloudinary yang valid dikembalikan apa adanya; URL bertanda tangan
 * (`s--...--`) tidak dimodifikasi agar tanda tangannya tidak rusak.
 */
export function buildCloudinaryTransformUrl(
  rawUrl: string | null | undefined,
  options: CloudinaryTransformOptions,
): string | null {
  const safeUrl = getSafeImageUrl(rawUrl);
  if (!safeUrl) {
    return null;
  }

  if (!isCloudinaryDeliveryUrl(safeUrl)) {
    return safeUrl;
  }

  const transformSegment = buildTransformString(options);
  if (!transformSegment) {
    return safeUrl;
  }

  try {
    const parsed = new URL(safeUrl);
    if (SIGNED_URL_SEGMENT_PATTERN.test(parsed.pathname)) {
      return safeUrl;
    }

    const markerIndex = parsed.pathname.indexOf(UPLOAD_MARKER);
    if (markerIndex === -1) {
      return safeUrl;
    }

    const prefix = parsed.pathname.slice(0, markerIndex + UPLOAD_MARKER.length);
    const rest = parsed.pathname.slice(markerIndex + UPLOAD_MARKER.length);
    if (!rest) {
      return safeUrl;
    }

    parsed.pathname = `${prefix}${transformSegment}/${rest}`;
    return parsed.toString();
  } catch {
    return safeUrl;
  }
}

/**
 * URL ringan untuk feed/pratinjau dengan rasio asli tetap terjaga.
 */
export function getCloudinaryThumbnailUrl(
  rawUrl: string | null | undefined,
  width = 800,
): string | null {
  return buildCloudinaryTransformUrl(rawUrl, {
    width,
    crop: "limit",
    format: "auto",
    quality: "auto",
  });
}

/**
 * URL terpotong rapi (mis. grid momen 3 kolom di desktop).
 */
export function getCloudinaryCardUrl(
  rawUrl: string | null | undefined,
  width = 640,
  height = 640,
): string | null {
  return buildCloudinaryTransformUrl(rawUrl, {
    width,
    height,
    crop: "fill",
    gravity: "auto",
    format: "auto",
    quality: "auto",
  });
}

/**
 * URL resolusi tinggi untuk mode layar penuh / lightbox.
 */
export function getCloudinaryFullscreenUrl(
  rawUrl: string | null | undefined,
  maxWidth = 1920,
): string | null {
  return buildCloudinaryTransformUrl(rawUrl, {
    width: maxWidth,
    crop: "limit",
    format: "auto",
    quality: "auto",
  });
}

/**
 * URL unduhan langsung dari Cloudinary (`fl_attachment`).
 */
export function getCloudinaryDownloadUrl(
  rawUrl: string | null | undefined,
  filename?: string,
): string | null {
  return buildCloudinaryTransformUrl(rawUrl, {
    attachment: filename?.trim() ? filename.trim() : true,
  });
}

function parseCloudinaryUploadResponse(
  raw: unknown,
  fallbackFilename: string,
): CloudinaryUploadResult {
  if (!raw || typeof raw !== "object") {
    throw new Error("Respons unggahan Cloudinary tidak sesuai format.");
  }

  const data = raw as Record<string, unknown>;
  const safeSecureUrl = getSafeHttpsUrl(
    typeof data.secure_url === "string" ? data.secure_url : null,
  );

  if (!safeSecureUrl || !isCloudinaryDeliveryUrl(safeSecureUrl)) {
    throw new Error("URL gambar hasil unggahan tidak valid.");
  }

  const publicId =
    typeof data.public_id === "string" ? data.public_id.trim() : "";
  if (!publicId) {
    throw new Error("ID aset Cloudinary tidak diterima dari server.");
  }

  return {
    secureUrl: safeSecureUrl,
    publicId,
    width:
      typeof data.width === "number" && Number.isFinite(data.width)
        ? data.width
        : 0,
    height:
      typeof data.height === "number" && Number.isFinite(data.height)
        ? data.height
        : 0,
    format: typeof data.format === "string" ? data.format : "",
    bytes:
      typeof data.bytes === "number" && Number.isFinite(data.bytes)
        ? data.bytes
        : 0,
    originalFilename:
      typeof data.original_filename === "string" &&
      data.original_filename.trim()
        ? data.original_filename.trim()
        : fallbackFilename,
  };
}

function extractCloudinaryErrorMessage(responseText: string): string {
  try {
    const parsed = JSON.parse(responseText) as {
      error?: { message?: unknown };
    };
    if (
      typeof parsed.error?.message === "string" &&
      parsed.error.message.trim()
    ) {
      const lowered = parsed.error.message.toLowerCase();
      if (lowered.includes("file size")) {
        return "Ukuran gambar ditolak oleh server karena terlalu besar.";
      }
      if (lowered.includes("preset")) {
        return "Preset unggahan Cloudinary belum dikonfigurasi dengan benar.";
      }
      if (lowered.includes("format") || lowered.includes("image")) {
        return "Format file tidak diterima oleh Cloudinary.";
      }
    }
  } catch {
    // Abaikan error parsing respons non-JSON.
  }

  return "Gagal mengunggah gambar ke Cloudinary. Silakan coba lagi.";
}

/**
 * Mengunggah gambar ke Cloudinary menggunakan unsigned upload preset dengan
 * dukungan progres (`onProgress`) dan pembatalan (`signal`).
 */
export function uploadImageToCloudinary(
  file: File,
  options?: CloudinaryUploadOptions,
): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryUploadConfigured) {
    return Promise.reject(
      new Error(
        "Layanan unggah Cloudinary belum dikonfigurasi. Periksa VITE_CLOUDINARY_CLOUD_NAME dan VITE_CLOUDINARY_UPLOAD_PRESET.",
      ),
    );
  }

  const validation = validateCloudinaryImageFile(file, options?.validation);
  if (!validation.valid) {
    return Promise.reject(
      new Error(validation.error ?? "File gambar tidak valid."),
    );
  }

  const signal = options?.signal;
  if (signal?.aborted) {
    return Promise.reject(
      new DOMException("Unggahan dibatalkan.", "AbortError"),
    );
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinaryCloudName)}/image/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", rawUploadPreset);

  const folder = resolveUploadFolder(options?.folder);
  if (folder) {
    formData.append("folder", folder);
  }

  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);
    xhr.timeout = options?.timeoutMs ?? DEFAULT_UPLOAD_TIMEOUT_MS;

    const cleanup = () => {
      if (signal) {
        signal.removeEventListener("abort", handleAbort);
      }
    };

    const handleAbort = () => {
      xhr.abort();
    };

    if (signal) {
      signal.addEventListener("abort", handleAbort, { once: true });
    }

    xhr.upload.addEventListener("progress", (event) => {
      if (options?.onProgress && event.lengthComputable && event.total > 0) {
        const percent = Math.min(
          100,
          Math.round((event.loaded / event.total) * 100),
        );
        options.onProgress(percent);
      }
    });

    xhr.addEventListener("load", () => {
      cleanup();

      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(extractCloudinaryErrorMessage(xhr.responseText)));
        return;
      }

      try {
        const parsedJson: unknown = JSON.parse(xhr.responseText);
        const result = parseCloudinaryUploadResponse(parsedJson, file.name);
        options?.onProgress?.(100);
        resolve(result);
      } catch (error) {
        reject(
          error instanceof Error
            ? error
            : new Error("Gagal membaca hasil unggahan dari Cloudinary."),
        );
      }
    });

    xhr.addEventListener("error", () => {
      cleanup();
      reject(
        new Error(
          "Koneksi ke layanan unggah gambar gagal. Periksa jaringan Anda lalu coba lagi.",
        ),
      );
    });

    xhr.addEventListener("timeout", () => {
      cleanup();
      reject(
        new Error(
          "Waktu unggah habis. Pastikan koneksi stabil atau gunakan ukuran gambar lebih kecil.",
        ),
      );
    });

    xhr.addEventListener("abort", () => {
      cleanup();
      reject(new DOMException("Unggahan dibatalkan.", "AbortError"));
    });

    xhr.send(formData);
  });
}
