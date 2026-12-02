"use client";

import { useId, type FormEvent } from "react";

interface PageNavigationProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  /** Hides the jump-to-page field (used for the footer copy). */
  compact?: boolean;
}

const buttonClass =
  "rounded border border-hl-gold/60 bg-hl-black/60 px-3 py-1.5 text-sm font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-hl-black/60";

export default function PageNavigation({ page, pageCount, onChange, compact }: PageNavigationProps) {
  const inputId = useId();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const field = e.currentTarget.elements.namedItem("page") as HTMLInputElement;
    const raw = field.value.trim();
    const value = Number(raw);
    // Blank or invalid input is ignored; out-of-range numbers are clamped.
    if (raw === "" || !Number.isInteger(value)) {
      field.value = String(page);
      return;
    }
    const clamped = Math.min(Math.max(value, 1), pageCount);
    field.value = String(clamped);
    onChange(clamped);
  }

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Page navigation">
      <button type="button" className={buttonClass} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>

      {compact ? (
        <span className="px-1 text-sm text-hl-text-muted" aria-live="polite">
          Page {page} of {pageCount}
        </span>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex items-center gap-1.5 text-sm text-hl-text-muted">
          <label htmlFor={inputId} className="sr-only">
            Go to page
          </label>
          {/* key resets the field whenever the page changes by other means */}
          <input
            key={page}
            id={inputId}
            name="page"
            type="number"
            min={1}
            max={pageCount}
            defaultValue={page}
            className="w-14 rounded border border-hl-purple bg-hl-purple-dark/70 px-1.5 py-1.5 text-center text-hl-text focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40"
          />
          <span aria-live="polite">of {pageCount}</span>
        </form>
      )}

      <button type="button" className={buttonClass} disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
}
