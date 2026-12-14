const BLOCKED_WORDS_ID: readonly string[] = [
    "anjing",
    "anjir",
    "anjay",
    "babi",
    "bangsat",
    "bajingan",
    "bacot",
    "bacod",
    "belegug",
    "brengsek",
    "campah",
    "cebok",
    "celeng",
    "cuki",
    "cukimai",
    "dancok",
    "goblok",
    "goblog",
    "guoblok",
    "idiot",
    "jancok",
    "jancuk",
    "kampret",
    "keparat",
    "kontol",
    "kunyuk",
    "memek",
    "monyet",
    "ngentot",
    "pante",
    "pantek",
    "pepek",
    "perek",
    "setan",
    "sialan",
    "sinting",
    "sundal",
    "tai",
    "taik",
    "tolol",
    "tll",
  ];
  
  const BLOCKED_WORDS_EN: readonly string[] = [
    "asshole",
    "bastard",
    "bitch",
    "bullshit",
    "cunt",
    "damn",
    "dick",
    "dumbass",
    "fuck",
    "fucking",
    "motherfucker",
    "nigga",
    "pussy",
    "retard",
    "shit",
    "slut",
    "whore",
  ];
  
  const ALL_BLOCKED_WORDS = new Set<string>([
    ...BLOCKED_WORDS_ID,
    ...BLOCKED_WORDS_EN,
  ]);
  
  const LEET_MAP: Record<string, string> = {
    "0": "o",
    "1": "i",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t",
    "@": "a",
    $: "s",
    "!": "i",
  };
  
  /**
   * Menormalkan teks dari variasi angka (leetspeak) dan pengulangan huruf berlebih
   */
  function normalizeToken(word: string): string {
    const replaced = word
      .toLowerCase()
      .split("")
      .map((char) => LEET_MAP[char] ?? char)
      .join("");
  
    // Hapus simbol non-huruf di dalam token (misal: k.a.s.a.r -> kasar)
    const lettersOnly = replaced.replace(/[^a-z]/g, "");
  
    // Sederhanakan huruf berulang (misal: gooobloook -> goblok)
    return lettersOnly.replace(/(.)\1+/g, "$1");
  }
  
  /**
   * Mengecek apakah teks mengandung kata tidak pantas (Bahasa Indonesia / Inggris)
   */
  export function containsProfanity(text: string): boolean {
    const trimmed = text.trim();
    if (!trimmed) return false;
  
    const tokens = trimmed.split(/\s+/);
  
    for (const token of tokens) {
      const normalized = normalizeToken(token);
      if (normalized && ALL_BLOCKED_WORDS.has(normalized)) {
        return true;
      }
    }
  
    // Cek juga gabungan teks tanpa spasi untuk menghindari penyisipan spasi per huruf
    const compactText = normalizeToken(trimmed);
    for (const badWord of ALL_BLOCKED_WORDS) {
      if (badWord.length >= 4 && compactText.includes(badWord)) {
        return true;
      }
    }
  
    return false;
  }
  
  /**
   * Menyensor kata tidak pantas menjadi tanda bintang (*)
   */
  export function censorProfanity(text: string): string {
    return text
      .split(/(\s+)/)
      .map((part) => {
        if (/^\s+$/.test(part)) return part;
        const normalized = normalizeToken(part);
        if (normalized && ALL_BLOCKED_WORDS.has(normalized)) {
          if (part.length <= 2) return "*".repeat(part.length);
          return `${part[0]}${"*".repeat(part.length - 2)}${part[part.length - 1]}`;
        }
        return part;
      })
      .join("");
  }
  
  export interface TextValidationResult {
    isValid: boolean;
    error?: string;
  }
  
  /**
   * Validasi siap pakai untuk form Review Website & Komentar Momen
   */
  export function validateCleanText(
    text: string,
    fieldLabel = "Teks"
  ): TextValidationResult {
    const trimmed = text.trim();
  
    if (!trimmed) {
      return {
        isValid: false,
        error: `${fieldLabel} tidak boleh kosong.`,
      };
    }
  
    if (containsProfanity(trimmed)) {
      return {
        isValid: false,
        error: `${fieldLabel} terdeteksi mengandung kata yang kurang pantas. Harap gunakan bahasa yang sopan.`,
      };
    }
  
    return { isValid: true };
  }