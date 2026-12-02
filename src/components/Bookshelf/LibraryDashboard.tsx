"use client";

import { useCallback, useMemo, useState } from "react";
import EnchantedCharacters from "@/components/Characters/EnchantedCharacters";
import FloatingParticles from "@/components/ui/FloatingParticles";
import { useToast } from "@/components/ui/Toast";
import { useLibrary } from "@/hooks/useLibrary";
import BookSearch from "./BookSearch";
import BookSection from "./BookSection";
import CategoryFilter, { type CategoryFilterValue } from "./CategoryFilter";
import type { Book } from "@/types";
import EmptyShelf from "./EmptyShelf";
import UploadDialog from "./UploadDialog";

const RECENT_LIMIT = 4;

export default function LibraryDashboard() {
  const { books, loading, error, addBook, toggleFavorite, markOpened, removeBook } =
    useLibrary();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilterValue>("All");
  const [uploading, setUploading] = useState(false);

  const normalized = query.trim().toLowerCase();
  const filtering = normalized !== "" || category !== "All";

  const collection = useMemo(
    () =>
      books.filter(
        (b) =>
          (category === "All" || b.category === category) &&
          b.title.toLowerCase().includes(normalized),
      ),
    [books, category, normalized],
  );
  const recent = useMemo(
    () =>
      books
        .filter((b) => b.lastOpenedAt)
        .sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0))
        .slice(0, RECENT_LIMIT),
    [books],
  );
  const favorites = useMemo(() => books.filter((b) => b.favorite), [books]);

  const notify = useToast();
  // Stable callbacks, so memoised book cards only re-render when their own book changes.
  const onDelete = useCallback(
    (id: string) => {
      const title = books.find((b) => b.id === id)?.title;
      void removeBook(id).then(() => {
        if (title) notify(`"${title}" was returned to the shadows.`, "info");
      });
    },
    [books, removeBook, notify],
  );
  const actions = useMemo(
    () => ({ onToggleFavorite: toggleFavorite, onDelete, onOpen: markOpened }),
    [toggleFavorite, onDelete, markOpened],
  );
  const saveBook = useCallback(
    async (book: Book, file: File) => {
      await addBook(book, file);
      notify(`"${book.title}" has joined your library.`);
    },
    [addBook, notify],
  );

  return (
    <div className="relative flex-1 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(155,114,200,0.3),transparent_60%)]"
      />
      <FloatingParticles />

      <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        <header className="text-center sm:text-left">
          <h1 className="font-serif text-3xl font-semibold tracking-wide text-hl-gold text-glow sm:text-5xl">
            The Grand Library
          </h1>
          <p className="mt-2 text-hl-text-muted sm:text-lg">
            Your collection of forbidden knowledge
          </p>
        </header>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <BookSearch value={query} onChange={setQuery} />
          <button
            type="button"
            onClick={() => setUploading(true)}
            className="rounded-md border border-hl-gold bg-hl-purple-dark px-6 py-2.5 font-medium tracking-wide text-hl-gold-glow transition-colors [animation:glow-pulse_3s_ease-in-out_infinite] hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow"
          >
            Upload PDF
          </button>
        </div>

        {books.length > 0 && (
          <div className="mt-5">
            <CategoryFilter books={books} value={category} onChange={setCategory} />
          </div>
        )}

        {error && (
          <p role="alert" className="mt-6 rounded border border-red-400/50 bg-red-950/40 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        )}

        {loading ? (
          <p className="mt-16 text-center text-hl-text-muted" aria-live="polite">
            Lighting the candles...
          </p>
        ) : books.length === 0 ? (
          <div className="mt-16 flex flex-col items-center gap-4 rounded-xl border border-dashed border-hl-gold/30 bg-hl-purple-dark/40 p-10 text-center [animation:fade-up_0.6s_ease-out_both]">
            <EmptyShelf />
            <h2 className="text-xl text-hl-gold">The shelves are empty</h2>
            <p className="max-w-sm text-hl-text-muted">
              Upload your first PDF and it will appear here as a book of its own.
            </p>
            <button
              type="button"
              onClick={() => setUploading(true)}
              className="rounded-full border border-hl-gold bg-hl-purple px-6 py-2.5 font-medium text-hl-gold-glow shadow-[0_0_18px_rgba(198,161,91,0.3)] hover:shadow-[0_0_28px_rgba(227,199,138,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow"
            >
              Upload PDF
            </button>
          </div>
        ) : (
          <>
            {!filtering && recent.length > 0 && (
              <BookSection id="recent-heading" title="Recently Opened" books={recent} {...actions} />
            )}
            {!filtering && favorites.length > 0 && (
              <BookSection id="favorites-heading" title="Favorites" books={favorites} {...actions} />
            )}
            {collection.length > 0 ? (
              <BookSection
                id="collection-heading"
                title={filtering ? "Search Results" : "Book Collection"}
                books={collection}
                {...actions}
              />
            ) : (
              <p className="mt-16 text-center text-hl-text-muted" role="status">
                No books match your search.
              </p>
            )}
          </>
        )}

        {!loading && <EnchantedCharacters books={books} />}
      </div>

      {uploading && (
        <UploadDialog onClose={() => setUploading(false)} onSave={saveBook} />
      )}
    </div>
  );
}
