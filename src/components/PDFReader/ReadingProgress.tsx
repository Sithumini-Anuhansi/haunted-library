interface ReadingProgressProps {
  page: number;
  pageCount: number;
}

export default function ReadingProgress({ page, pageCount }: ReadingProgressProps) {
  const percent = pageCount > 0 ? Math.round((page / pageCount) * 100) : 0;
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={1}
        aria-valuemax={pageCount}
        aria-valuenow={page}
        aria-valuetext={`Page ${page} of ${pageCount}, ${percent} percent`}
        className="h-1.5 overflow-hidden rounded-full bg-hl-purple-dark"
      >
        <div
          className="h-full rounded-full bg-hl-gold transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-right text-xs text-hl-text-muted">
        Page {page} of {pageCount} &middot; {percent}% read
      </p>
    </div>
  );
}
