import type { IndexedChunk } from "@/types/ai";

export function cosineSimilarity(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  return denominator === 0 ? 0 : dot / denominator;
}

/**
 * The passages closest to any of the query embeddings. Using several queries
 * lets a follow-up question match both its own words and its earlier context.
 */
export function topMatches(chunks: IndexedChunk[], queries: number[][], limit: number): IndexedChunk[] {
  return chunks
    .map((chunk) => ({
      chunk,
      score: Math.max(...queries.map((q) => (q.length === chunk.embedding.length ? cosineSimilarity(q, chunk.embedding) : 0))),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((m) => m.chunk);
}
