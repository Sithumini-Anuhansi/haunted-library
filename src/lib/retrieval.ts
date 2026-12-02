import { MAX_PASSAGES_PER_REQUEST } from "@/lib/ai-limits";
import { topMatches } from "@/lib/vector";
import type { AskScope, IndexedChunk } from "@/types/ai";

/** Words that mark a request for the whole document rather than a specific fact. */
const OVERVIEW_PATTERN =
  /\b(summar(?:y|ies|i[sz]e[sd]?|i[sz]ing)|overview|synopsis|recap|gist|tl;?\s?dr|in a nutshell|outline|main (?:ideas?|points?|themes?|takeaways?|topics?)|key (?:ideas?|points?|takeaways?|topics?)|what(?:'s| is| does) (?:this|it|the \w+) (?:about|say|cover|contain)|what(?:'s| is) in (?:this|it|the \w+))\b/i;

export function isOverviewQuestion(question: string): boolean {
  return OVERVIEW_PATTERN.test(question);
}

export interface PassageSelection {
  passages: IndexedChunk[];
  scope: AskScope;
}

/** True when the whole document fits in one request, so no searching is needed. */
export function fitsInOneRequest(chunks: IndexedChunk[]): boolean {
  return chunks.length <= MAX_PASSAGES_PER_REQUEST;
}

/** `count` indexes spread evenly from the first passage to the last. */
function spreadIndexes(total: number, count: number): number[] {
  if (total <= count) return Array.from({ length: total }, (_, i) => i);
  return [...new Set(Array.from({ length: count }, (_, i) => Math.round((i * (total - 1)) / (count - 1))))];
}

/**
 * Chooses the passages to send with a question. A document small enough to fit
 * is sent whole. A summary request on a longer document gets the closest
 * matches plus passages spread across it, in reading order. Anything else gets
 * the closest matches only.
 */
export function selectPassages(chunks: IndexedChunk[], question: string, queries: number[][] | null, matchLimit: number): PassageSelection {
  if (fitsInOneRequest(chunks)) return { passages: chunks, scope: "complete" };
  if (!queries) throw new Error("Query embeddings are required for a document that does not fit in one request.");

  if (!isOverviewQuestion(question)) {
    return { passages: topMatches(chunks, queries, matchLimit), scope: "matches" };
  }

  // A few of the closest matches, then evenly spaced passages covering the whole document.
  const chosen = new Set<IndexedChunk>(topMatches(chunks, queries, Math.floor((MAX_PASSAGES_PER_REQUEST * 3) / 8)));
  for (const wanted of spreadIndexes(chunks.length, MAX_PASSAGES_PER_REQUEST - chosen.size)) {
    // If a match already covers this spot, take the next passage that is still free.
    for (let step = 0; step < chunks.length; step++) {
      const candidate = chunks[(wanted + step) % chunks.length];
      if (!chosen.has(candidate)) {
        chosen.add(candidate);
        break;
      }
    }
  }
  const position = new Map(chunks.map((c, i) => [c, i]));
  const passages = [...chosen].sort((a, b) => (position.get(a) ?? 0) - (position.get(b) ?? 0));
  return { passages, scope: "sample" };
}
