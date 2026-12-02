"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import FloatingParticles from "@/components/ui/FloatingParticles";
import { getBook, getBookFile, updateBook } from "@/lib/db";
import { loadPdfjs } from "@/lib/pdf";
import type { Book } from "@/types";
import PageControls from "./PageControls";
import PDFViewer from "./PDFViewer";

type Status = "loading" | "ready" | "missing" | "error";

const progressKey = (id: string) => `hl-progress-${id}`;

function readSavedPage(id: string): number {
  try {
    const saved = Number(localStorage.getItem(progressKey(id)));
    return Number.isInteger(saved) && saved >= 1 ? saved : 1;
  } catch {
    return 1;
  }
}

function BackLink() {
  return (
    <Link
      href="/library"
      className="text-sm text-hl-text-muted transition-colors hover:text-hl-gold-glow focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
    >
      &larr; Back to the Grand Library
    </Link>
  );
}

export default function ReaderView() {
  const { id } = useParams<{ id: string }>();
  const [status, setStatus] = useState<Status>("loading");
  const [book, setBook] = useState<Book | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | null = null;

    (async () => {
      try {
        const [meta, file] = await Promise.all([getBook(id), getBookFile(id)]);
        if (cancelled) return;
        if (!meta || !file) {
          setStatus("missing");
          return;
        }
        const pdfjs = await loadPdfjs();
        const data = new Uint8Array(await file.arrayBuffer());
        const task = pdfjs.getDocument({ data });
        destroy = () => void task.destroy();
        const loaded = await task.promise;
        if (cancelled) return;

        setBook(meta);
        setDoc(loaded);
        setPage(Math.min(readSavedPage(id), loaded.numPages));
        setStatus("ready");
        document.title = `${meta.title} | Haunted Library`;
        void updateBook(id, { lastOpenedAt: Date.now() }).catch(() => {});
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [id]);

  const pageCount = doc?.numPages ?? 0;

  const goTo = useCallback(
    (target: number) => {
      if (!pageCount) return;
      const next = Math.min(Math.max(target, 1), pageCount);
      setPage(next);
      try {
        localStorage.setItem(progressKey(id), String(next));
      } catch {
        // Progress is a convenience; ignore storage failures.
      }
    },
    [id, pageCount],
  );

  useEffect(() => {
    if (status !== "ready") return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "SELECT") return;
      if (e.key === "ArrowRight") goTo(page + 1);
      if (e.key === "ArrowLeft") goTo(page - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, page, goTo]);

  if (status !== "ready" || !book || !doc) {
    return (
      <div className="relative flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
        {status === "loading" && (
          <p className="text-hl-text-muted" aria-live="polite">
            Opening the book...
          </p>
        )}
        {status === "missing" && (
          <>
            <h1 className="font-serif text-2xl text-hl-gold">This book is lost to the shadows</h1>
            <p className="text-hl-text-muted">It may have been deleted, or it was added in another browser.</p>
          </>
        )}
        {status === "error" && (
          <>
            <h1 className="font-serif text-2xl text-hl-gold">The pages would not open</h1>
            <p className="text-hl-text-muted">This PDF could not be read.</p>
          </>
        )}
        {status !== "loading" && <BackLink />}
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(74,26,122,0.45),transparent_60%)]"
      />
      <FloatingParticles />

      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <BackLink />
          <h1 className="truncate font-serif text-xl font-semibold text-hl-gold text-glow sm:text-2xl" title={book.title}>
            {book.title}
          </h1>
        </div>

        <div
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={1}
          aria-valuemax={pageCount}
          aria-valuenow={page}
          className="h-1.5 overflow-hidden rounded-full bg-hl-purple-dark"
        >
          <div
            className="h-full rounded-full bg-hl-gold transition-[width] duration-300"
            style={{ width: `${(page / pageCount) * 100}%` }}
          />
        </div>

        <PageControls page={page} pageCount={pageCount} onChange={goTo} />
        <PDFViewer doc={doc} pageNumber={page} />
        <PageControls page={page} pageCount={pageCount} onChange={goTo} />
      </div>
    </div>
  );
}
