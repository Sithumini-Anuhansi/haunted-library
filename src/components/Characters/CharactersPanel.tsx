"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import CharacterCard from "./CharacterCard";
import CharacterChatPanel from "./CharacterChatPanel";
import { CHARACTER_IDS, CHARACTERS, type CharacterId } from "./characters";
import ExaminerPanel from "./ExaminerPanel";

interface CharactersPanelProps {
  doc: PDFDocumentProxy;
  bookId: string;
  bookTitle: string;
  /** The character being spoken to, or null to show all three. */
  selected: CharacterId | null;
  onSelect: (character: CharacterId | null) => void;
  onGoToPage: (page: number) => void;
  onClose: () => void;
}

/** Enchanted Characters in the reader: pick a character, then talk to them about this book. */
export default function CharactersPanel({ doc, bookId, bookTitle, selected, onSelect, onGoToPage, onClose }: CharactersPanelProps) {
  const back = () => onSelect(null);

  if (selected === "examiner") {
    return <ExaminerPanel key={bookId} doc={doc} bookTitle={bookTitle} onGoToPage={onGoToPage} onClose={onClose} onBack={back} />;
  }
  if (selected) {
    return (
      <CharacterChatPanel key={`${bookId}-${selected}`} doc={doc} bookId={bookId} character={selected} onGoToPage={onGoToPage} onClose={onClose} onBack={back} />
    );
  }

  return (
    <section
      aria-label="Enchanted Characters"
      className="flex flex-col gap-4 rounded-lg border border-hl-gold/40 bg-hl-purple-dark/90 p-4 shadow-[0_0_30px_rgba(155,114,200,0.2)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-semibold text-hl-gold text-glow sm:text-xl">Enchanted Characters</h2>
          <p className="text-xs text-hl-text-muted">Three spirits who know only what this book tells them</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-hl-purple px-3 py-1 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
        >
          Close
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {CHARACTER_IDS.map((id) => (
          <CharacterCard key={id} character={CHARACTERS[id]} onSelect={() => onSelect(id)} />
        ))}
      </div>
    </section>
  );
}
