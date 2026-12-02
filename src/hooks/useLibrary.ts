"use client";

import { useCallback, useEffect, useState } from "react";
import * as db from "@/lib/db";
import type { Book } from "@/types";

export function useLibrary() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    db.getAllBooks()
      .then((stored) => {
        if (!cancelled) setBooks(stored);
      })
      .catch(() => {
        if (!cancelled) {
          setError("The library could not be opened. Browser storage may be unavailable.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const addBook = useCallback(async (book: Book, file: Blob) => {
    await db.addBook(book, file);
    setBooks((prev) => [book, ...prev]);
  }, []);

  const patchBook = useCallback(
    async (id: string, patch: Partial<Omit<Book, "id">>) => {
      try {
        const updated = await db.updateBook(id, patch);
        setBooks((prev) => prev.map((b) => (b.id === id ? updated : b)));
        setError(null);
      } catch {
        setError("That change could not be saved.");
      }
    },
    [],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      const book = books.find((b) => b.id === id);
      if (book) void patchBook(id, { favorite: !book.favorite });
    },
    [books, patchBook],
  );

  const markOpened = useCallback(
    (id: string) => {
      void patchBook(id, { lastOpenedAt: Date.now() });
    },
    [patchBook],
  );

  const removeBook = useCallback(async (id: string) => {
    try {
      await db.deleteBook(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      setError(null);
    } catch {
      setError("That book could not be deleted.");
    }
  }, []);

  return { books, loading, error, addBook, toggleFavorite, markOpened, removeBook };
}
