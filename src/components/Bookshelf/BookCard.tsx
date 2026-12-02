"use client";

import Link from "next/link";
import { useState } from "react";
import type { Book } from "@/types";
import BookCover from "./BookCover";

export interface BookActions {
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onOpen: (id: string) => void;
}

const dateFormat = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

export default function BookCard({
  book,
  onToggleFavorite,
  onDelete,
  onOpen,
}: { book: Book } & BookActions) {
  const [confirming, setConfirming] = useState(false);

  return (
    <article className="group relative flex flex-col rounded-lg border border-hl-purple/60 bg-hl-purple-dark/70 transition-all duration-300 hover:-translate-y-1.5 hover:border-hl-gold/70 hover:shadow-[0_0_28px_rgba(201,168,76,0.3)] focus-within:border-hl-gold/70">
      <div className="relative">
        <BookCover book={book} />
        <button
          type="button"
          onClick={() => onToggleFavorite(book.id)}
          aria-pressed={book.favorite}
          aria-label={
            book.favorite
              ? `Remove ${book.title} from favorites`
              : `Add ${book.title} to favorites`
          }
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full border border-hl-gold/50 bg-hl-black/70 text-hl-gold-glow backdrop-blur-sm transition-all hover:scale-110 hover:shadow-[0_0_14px_rgba(240,192,96,0.6)] focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={book.favorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6.4 5.3 5.3 0 0 1 21.3 12C19 16.4 12 21 12 21z" />
          </svg>
        </button>

        {confirming && (
          <div
            role="alertdialog"
            aria-label={`Delete ${book.title}?`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-hl-black/90 p-4 text-center"
          >
            <p className="font-serif text-hl-text">Banish this book forever?</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onDelete(book.id)}
                className="rounded border border-red-400/70 px-3 py-1.5 text-sm text-red-300 transition-colors hover:bg-red-500/20 focus-visible:outline-2 focus-visible:outline-red-300"
              >
                Delete
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => setConfirming(false)}
                className="rounded border border-hl-gold/60 px-3 py-1.5 text-sm text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
              >
                Keep
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 font-serif text-base font-semibold leading-snug text-hl-gold" title={book.title}>
          {book.title}
        </h3>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-hl-text-muted">
          <span className="rounded-full border border-hl-gold/40 px-2 py-0.5 text-hl-gold-glow">
            {book.category}
          </span>
          <span>{dateFormat.format(book.addedAt)}</span>
        </div>
        <div className="mt-auto flex items-center gap-2 pt-2">
          <Link
            href={`/reader/${book.id}`}
            onClick={() => onOpen(book.id)}
            className="flex-1 rounded border border-hl-gold bg-hl-black/60 px-3 py-1.5 text-center text-sm font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
          >
            Open
          </Link>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Delete ${book.title}`}
            className="flex h-8 w-8 items-center justify-center rounded border border-hl-purple text-hl-text-muted transition-colors hover:border-red-400/70 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-red-300"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
