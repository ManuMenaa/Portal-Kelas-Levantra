export interface ProfanityFilterOptions {
  /** Daftar kata/frasa tambahan atau pengganti daftar bawaan. */
  blockedWords?: readonly string[];
  /** Jika `true`, menggantikan `DEFAULT_BLOCKED_WORDS` sepenuhnya. */
  replaceDefaults?: boolean;
  /** Kata yang dikecualikan agar tidak terkena false positive. */
  allowlist?: readonly string[];
}

export interface ValidateUserTextOptions extends ProfanityFilterOptions {
  fieldLabel?: string;
  minLength?: number;
  maxLength?: number;
}

export interface TextValidationResult {
  valid: boolean;
  error: string | null;
  cleanedText: string;
  matches: string[];
}

interface IndexedToken {
  start: number;
  end: number;
  raw: string;
  normalized: string;
  collapsed: string;
}

interface MatchSpan {
  start: number;
  end: number;
  label: string;
}

export const REVIEW_MIN_LENGTH = 5;
export const REVIEW_MAX_LENGTH = 1000;
export const COMMENT_MIN_LENGTH = 2;
export const COMMENT_MAX_LENGTH = 1000;

/**
 * Daftar kata/frasa yang diblokir (huruf kecil).
 * Tambahkan secara privat sesuai kesepakatan tata tertib kelas & sekolah,
 * misalnya: ["contoh-kata-1", "contoh frasa"].
 */
export const DEFAULT_BLOCKED_WORDS: readonly string[] = [];

/**
 * Daftar pengecualian untuk menghindari salah deteksi pada kata sehari-hari.
 */
export const DEFAULT_ALLOWLIST: readonly string[] = [];

const ZERO_WIDTH_RE = /[\u200B-\u200D\u2060\uFEFF]/g;
const COMBINING_MARKS_RE = /[\u0300-\u036f]/g;
const TOKEN_RE = /[\p{L}\p{N}@$!]+/gu;
const REPEATED_CHARS_RE = /(.)\1+/gu;

const LEET_MAP: Readonly<Record<string, string>> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "6": "g",
  "7": "t",
  "8": "b",
  "@": "a",
  $: "s",
  "!": "i",
};

function mapLeetChars(value: string): string {
  let result = "";
  for (const char of value) {
    result += LEET_MAP[char] ?? char;
  }
  return result;
}

function normalizeToken(raw: string): string {
  const stripped = raw
    .normalize("NFKD")
    .replace(ZERO_WIDTH_RE, "")
    .replace(COMBINING_MARKS_RE, "")
    .toLowerCase();

  return mapLeetChars(stripped);
}

function collapseRepeatedChars(value: string): string {
  return value.replace(REPEATED_CHARS_RE, "$1");
}

/**
 * Menormalkan teks menjadi huruf kecil tanpa diakritik/zero-width dan
 * menerjemahkan karakter leetspeak umum untuk kebutuhan pencocokan.
 */
export function normalizeForFilter(text: string): string {
  return normalizeToken(text).replace(/\s+/g, " ").trim();
}

function tokenizeText(text: string): IndexedToken[] {
  const tokens: IndexedToken[] = [];
  const regex = new RegExp(TOKEN_RE.source, TOKEN_RE.flags);

  let match = regex.exec(text);
  while (match !== null) {
    const raw = match[0];
    const normalized = normalizeToken(raw);
    if (normalized) {
      tokens.push({
        start: match.index,
        end: match.index + raw.length,
        raw,
        normalized,
        collapsed: collapseRepeatedChars(normalized),
      });
    }
    match = regex.exec(text);
  }

  return tokens;
}

function resolveWordlist(options?: ProfanityFilterOptions): {
  singleWords: Map<string, string>;
  phrases: Array<{ parts: string[]; label: string }>;
  allowSet: Set<string>;
} {
  const sourceWords = options?.replaceDefaults
    ? (options.blockedWords ?? [])
    : [...DEFAULT_BLOCKED_WORDS, ...(options?.blockedWords ?? [])];

  const sourceAllowlist = options?.replaceDefaults
    ? (options.allowlist ?? [])
    : [...DEFAULT_ALLOWLIST, ...(options?.allowlist ?? [])];

  const allowSet = new Set<string>();
  for (const entry of sourceAllowlist) {
    const normalized = normalizeForFilter(entry);
    if (normalized) {
      allowSet.add(normalized);
      allowSet.add(collapseRepeatedChars(normalized));
    }
  }

  const singleWords = new Map<string, string>();
  const phrases: Array<{ parts: string[]; label: string }> = [];

  for (const rawEntry of sourceWords) {
    const trimmed = rawEntry.trim();
    if (!trimmed) {
      continue;
    }

    const parts = normalizeForFilter(trimmed)
      .split(/\s+/)
      .filter((part) => part.length > 0);

    if (parts.length === 0) {
      continue;
    }

    if (parts.length === 1) {
      const normalized = parts[0];
      const collapsed = collapseRepeatedChars(normalized);
      if (allowSet.has(normalized) || allowSet.has(collapsed)) {
        continue;
      }
      singleWords.set(normalized, trimmed);
      if (!singleWords.has(collapsed)) {
        singleWords.set(collapsed, trimmed);
      }
    } else {
      const collapsedParts = parts.map(collapseRepeatedChars);
      const joinedNormalized = parts.join(" ");
      if (allowSet.has(joinedNormalized)) {
        continue;
      }
      phrases.push({ parts: collapsedParts, label: trimmed });
    }
  }

  // Utamakan frasa yang lebih panjang agar penandaan span konsisten.
  phrases.sort((a, b) => b.parts.length - a.parts.length);

  return { singleWords, phrases, allowSet };
}

