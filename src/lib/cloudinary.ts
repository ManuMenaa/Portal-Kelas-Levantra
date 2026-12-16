const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() ?? "";
const uploadPreset =
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim() ?? "";

export const isCloudinaryConfigured = Boolean(
  cloudName &&
  uploadPreset &&
  !cloudName.includes("your-cloudinary-cloud-name") &&
  !uploadPreset.includes("your_unsigned_preset"),
);

export type CloudinaryFolder = "levantra/moments" | "levantra/schedules";

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

interface CloudinaryApiResponse {
  secure_url?: string;
  public_id?: string;
  width?: number;
  height?: number;
  format?: string;
  error?: {
    message?: string;
  };
}

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB (batas paket gratis Cloudinary)

function validateImageFile(file: File): void {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error(
      "Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.",
    );
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Ukuran gambar maksimal 10 MB.");
  }
}

/**
 * Mengunggah gambar dari perangkat Admin ke Cloudinary (Unsigned Upload)
 */
export async function uploadToCloudinary(
  file: File,
  folder: CloudinaryFolder,
): Promise<CloudinaryUploadResult> {
  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Konfigurasi Cloudinary belum lengkap. Periksa VITE_CLOUDINARY_CLOUD_NAME dan VITE_CLOUDINARY_UPLOAD_PRESET di .env.local.",
    );
  }

  validateImageFile(file);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  const data = (await response.json()) as CloudinaryApiResponse;

  if (!response.ok || !data.secure_url || !data.public_id) {
    throw new Error(
      data.error?.message || "Gagal mengunggah gambar ke Cloudinary.",
    );
  }

  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
    width: data.width ?? 0,
    height: data.height ?? 0,
    format: data.format ?? "webp",
  };
}

/**
 * Mengoptimalkan URL gambar Cloudinary dengan Auto WebP/AVIF & kompresi otomatis
 */
export function getOptimizedCloudinaryUrl(
  url: string,
  options?: { width?: number },
): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  const transforms = ["f_auto", "q_auto"];
  if (options?.width && options.width > 0) {
    transforms.push(`w_${Math.round(options.width)}`, "c_limit");
  }

  return url.replace("/upload/", `/upload/${transforms.join(",")}/`);
}

/**
 * Menghasilkan URL Direct Download dari Cloudinary menggunakan flag fl_attachment
 */
export function getCloudinaryDownloadUrl(
  url: string,
  filename?: string,
): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  const sanitizedName = filename
    ? filename.replace(/[^a-zA-Z0-9_-]/g, "_")
    : "";
  const attachmentFlag = sanitizedName
    ? `fl_attachment:${sanitizedName}`
    : "fl_attachment";

  return url.replace("/upload/", `/upload/${attachmentFlag}/`);
}

/**
 * Mengunduh gambar langsung ke perangkat pengguna (kompatibel lintas browser)
 */
export async function downloadMediaFile(
  url: string,
  filename = "levantra-media",
): Promise<void> {
  const downloadUrl = getCloudinaryDownloadUrl(url, filename);

  try {
    const response = await fetch(downloadUrl);
    if (!response.ok) {
      throw new Error("Gagal mengambil file unduhan.");
    }

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  } catch {
    // Fallback jika browser membatasi fetch blob pada aset tertentu
    window.open(downloadUrl, "_blank", "noopener,noreferrer");
  }
}
