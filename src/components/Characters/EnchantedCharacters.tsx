"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { Book } from "@/types";
import CharacterCard from "./CharacterCard";
import { CHARACTER_IDS, CHARACTERS } from "./characters";

/** Enchanted Characters on the library page: choose a book, then a character, and the reader opens with them. */
export default function EnchantedCharacters({ books }: { books: Book[] }) {
  const router = useRouter();
  const id = useId();
  const [chosen, setChosen] = useState<string>("");
  const bookId = books.some((b) => b.id === chosen) ? chosen : (books[0]?.id ?? "");

  return (
    <section aria-labelledby={`${id}-heading`} className="mt-14 rounded-xl border border-hl-gold/30 bg-hl-purple-dark/50 p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id={`${id}-heading`} className="font-serif text-xl font-semibold text-hl-gold text-glow sm:text-2xl">
            Enchanted Characters
          </h2>
          <p className="mt-1 text-sm text-hl-text-muted">Three spirits who know only what your chosen book tells them.</p>
        </div>
        {books.length > 0 && (
          <label className="flex flex-col gap-1 text-xs uppercase tracking-wider text-hl-text-muted sm:w-72">
            Book to study
            <select
              value={bookId}
              onChange={(e) => setChosen(e.target.value)}
              className="rounded border border-hl-purple bg-hl-black/70 px-2.5 py-2 text-sm normal-case tracking-normal text-hl-text focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {books.length === 0 && <p className="mt-3 text-sm text-hl-text-muted">Upload a book first, and the characters will study it with you.</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {CHARACTER_IDS.map((character) => (
          <CharacterCard
            key={character}
            character={CHARACTERS[character]}
            disabled={!bookId}
            onSelect={() => router.push(`/reader/${bookId}?character=${character}`)}
          />
        ))}
      </div>
    </section>
  );
}
