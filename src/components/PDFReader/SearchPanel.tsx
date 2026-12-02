"use client";

import { MIN_QUERY_LENGTH, type SearchResult } from "@/hooks/usePdfSearch";

interface SearchPanelProps {
  query: string;
  onQueryChange: (query: string) => void;
  onClose: () => void;
  onSelect: (page: number) => void;
  currentPage: number;
  active: boolean;
  searching: boolean;
  results: SearchResult[];
  scanned: number;
  total: number;
}

export default function SearchPanel({
  query,
  onQueryChange,
  onClose,
  onSelect,
  currentPage,
  active,
  searching,
  results,
  scanned,
  total,
}: SearchPanelProps) {
  const matches = results.reduce((sum, r) => sum + r.count, 0);

  return (
    <section
      aria-label="Search in book"
      className="rounded-lg border border-hl-gold/30 bg-hl-purple-dark/90 p-3"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="flex gap-2">
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search the text of this book..."
          aria-label="Search text in this PDF"
          className="min-w-0 flex-1 rounded border border-hl-purple bg-hl-black/60 px-3 py-2 text-hl-text placeholder:text-hl-text-muted focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40"
        />
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-hl-purple px-3 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
        >
          Close
        </button>
      </div>

      <p className="mt-2 text-xs text-hl-text-muted" role="status" aria-live="polite">
        {!active
          ? `Type at least ${MIN_QUERY_LENGTH} characters.`
          : searching
            ? `Searching... page ${scanned} of ${total}`
            : results.length === 0
              ? "No matches found. Scanned PDFs without a text layer cannot be searched."
              : `${matches} ${matches === 1 ? "match" : "matches"} on ${results.length} ${results.length === 1 ? "page" : "pages"}`}
      </p>

      {results.length > 0 && (
        <ul className="mt-2 max-h-56 overflow-y-auto rounded border border-hl-purple/60">
          {results.map((r) => (
            <li key={r.page} className="border-b border-hl-purple/40 last:border-b-0">
              <button
                type="button"
                onClick={() => onSelect(r.page)}
                aria-current={r.page === currentPage ? "page" : undefined}
                className={`flex w-full gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow ${
                  r.page === currentPage ? "bg-hl-purple/50" : ""
                }`}
              >
                <span className="w-16 shrink-0 text-hl-gold-glow">Page {r.page}</span>
                <span className="min-w-0 flex-1 truncate text-hl-text-muted">{r.snippet}</span>
                {r.count > 1 && <span className="shrink-0 text-xs text-hl-text-muted">&times;{r.count}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
