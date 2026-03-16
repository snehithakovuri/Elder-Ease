export type LanguageCode =
  | "en"
  | "hi"
  | "te"
  | "ta"
  | "kn"
  | "ur"
  | "mr";

const DEFAULT_URL = import.meta.env.VITE_TRANSLATE_URL || "https://libretranslate.de/translate";
const API_KEY = import.meta.env.VITE_TRANSLATE_API_KEY;

const cache = new Map<string, string>();

export async function translateText(
  text: string,
  from: LanguageCode,
  to: LanguageCode,
): Promise<string> {
  if (!text || from === to) return text;

  const key = `${from}:${to}:${text}`;
  if (cache.has(key)) return cache.get(key)!;

  try {
    const res = await fetch(DEFAULT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: text,
        source: from,
        target: to,
        format: "text",
        api_key: API_KEY || undefined,
      }),
    });

    if (!res.ok) {
      throw new Error(`Translation API responded with ${res.status}`);
    }

    const data = (await res.json()) as { translatedText?: string };
    const translated = data.translatedText ?? text;
    cache.set(key, translated);
    return translated;
  } catch (error) {
    console.warn("Translation failed:", error);
    return text;
  }
}

export const languageNames: Record<LanguageCode, string> = {
  en: "English",
  hi: "Hindi",
  te: "Telugu",
  ta: "Tamil",
  kn: "Kannada",
  ur: "Urdu",
  mr: "Marathi",
};

export const speechLangForCode: Record<LanguageCode, string> = {
  en: "en-IN",
  hi: "hi-IN",
  te: "te-IN",
  ta: "ta-IN",
  kn: "kn-IN",
  ur: "ur-PK",
  mr: "mr-IN",
};
