import type { SourceReference } from "@/types/ai";

interface SourceReferencesProps {
  pages: number[];
  sources: SourceReference[];
  onGoToPage: (page: number) => void;
}

/** Page chips that jump to the cited page, plus the passages the answer came from. */
export default function SourceReferences({ pages, sources, onGoToPage }: SourceReferencesProps) {
  if (pages.length === 0) return null;
  return (
    <div className="mt-3 border-t border-hl-purple/60 pt-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs uppercase tracking-wider text-hl-text-muted">Sources</span>
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onGoToPage(page)}
            aria-label={`Go to page ${page}`}
            className="rounded-full border border-hl-gold/60 bg-hl-black/50 px-2.5 py-0.5 text-xs font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
          >
            Page {page}
          </button>
        ))}
      </div>
      {sources.length > 0 && (
        <details className="group mt-2">
          <summary className="cursor-pointer text-xs text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow">
            Show the passages
          </summary>
          <ul className="mt-2 flex flex-col gap-2">
            {sources.map((s, i) => (
              <li key={i} className="rounded border border-hl-purple/50 bg-hl-black/40 px-2.5 py-2 text-xs leading-relaxed text-hl-text-muted">
                <span className="mr-1.5 font-medium text-hl-gold-glow">Page {s.page}</span>
                {s.snippet}
                {s.snippet.length >= 240 ? "..." : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
