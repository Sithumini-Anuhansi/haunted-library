import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Book } from "@/types";
import type { BookIndex, ChatCharacter, ChatMessage, StoredChat } from "@/types/ai";
import type { QuizAttempt } from "@/types/quiz";
import type { SavedSummary } from "@/types/summary";

const DB_NAME = "haunted-library-db";
const DB_VERSION = 4;

interface LibraryDB extends DBSchema {
  /** Lightweight metadata, safe to load all at once. */
  books: { key: string; value: Book };
  /** PDF binaries, keyed by book id and loaded one at a time. */
  files: { key: string; value: Blob };
  /** Passage embeddings for AI question answering, one record per book. */
  indexes: { key: string; value: BookIndex };
  /** The Librarian conversation, one record per book. */
  chats: { key: string; value: StoredChat };
  /** Saved summaries from the Spell of Summarization. */
  summaries: { key: string; value: SavedSummary; indexes: { bookId: string } };
  /** Trial of Knowledge attempts. */
  quizzes: { key: string; value: QuizAttempt; indexes: { bookId: string } };
}

let dbPromise: Promise<IDBPDatabase<LibraryDB>> | null = null;

function getDB(): Promise<IDBPDatabase<LibraryDB>> {
  if (!dbPromise) {
    dbPromise = openDB<LibraryDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore("books", { keyPath: "id" });
          db.createObjectStore("files");
        }
        if (oldVersion < 2) {
          db.createObjectStore("indexes", { keyPath: "bookId" });
          db.createObjectStore("chats", { keyPath: "bookId" });
        }
        if (oldVersion < 3) {
          db.createObjectStore("summaries", { keyPath: "id" }).createIndex("bookId", "bookId");
        }
        if (oldVersion < 4) {
          db.createObjectStore("quizzes", { keyPath: "id" }).createIndex("bookId", "bookId");
        }
      },
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

export async function getAllBooks(): Promise<Book[]> {
  const db = await getDB();
  const books = await db.getAll("books");
  return books.sort((a, b) => b.addedAt - a.addedAt);
}

export async function getBook(id: string): Promise<Book | undefined> {
  const db = await getDB();
  return db.get("books", id);
}

export async function addBook(book: Book, file: Blob): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(["books", "files"], "readwrite");
  await Promise.all([
    tx.objectStore("books").put(book),
    tx.objectStore("files").put(file, book.id),
    tx.done,
  ]);
}

export async function updateBook(
  id: string,
  patch: Partial<Omit<Book, "id">>,
): Promise<Book> {
  const db = await getDB();
  const tx = db.transaction("books", "readwrite");
  const existing = await tx.store.get(id);
  if (!existing) {
    await tx.done;
    throw new Error("Book not found");
  }
  const updated: Book = { ...existing, ...patch };
  await tx.store.put(updated);
  await tx.done;
  return updated;
}

export async function deleteBook(id: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(["books", "files", "indexes", "chats", "summaries", "quizzes"], "readwrite");
  const summaryKeys = await tx.objectStore("summaries").index("bookId").getAllKeys(id);
  const quizKeys = await tx.objectStore("quizzes").index("bookId").getAllKeys(id);
  await Promise.all([
    tx.objectStore("books").delete(id),
    tx.objectStore("files").delete(id),
    tx.objectStore("indexes").delete(id),
    tx.objectStore("chats").delete(id),
    tx.objectStore("chats").delete(chatKey(id, "witch")),
    ...summaryKeys.map((key) => tx.objectStore("summaries").delete(key)),
    ...quizKeys.map((key) => tx.objectStore("quizzes").delete(key)),
    tx.done,
  ]);
}
/** Used by the reader in the next phase. */
export async function getBookFile(id: string): Promise<Blob | undefined> {
  const db = await getDB();
  return db.get("files", id);
}


export async function getBookIndex(bookId: string): Promise<BookIndex | undefined> {
  const db = await getDB();
  return db.get("indexes", bookId);
}

export async function saveBookIndex(index: BookIndex): Promise<void> {
  const db = await getDB();
  await db.put("indexes", index);
}

const MAX_STORED_MESSAGES = 100;

/**
 * Where a character's conversation about a book is stored. The Librarian keeps the
 * original key (the book id), so existing conversations are kept.
 */
export function chatKey(bookId: string, character: ChatCharacter): string {
  return character === "librarian" ? bookId : `${bookId}::${character}`;
}

export async function getChat(bookId: string): Promise<ChatMessage[]> {
  const db = await getDB();
  return (await db.get("chats", bookId))?.messages ?? [];
}

export async function saveChat(bookId: string, messages: ChatMessage[]): Promise<void> {
  const db = await getDB();
  if (messages.length === 0) {
    await db.delete("chats", bookId);
    return;
  }
  await db.put("chats", { bookId, messages: messages.slice(-MAX_STORED_MESSAGES) });
}

export async function getSummaries(bookId: string): Promise<SavedSummary[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex("summaries", "bookId", bookId);
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveSummary(summary: SavedSummary): Promise<void> {
  const db = await getDB();
  await db.put("summaries", summary);
}

export async function deleteSummary(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("summaries", id);
}

export async function getQuizAttempts(bookId: string): Promise<QuizAttempt[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex("quizzes", "bookId", bookId);
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveQuizAttempt(attempt: QuizAttempt): Promise<void> {
  const db = await getDB();
  await db.put("quizzes", attempt);
}