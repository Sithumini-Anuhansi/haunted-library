"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import {
  MAX_PDF_SIZE_BYTES,
  MAX_TITLE_LENGTH,
  PdfError,
  analysePdf,
  formatFileSize,
  titleFromFilename,
  validatePdfFile,
  type PdfInfo,
} from "@/lib/pdf";
import { BOOK_CATEGORIES, type Book, type BookCategory } from "@/types";

interface UploadDialogProps {
  onClose: () => void;
  onSave: (book: Book, file: File) => Promise<void>;
}

type Phase = "select" | "processing" | "details";

export default function UploadDialog({ onClose, onSave }: UploadDialogProps) {
  const [phase, setPhase] = useState<Phase>("select");
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<PdfInfo | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BookCategory>("Other");
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

  async function handleFile(selected: File | undefined) {
    if (!selected) return;
    setError(null);

    const problem = validatePdfFile(selected);
    if (problem) {
      setError(problem);
      return;
    }

    setPhase("processing");
    setProgress(0);
    try {
      const result = await analysePdf(selected, setProgress);
      setFile(selected);
      setInfo(result);
      setTitle(result.title ?? titleFromFilename(selected.name));
      setPhase("details");
    } catch (e) {
      setError(
        e instanceof PdfError ? e.message : "Something went wrong while reading this file.",
      );
      setPhase("select");
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files[0]);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file || !info) return;
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Please give the book a title.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          id: crypto.randomUUID(),
          title: cleanTitle,
          filename: file.name,
          fileSize: file.size,
          pageCount: info.pageCount,
          category,
          addedAt: Date.now(),
          favorite: false,
          coverDataUrl: info.coverDataUrl,
        },
        file,
      );
      onClose();
    } catch {
      setError("The book could not be saved. Browser storage may be full.");
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-hl-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-title"
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-xl border border-hl-gold/50 bg-gradient-to-b from-hl-purple-dark to-hl-black p-5 [animation:fade-up_0.3s_ease-out_both] shadow-[0_0_40px_rgba(155,114,200,0.3)] sm:rounded-xl sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="upload-title" className="font-serif text-xl font-semibold text-hl-gold text-glow">
            Add a Book
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="text-2xl leading-none text-hl-text-muted transition-colors hover:text-hl-gold-glow focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:opacity-40"
          >
            &times;
          </button>
        </div>

        {phase === "select" && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex flex-col items-center gap-3 rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
              dragging ? "border-hl-gold bg-hl-purple/40" : "border-hl-purple"
            }`}
          >
            <p className="text-hl-text">Drop a PDF here, or</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-md border border-hl-gold bg-hl-black/60 px-5 py-2 font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow"
            >
              Choose PDF
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              aria-label="PDF file"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <p className="text-xs text-hl-text-muted">
              PDF only, up to {formatFileSize(MAX_PDF_SIZE_BYTES)}.
            </p>
          </div>
        )}

        {phase === "processing" && (
          <div className="py-6 text-center" aria-live="polite">
            <p className="mb-3 text-hl-text">Reading the pages... <span className="tabular-nums text-hl-gold-glow">{progress}%</span></p>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Reading PDF"
              className="h-2 overflow-hidden rounded-full bg-hl-black"
            >
              <div
                className="hl-progress-fill h-full rounded-full transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {phase === "details" && file && info && (
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex gap-4">
              {info.coverDataUrl && (
                <Image
                  src={info.coverDataUrl}
                  alt="First page preview"
                  width={72}
                  height={112}
                  unoptimized
                  className="h-28 w-[4.5rem] shrink-0 rounded border border-hl-gold/50 object-cover"
                />
              )}
              <div className="min-w-0 text-sm text-hl-text-muted">
                <p className="truncate text-hl-text">{file.name}</p>
                <p>
                  {info.pageCount} {info.pageCount === 1 ? "page" : "pages"} &middot;{" "}
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>

            <label className="flex flex-col gap-1 text-sm text-hl-text">
              Title
              <input
                type="text"
                value={title}
                maxLength={MAX_TITLE_LENGTH}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
                className="rounded-md border border-hl-purple bg-hl-black/60 px-3 py-2 text-hl-text focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40"
              />
            </label>

            <label className="flex flex-col gap-1 text-sm text-hl-text">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="rounded-md border border-hl-purple bg-hl-black/60 px-3 py-2 text-hl-text focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40"
              >
                {BOOK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-md border border-hl-purple px-4 py-2 text-hl-text-muted transition-colors hover:text-hl-text disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md border border-hl-gold bg-hl-purple px-5 py-2 font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow disabled:opacity-60"
              >
                {saving ? "Saving..." : "Add to Library"}
              </button>
            </div>
          </form>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded border border-red-400/50 bg-red-950/40 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
