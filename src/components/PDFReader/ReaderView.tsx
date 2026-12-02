"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import CharactersPanel from "@/components/Characters/CharactersPanel";
import { isCharacterId, type CharacterId } from "@/components/Characters/characters";
import FloatingParticles from "@/components/ui/FloatingParticles";
import { useToast } from "@/components/ui/Toast";
import QuizPanel from "@/components/Quiz/QuizPanel";
import SummaryPanel from "@/components/Summary/SummaryPanel";
import VoiceReader from "@/components/VoicePlayer/VoiceReader";
import { usePdfSearch } from "@/hooks/usePdfSearch";
import { getBook, getBookFile, updateBook } from "@/lib/db";
import { loadPdfjs } from "@/lib/pdf";
import type { Book } from "@/types";
import PageNavigation from "./PageNavigation";
import PDFToolbar from "./PDFToolbar";
import PDFViewer from "./PDFViewer";
import ReadingProgress from "./ReadingProgress";
import SearchPanel from "./SearchPanel";
import { ZOOM_DEFAULT, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from "./ZoomControls";

type Status = "loading" | "ready" | "missing" | "error";

/** Height of the site navigation bar the toolbar sticks beneath. */
const NAVBAR_OFFSET = "65px";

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
  const { bookId } = useParams<{ bookId: string }>();
  const notify = useToast();
  const rootRef = useRef<HTMLDivElement>(null);

  const [status, setStatus] = useState<Status>("loading");
  const [book, setBook] = useState<Book | null>(null);
  const [file, setFile] = useState<Blob | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(ZOOM_DEFAULT);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  // A link such as /reader/<id>?character=witch opens that character straight away.
  const wanted = useSearchParams().get("character");
  const [character, setCharacter] = useState<CharacterId | null>(isCharacterId(wanted) ? wanted : null);
  const [charactersOpen, setCharactersOpen] = useState(character !== null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [fullscreenSupported] = useState(
    () => typeof document !== "undefined" && document.fullscreenEnabled === true,
  );

  const search = usePdfSearch(doc, searchText);

  // Load the book and its PDF from IndexedDB.
  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | null = null;

    (async () => {
      try {
        const [meta, stored] = await Promise.all([getBook(bookId), getBookFile(bookId)]);
        if (cancelled) return;
        if (!meta || !stored) {
          setStatus("missing");
          return;
        }
        const pdfjs = await loadPdfjs();
        const data = new Uint8Array(await stored.arrayBuffer());
        const task = pdfjs.getDocument({ data });
        destroy = () => void task.destroy();
        const loaded = await task.promise;
        if (cancelled) return;

        setBook(meta);
        setFile(stored);
        setDoc(loaded);
        setBookmarks((meta.bookmarks ?? []).filter((p) => p >= 1 && p <= loaded.numPages));
        const saved = meta.lastReadPage ?? 1;
        setPage(Math.min(Math.max(saved, 1), loaded.numPages));
        setStatus("ready");
        document.title = `${meta.title} | Haunted Library`;
        void updateBook(bookId, { lastOpenedAt: Date.now() }).catch(() => {});
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [bookId]);

  const pageCount = doc?.numPages ?? 0;

  const goTo = useCallback(
    (target: number) => {
      if (!pageCount) return;
      const next = Math.min(Math.max(Math.round(target), 1), pageCount);
      setPage(next);
      updateBook(bookId, { lastReadPage: next }).catch(() =>
        setNotice("Your reading place could not be saved."),
      );
    },
    [bookId, pageCount],
  );

  const toggleBookmark = useCallback(() => {
    const next = bookmarks.includes(page)
      ? bookmarks.filter((p) => p !== page)
      : [...bookmarks, page].sort((a, b) => a - b);
    const adding = next.length > bookmarks.length;
    setBookmarks(next);
    updateBook(bookId, { bookmarks: next })
      .then(() => notify(adding ? `Page ${page} bookmarked.` : `Bookmark removed from page ${page}.`, adding ? "success" : "info"))
      .catch(() => setNotice("The bookmark could not be saved."));
  }, [bookId, bookmarks, page, notify]);

  const zoomIn = useCallback(() => setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP)), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP)), []);
  const zoomReset = useCallback(() => setZoom(ZOOM_DEFAULT), []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      rootRef.current?.requestFullscreen().catch(() => setNotice("Fullscreen is not available here."));
    }
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const download = useCallback(() => {
    if (!file || !book) return;
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = book.filename || `${book.title}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    notify(`Downloading "${link.download}".`, "info");
  }, [file, book, notify]);

  // Keyboard shortcuts: arrows turn pages, +, - and 0 zoom.
  useEffect(() => {
    if (status !== "ready") return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight") goTo(page + 1);
      else if (e.key === "ArrowLeft") goTo(page - 1);
      else if (e.key === "+" || e.key === "=") zoomIn();
      else if (e.key === "-") zoomOut();
      else if (e.key === "0") zoomReset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, page, goTo, zoomIn, zoomOut, zoomReset]);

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
            <p className="text-hl-text-muted">This PDF is damaged or could not be read.</p>
          </>
        )}
        {status !== "loading" && <BackLink />}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={`relative flex flex-1 flex-col ${isFullscreen ? "h-dvh overflow-y-auto bg-hl-black" : ""}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(155,114,200,0.2),transparent_60%)]"
      />
      <FloatingParticles />

      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
          <BackLink />
          <h1
            className="truncate font-serif text-xl font-semibold text-hl-gold text-glow sm:text-2xl"
            title={book.title}
          >
            {book.title}
          </h1>
        </div>

        <ReadingProgress page={page} pageCount={pageCount} />

        <PDFToolbar
          page={page}
          pageCount={pageCount}
          zoom={zoom}
          bookmarks={bookmarks}
          searchOpen={searchOpen}
          voiceOpen={voiceOpen}
          charactersOpen={charactersOpen}
          summaryOpen={summaryOpen}
          quizOpen={quizOpen}
          isFullscreen={isFullscreen}
          fullscreenSupported={fullscreenSupported}
          stickyTop={isFullscreen ? "0px" : NAVBAR_OFFSET}
          onPageChange={goTo}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onZoomReset={zoomReset}
          onToggleBookmark={toggleBookmark}
          onToggleSearch={() => setSearchOpen((v) => !v)}
          onToggleVoice={() => setVoiceOpen((v) => !v)}
          onToggleCharacters={() => {
            setCharactersOpen((v) => !v);
            setCharacter(null);
          }}
          onToggleSummary={() => setSummaryOpen((v) => !v)}
          onToggleQuiz={() => setQuizOpen((v) => !v)}
          onToggleFullscreen={toggleFullscreen}
          onDownload={download}
        />

        {notice && (
          <p
            role="alert"
            className="flex items-center justify-between gap-3 rounded border border-red-400/50 bg-red-950/40 px-4 py-2 text-sm text-red-200"
          >
            {notice}
            <button type="button" onClick={() => setNotice(null)} className="underline">
              Dismiss
            </button>
          </p>
        )}

        {searchOpen && (
          <SearchPanel
            query={searchText}
            onQueryChange={setSearchText}
            onClose={() => setSearchOpen(false)}
            onSelect={goTo}
            currentPage={page}
            active={search.active}
            searching={search.searching}
            results={search.results}
            scanned={search.scanned}
            total={search.total}
          />
        )}

        {charactersOpen && (
          <CharactersPanel
            key={bookId}
            doc={doc}
            bookId={bookId}
            bookTitle={book.title}
            selected={character}
            onSelect={setCharacter}
            onGoToPage={goTo}
            onClose={() => {
              setCharactersOpen(false);
              setCharacter(null);
            }}
          />
        )}

        {summaryOpen && (
          <SummaryPanel
            key={bookId}
            doc={doc}
            bookId={bookId}
            bookTitle={book.title}
            onGoToPage={goTo}
            onClose={() => setSummaryOpen(false)}
          />
        )}

        {quizOpen && (
          <QuizPanel
            key={bookId}
            doc={doc}
            bookId={bookId}
            bookTitle={book.title}
            onGoToPage={goTo}
            onClose={() => setQuizOpen(false)}
          />
        )}

        {voiceOpen && (
          <VoiceReader
            doc={doc}
            page={page}
            pageCount={pageCount}
            onPageChange={goTo}
            onClose={() => setVoiceOpen(false)}
          />
        )}

        <PDFViewer doc={doc} pageNumber={page} zoom={zoom} highlightQuery={searchOpen ? search.query : ""} />

        <div className="flex justify-center">
          <PageNavigation page={page} pageCount={pageCount} onChange={goTo} compact />
        </div>
      </div>
    </div>
  );
}