function collectMatchSpans(
  text: string,
  options?: ProfanityFilterOptions,
): MatchSpan[] {
  if (!text.trim()) {
    return [];
  }

  const { singleWords, phrases, allowSet } = resolveWordlist(options);
  if (singleWords.size === 0 && phrases.length === 0) {
    return [];
  }

  const tokens = tokenizeText(text);
  const spans: MatchSpan[] = [];

  // 1. Cek frasa multi-kata terlebih dahulu.
  for (const phrase of phrases) {
    const len = phrase.parts.length;
    for (let i = 0; i <= tokens.length - len; i += 1) {
      let isMatch = true;
      for (let j = 0; j < len; j += 1) {
        if (tokens[i + j].collapsed !== phrase.parts[j]) {
          isMatch = false;
          break;
        }
      }

      if (isMatch) {
        spans.push({
          start: tokens[i].start,
          end: tokens[i + len - 1].end,
          label: phrase.label,
        });
      }
    }
  }

  // 2. Cek satu kata utuh (termasuk varian huruf berulang & leetspeak).
  for (const token of tokens) {
    if (allowSet.has(token.normalized) || allowSet.has(token.collapsed)) {
      continue;
    }

    const label =
      singleWords.get(token.normalized) ?? singleWords.get(token.collapsed);
    if (label) {
      spans.push({
        start: token.start,
        end: token.end,
        label,
      });
    }
  }

  // 3. Cek trik pengejaan per satu huruf (mis. "k.a.t.a" atau "k a t a").
  let runStart = 0;
  while (runStart < tokens.length) {
    if (tokens[runStart].normalized.length !== 1) {
      runStart += 1;
      continue;
    }

    let runEnd = runStart;
    while (
      runEnd + 1 < tokens.length &&
      tokens[runEnd + 1].normalized.length === 1 &&
      tokens[runEnd + 1].start - tokens[runEnd].end <= 2
    ) {
      runEnd += 1;
    }

    const runLength = runEnd - runStart + 1;
    if (runLength >= 3) {
      const joined = tokens
        .slice(runStart, runEnd + 1)
        .map((token) => token.normalized)
        .join("");
      const collapsedJoined = collapseRepeatedChars(joined);

      if (!allowSet.has(joined) && !allowSet.has(collapsedJoined)) {
        const label =
          singleWords.get(joined) ?? singleWords.get(collapsedJoined);
        if (label) {
          spans.push({
            start: tokens[runStart].start,
            end: tokens[runEnd].end,
            label,
          });
        }
      }
    }

    runStart = runEnd + 1;
  }

  return spans;
}

/**
 * Mengembalikan daftar unik kata/frasa terlarang yang terdeteksi di dalam teks.
 */
export function findProfanityMatches(
  text: string,
  options?: ProfanityFilterOptions,
): string[] {
  const spans = collectMatchSpans(text, options);
  return Array.from(new Set(spans.map((span) => span.label)));
}

/**
 * Bernilai `true` apabila teks memuat kata atau frasa yang diblokir.
 */
export function containsProfanity(
  text: string,
  options?: ProfanityFilterOptions,
): boolean {
  return collectMatchSpans(text, options).length > 0;
}

/**
 * Menyensor kata/frasa terlarang menjadi karakter bintang (`*`) tanpa mengubah
 * spasi maupun tanda baca di sekitarnya.
 */
export function censorProfanity(
  text: string,
  options?: ProfanityFilterOptions,
): string {
  const spans = collectMatchSpans(text, options);
  if (spans.length === 0) {
    return text;
  }

  const sorted = [...spans].sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: Array<{ start: number; end: number }> = [];

  for (const span of sorted) {
    const last = merged[merged.length - 1];
    if (!last || span.start > last.end) {
      merged.push({ start: span.start, end: span.end });
    } else if (span.end > last.end) {
      last.end = span.end;
    }
  }

  let output = "";
  let cursor = 0;

  for (const range of merged) {
    output += text.slice(cursor, range.start);
    output += "*".repeat(range.end - range.start);
    cursor = range.end;
  }

  output += text.slice(cursor);
  return output;
}

/**
 * Validasi menyeluruh untuk teks ulasan website maupun komentar momen.
 */
export function validateUserText(
  text: string,
  options?: ValidateUserTextOptions,
): TextValidationResult {
  const fieldLabel = options?.fieldLabel?.trim() || "Teks";
  const minLength = options?.minLength ?? COMMENT_MIN_LENGTH;
  const maxLength = options?.maxLength ?? COMMENT_MAX_LENGTH;
  const cleanedText = text.trim();

  if (!cleanedText) {
    return {
      valid: false,
      error: `${fieldLabel} tidak boleh kosong.`,
      cleanedText,
      matches: [],
    };
  }

  if (cleanedText.length < minLength) {
    return {
      valid: false,
      error: `${fieldLabel} minimal terdiri dari ${minLength} karakter.`,
      cleanedText,
      matches: [],
    };
  }

  if (cleanedText.length > maxLength) {
    return {
      valid: false,
      error: `${fieldLabel} maksimal ${maxLength} karakter.`,
      cleanedText,
      matches: [],
    };
  }

  const matches = findProfanityMatches(cleanedText, options);
  if (matches.length > 0) {
    return {
      valid: false,
      error: `Mohon gunakan bahasa yang sopan dan ramah pada ${fieldLabel.toLowerCase()} agar ruang kelas ini tetap nyaman untuk semua.`,
      cleanedText,
      matches,
    };
  }

  return {
    valid: true,
    error: null,
    cleanedText,
    matches: [],
  };
}
