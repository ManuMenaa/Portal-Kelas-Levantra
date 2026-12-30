import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

function normalizeEnvValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isValidSupabaseUrl(value: string): boolean {
  if (!value) {
    return false;
  }

  try {
    const parsed = new URL(value);
    const isLocalhost =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";

    if (parsed.protocol === "https:") {
      return true;
    }

    // Izinkan HTTP hanya untuk pengembangan lokal (mis. Supabase CLI lokal).
    return import.meta.env.DEV && parsed.protocol === "http:" && isLocalhost;
  } catch {
    return false;
  }
}

const rawSupabaseUrl = normalizeEnvValue(import.meta.env.VITE_SUPABASE_URL);
const rawSupabaseAnonKey = normalizeEnvValue(
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

const hasValidUrl = isValidSupabaseUrl(rawSupabaseUrl);
const hasSecretPrefix = rawSupabaseAnonKey.startsWith("sb_secret_");
const hasValidKey = rawSupabaseAnonKey.length > 0 && !hasSecretPrefix;

export const isSupabaseConfigured = hasValidUrl && hasValidKey;

if (import.meta.env.DEV && !isSupabaseConfigured) {
  if (hasSecretPrefix) {
    console.error(
      "VITE_SUPABASE_ANON_KEY tidak boleh memakai secret key (sb_secret_*). Gunakan anon key atau publishable key publik.",
    );
  } else {
    console.warn(
      "Konfigurasi Supabase belum lengkap atau URL tidak valid. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY sudah diatur pada file .env.local.",
    );
  }
}

export const supabase: SupabaseClient<Database> | null = isSupabaseConfigured
  ? createClient<Database>(rawSupabaseUrl, rawSupabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
        storageKey: "levantra-auth-session",
      },
    })
  : null;

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error(
      "Layanan Supabase belum dikonfigurasi. Periksa VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.",
    );
  }

  return supabase;
}
