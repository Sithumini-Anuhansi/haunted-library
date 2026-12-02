"use client";

import type { FormEvent } from "react";

interface PageControlsProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

const buttonClass =
  "rounded border border-hl-gold/60 bg-hl-black/60 px-4 py-2 text-sm font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-hl-black/60";

export default function PageControls({ page, pageCount, onChange }: PageControlsProps) {
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const field = form.elements.namedItem("page") as HTMLInputElement;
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
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button type="button" className={buttonClass} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>

      <form onSubmit={onSubmit} noValidate className="flex items-center gap-2 text-sm text-hl-text-muted">
        <label htmlFor="page-jump" className="sr-only">
          Go to page
        </label>
        {/* key resets the field whenever the page changes by other means */}
        <input
          key={page}
          id="page-jump"
          name="page"
          type="number"
          min={1}
          max={pageCount}
          defaultValue={page}
          className="w-16 rounded border border-hl-purple bg-hl-purple-dark/70 px-2 py-1.5 text-center text-hl-text focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40"
        />
        <span>of {pageCount}</span>
      </form>

      <button type="button" className={buttonClass} disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
}
