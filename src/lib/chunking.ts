import { CHUNK_OVERLAP_CHARS, CHUNK_TARGET_CHARS, MAX_PASSAGE_CHARS } from "@/lib/ai-limits";
import type { BookChunk } from "@/types/ai";

function hasText(text: string): boolean {
  return /[\p{L}\p{N}]/u.test(text);
}

/** Breaks a word that is longer than a whole chunk, so no chunk can exceed the API limit. */
function splitHugeWord(word: string): string[] {
  const parts: string[] = [];
  for (let i = 0; i < word.length; i += MAX_PASSAGE_CHARS - 1) parts.push(word.slice(i, i + MAX_PASSAGE_CHARS - 1));
  return parts;
}

/**
 * Splits one page into overlapping passages of roughly CHUNK_TARGET_CHARS.
 * Passages never cross a page boundary, so every one has an exact page number.
 */
export function chunkPage(page: number, rawText: string): BookChunk[] {
  const text = rawText.replace(/\s+/g, " ").trim();
  if (!hasText(text)) return [];

  const words = text.split(" ").flatMap((w) => (w.length >= MAX_PASSAGE_CHARS ? splitHugeWord(w) : [w]));
  const chunks: BookChunk[] = [];
  let start = 0;

  while (start < words.length) {
    let end = start;
    let length = 0;
    while (end < words.length && (length === 0 || length + words[end].length + 1 <= CHUNK_TARGET_CHARS)) {
      length += words[end].length + 1;
      end++;
    }
    chunks.push({ id: `${page}-${chunks.length}`, page, text: words.slice(start, end).join(" ") });
    if (end >= words.length) break;

    // Step back far enough to repeat about CHUNK_OVERLAP_CHARS of text, but always move forward.
    let back = end;
    let overlap = 0;
    while (back > start + 1 && overlap < CHUNK_OVERLAP_CHARS) {
      back--;
      overlap += words[back].length + 1;
    }
    start = Math.max(back, start + 1);
  }
  return chunks;
}
