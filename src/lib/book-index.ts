import type { PDFDocumentProxy } from "pdfjs-dist";
import { EMBED_BATCH_SIZE } from "@/lib/ai-limits";
import { embedTexts } from "@/lib/ai-client";
import { chunkPage } from "@/lib/chunking";
import { saveBookIndex } from "@/lib/db";
import { getPageText } from "@/lib/pdf";
import type { BookChunk, BookIndex } from "@/types/ai";

export interface IndexProgress {
  phase: "reading" | "embedding";
  done: number;
  total: number;
}

/**
 * Builds the searchable index for a book once: extract each page's text (reusing
 * the reader's cached extraction), split it into page-tagged passages, embed them
 * through the server, and save the result in IndexedDB. A book with no
 * extractable text is saved as an empty index so it is not scanned again.
 */
export async function buildBookIndex(
  doc: PDFDocumentProxy,
  bookId: string,
  onProgress: (progress: IndexProgress) => void,
  signal: AbortSignal,
): Promise<BookIndex> {
  const chunks: BookChunk[] = [];
  for (let page = 1; page <= doc.numPages; page++) {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    chunks.push(...chunkPage(page, await getPageText(doc, page)));
    if (page % 5 === 0 || page === doc.numPages) onProgress({ phase: "reading", done: page, total: doc.numPages });
  }

  const embedded: BookIndex["chunks"] = [];
  let model = "";
  let dimensions = 0;
  for (let i = 0; i < chunks.length; i += EMBED_BATCH_SIZE) {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    const batch = chunks.slice(i, i + EMBED_BATCH_SIZE);
    const result = await embedTexts(batch.map((c) => c.text), signal);
    model = result.model;
    batch.forEach((chunk, j) => {
      const vector = Float32Array.from(result.embeddings[j]);
      dimensions = vector.length;
      embedded.push({ ...chunk, embedding: vector });
    });
    onProgress({ phase: "embedding", done: embedded.length, total: chunks.length });
  }

  const index: BookIndex = { bookId, model, dimensions, createdAt: Date.now(), chunks: embedded };
  await saveBookIndex(index);
  return index;
}
