import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Book } from "@/types";

const DB_NAME = "haunted-library-db";
const DB_VERSION = 1;

interface LibraryDB extends DBSchema {
  /** Lightweight metadata, safe to load all at once. */
  books: { key: string; value: Book };
  /** PDF binaries, keyed by book id and loaded one at a time. */
  files: { key: string; value: Blob };
}

let dbPromise: Promise<IDBPDatabase<LibraryDB>> | null = null;

function getDB(): Promise<IDBPDatabase<LibraryDB>> {
  if (!dbPromise) {
    dbPromise = openDB<LibraryDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore("books", { keyPath: "id" });
        db.createObjectStore("files");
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
  const tx = db.transaction(["books", "files"], "readwrite");
  await Promise.all([
    tx.objectStore("books").delete(id),
    tx.objectStore("files").delete(id),
    tx.done,
  ]);
}

/** Used by the reader in the next phase. */
export async function getBookFile(id: string): Promise<Blob | undefined> {
  const db = await getDB();
  return db.get("files", id);
}
