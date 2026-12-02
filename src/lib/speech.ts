export const SPEECH_RATES = [0.75, 1, 1.25, 1.5, 2] as const;
export type SpeechRate = (typeof SPEECH_RATES)[number];
export const DEFAULT_RATE: SpeechRate = 1;

/** Browsers (notably Chrome) can cut off very long utterances, so keep each one short. */
export const MAX_SEGMENT_LENGTH = 220;

export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window
  );
}

/** False for blank pages and pages that hold only images (scanned PDFs). */
export function hasReadableText(text: string): boolean {
  return /[\p{L}\p{N}]/u.test(text);
}

function splitLongSentence(text: string, maxLength: number): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > maxLength) {
    // Prefer a comma or semicolon, then any space, then a hard cut.
    let cut = Math.max(rest.lastIndexOf(", ", maxLength - 1), rest.lastIndexOf("; ", maxLength - 1));
    if (cut < maxLength * 0.4) cut = rest.lastIndexOf(" ", maxLength - 1);
    if (cut <= 0) cut = maxLength - 1;
    parts.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

/** Splits page text into sentence-sized pieces, each short enough to speak reliably. */
export function splitIntoSegments(text: string, maxLength = MAX_SEGMENT_LENGTH): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?\u2026]+(?:[.!?\u2026]+["')\]\u201D\u2019]*|$)\s*/g) ?? [clean];
  const segments: string[] = [];
  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    if (trimmed.length <= maxLength) segments.push(trimmed);
    else segments.push(...splitLongSentence(trimmed, maxLength));
  }
  return segments;
}

/** Picks the best voice for a language tag, falling back to the browser default. */
export function pickDefaultVoice(
  voices: SpeechSynthesisVoice[],
  lang: string,
): SpeechSynthesisVoice | undefined {
  if (voices.length === 0) return undefined;
  const wanted = lang.toLowerCase();
  const base = wanted.split("-")[0];
  const same = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-") === wanted;
  return (
    voices.find((v) => same(v) && v.default) ??
    voices.find(same) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(base) && v.default) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(base)) ??
    voices.find((v) => v.default) ??
    voices[0]
  );
}

/** Voices matching the user's language first, then alphabetical. */
export function sortVoices(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice[] {
  const base = lang.toLowerCase().split("-")[0];
  const rank = (v: SpeechSynthesisVoice) => (v.lang.toLowerCase().startsWith(base) ? 0 : 1);
  return [...voices].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}
