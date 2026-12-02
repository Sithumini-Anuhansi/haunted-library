/** A passage of a book. Chunks never cross a page boundary, so page numbers stay exact. */
export interface BookChunk {
  id: string;
  /** 1-indexed PDF page. */
  page: number;
  text: string;
}

export interface IndexedChunk extends BookChunk {
  embedding: Float32Array;
}

/** The searchable index for one book, stored in IndexedDB. */
export interface BookIndex {
  bookId: string;
  model: string;
  dimensions: number;
  createdAt: number;
  chunks: IndexedChunk[];
}

export interface SourceReference {
  page: number;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "librarian";
  content: string;
  createdAt: number;
  /** Answer messages only: how long the Scholar Witch was asked to be. */
  detail?: ExplanationDetail;
  /** Librarian messages only. False means the book did not contain the answer. */
  found?: boolean;
  /** PDF pages the answer relied on. Always taken from retrieved passages. */
  pages?: number[];
  sources?: SourceReference[];
}

export interface StoredChat {
  bookId: string;
  messages: ChatMessage[];
}

export interface HistoryTurn {
  role: "user" | "assistant";
  content: string;
}

/**
 * What the supplied passages represent:
 * matches  - the best matches for the question
 * complete - the whole document, in page order
 * sample   - a mix of best matches and passages spread across the document
 */
export type AskScope = "matches" | "complete" | "sample";

/** Which enchanted character answers. Both use the same retrieval and grounding checks. */
export type ChatCharacter = "librarian" | "witch";

/** How long the Scholar Witch's explanation should be. */
export type ExplanationDetail = "short" | "standard" | "detailed";

export interface AskRequest {
  question: string;
  scope?: AskScope;
  character?: ChatCharacter;
  detail?: ExplanationDetail;
  history: HistoryTurn[];
  sources: { page: number; text: string }[];
}

export interface AskResponse {
  found: boolean;
  answer: string;
  /** 1-based numbers of the supplied sources that the answer relied on. */
  sources: number[];
  pages: number[];
}

export interface EmbedRequest {
  texts: string[];
}

export interface EmbedResponse {
  embeddings: number[][];
  model: string;
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}
