interface ReadingProgressProps {
  page: number;
  pageCount: number;
  /** What is being counted. Pages by default; the voice reader counts sentences. */
  unit?: string;
  label?: string;
}

/** A gilded progress bar with a glowing marker at the reader's position. */
export default function ReadingProgress({ page, pageCount, unit = "Page", label = "Reading progress" }: ReadingProgressProps) {
  const percent = pageCount > 0 ? Math.round((page / pageCount) * 100) : 0;
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={pageCount}
        aria-valuenow={page}
        aria-valuetext={`${unit} ${page} of ${pageCount}, ${percent} percent`}
        className="relative h-2 rounded-full bg-hl-black/70 ring-1 ring-hl-purple/60"
      >
        <div className="hl-progress-fill h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${percent}%` }} />
        <span
          aria-hidden="true"
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-hl-gold-glow bg-hl-black shadow-[0_0_10px_rgba(227,199,138,0.8)] transition-[left] duration-500 ease-out"
          style={{ left: `${percent}%` }}
        />
      </div>
      <p className="text-right text-xs text-hl-text-muted">
        {unit} <span className="tabular-nums text-hl-text">{page}</span> of {pageCount} &middot;{" "}
        <span className="tabular-nums text-hl-gold-glow">{percent}%</span> read
      </p>
    </div>
  );
}
