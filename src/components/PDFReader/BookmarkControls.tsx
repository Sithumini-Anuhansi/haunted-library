"use client";

import { useEffect, useRef, useState } from "react";
import IconButton, { iconProps } from "@/components/ui/IconButton";

interface BookmarkControlsProps {
  page: number;
  bookmarks: number[];
  onToggle: () => void;
  onJump: (page: number) => void;
}

export default function BookmarkControls({ page, bookmarks, onToggle, onJump }: BookmarkControlsProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const bookmarked = bookmarks.includes(page);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative flex items-center gap-1.5" role="group" aria-label="Bookmarks">
      <IconButton
        label={bookmarked ? `Remove bookmark from page ${page}` : `Bookmark page ${page}`}
        active={bookmarked}
        onClick={onToggle}
      >
        <svg {...iconProps} fill={bookmarked ? "currentColor" : "none"}>
          <path d="M6 3h12v18l-6-4-6 4z" />
        </svg>
      </IconButton>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="h-9 rounded border border-hl-purple px-2.5 text-sm text-hl-text transition-colors hover:border-hl-gold/60 focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
      >
        Bookmarks <span className="text-hl-text-muted">{bookmarks.length}</span>
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-30 mt-2 w-44 -translate-x-1/2 rounded-lg border border-hl-gold/50 bg-hl-purple-dark p-2 shadow-[0_0_24px_rgba(0,0,0,0.7)]">
          {bookmarks.length === 0 ? (
            <p className="px-2 py-1.5 text-sm text-hl-text-muted">No bookmarks yet.</p>
          ) : (
            <ul className="max-h-56 overflow-y-auto">
              {bookmarks.map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => {
                      onJump(p);
                      setOpen(false);
                    }}
                    aria-current={p === page ? "page" : undefined}
                    className={`w-full rounded px-2 py-1.5 text-left text-sm transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow ${
                      p === page ? "text-hl-gold-glow" : "text-hl-text"
                    }`}
                  >
                    Page {p}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
