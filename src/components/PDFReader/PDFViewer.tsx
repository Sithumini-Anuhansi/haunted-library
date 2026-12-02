"use client";

import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { loadPdfjs } from "@/lib/pdf";

const MAX_FIT_WIDTH = 900;
/** Keeps zoomed canvases within a sane memory budget. */
const MAX_CANVAS_WIDTH_PX = 4096;
const MAX_CANVAS_PIXELS = 24_000_000;

interface Highlight {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface PDFViewerProps {
  doc: PDFDocumentProxy;
  pageNumber: number;
  /** 1 = fit to the available width. */
  zoom: number;
  /** Lower-cased text to highlight on the page. Empty for none. */
  highlightQuery: string;
}

/**
 * Draws a single PDF page at a time, so large documents never render every
 * page at once. The page is drawn on parchment and fades in on change.
 */
export default function PDFViewer({ doc, pageNumber, zoom, highlightQuery }: PDFViewerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [available, setAvailable] = useState(0);
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState(false);
  const [drawn, setDrawn] = useState({ page: 0, width: 0 });
  const [highlights, setHighlights] = useState<{ page: number; width: number; items: Highlight[] }>({
    page: 0,
    width: 0,
    items: [],
  });

  const cssWidth = Math.floor(Math.min(available, MAX_FIT_WIDTH) * zoom);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Draw the page.
  useEffect(() => {
    if (!cssWidth) return;
    let cancelled = false;
    let task: RenderTask | null = null;

    (async () => {
      try {
        setRendering(true);
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const cssScale = cssWidth / base.width;
        const cssHeight = base.height * cssScale;
        const ratio = Math.max(
          1,
          Math.min(
            window.devicePixelRatio || 1,
            MAX_CANVAS_WIDTH_PX / cssWidth,
            Math.sqrt(MAX_CANVAS_PIXELS / (cssWidth * cssHeight)),
          ),
        );
        const viewport = page.getViewport({ scale: cssScale * ratio });

        // Render off-screen, then swap in, so page changes never flicker.
        const offscreen = document.createElement("canvas");
        offscreen.width = Math.floor(viewport.width);
        offscreen.height = Math.floor(viewport.height);
        const context = offscreen.getContext("2d");
        if (!context) throw new Error("Canvas unavailable");

        task = page.render({ canvas: offscreen, canvasContext: context, viewport });
        await task.promise;
        if (cancelled) return;

        const visible = canvasRef.current;
        const visibleContext = visible?.getContext("2d");
        if (!visible || !visibleContext) return;
        visible.width = offscreen.width;
        visible.height = offscreen.height;
        visible.style.width = `${cssWidth}px`;
        visible.style.height = `${Math.round(cssHeight)}px`;
        visibleContext.drawImage(offscreen, 0, 0);

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          visible.animate(
            [
              { opacity: 0, transform: "translateX(14px)" },
              { opacity: 1, transform: "translateX(0)" },
            ],
            { duration: 320, easing: "ease-out" },
          );
        }
        setError(false);
        setDrawn({ page: pageNumber, width: cssWidth });
        setRendering(false);
      } catch {
        // A cancelled render rejects; only real failures are reported.
        if (!cancelled) {
          setError(true);
          setRendering(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, pageNumber, cssWidth]);

  // Work out where search matches sit on this page.
  useEffect(() => {
    if (!cssWidth || !highlightQuery) return;
    let cancelled = false;

    (async () => {
      try {
        const [pdfjs, page] = await Promise.all([loadPdfjs(), doc.getPage(pageNumber)]);
        const base = page.getViewport({ scale: 1 });
        const cssScale = cssWidth / base.width;
        const viewport = page.getViewport({ scale: cssScale });
        const content = await page.getTextContent();
        const items: Highlight[] = [];

        for (const item of content.items) {
          if (!("str" in item) || !item.str) continue;
          const text = item.str.toLowerCase();
          const tx = pdfjs.Util.transform(viewport.transform, item.transform);
          const fontHeight = Math.hypot(tx[2], tx[3]);
          const itemWidth = item.width * cssScale;
          for (let i = text.indexOf(highlightQuery); i !== -1; i = text.indexOf(highlightQuery, i + highlightQuery.length)) {
            items.push({
              left: tx[4] + (itemWidth * i) / text.length,
              top: tx[5] - fontHeight,
              width: (itemWidth * highlightQuery.length) / text.length,
              height: fontHeight * 1.15,
            });
          }
        }
        if (!cancelled) setHighlights({ page: pageNumber, width: cssWidth, items });
      } catch {
        if (!cancelled) setHighlights({ page: pageNumber, width: cssWidth, items: [] });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [doc, pageNumber, cssWidth, highlightQuery]);

  const showHighlights =
    highlightQuery !== "" &&
    highlights.page === pageNumber &&
    highlights.width === cssWidth &&
    drawn.page === pageNumber &&
    drawn.width === cssWidth;

  return (
    <div ref={scrollRef} className="relative w-full overflow-x-auto pb-2">
      <div
        className={`relative isolate mx-auto w-fit rounded-sm bg-hl-parchment shadow-[0_0_40px_rgba(155,114,200,0.28)] transition-opacity duration-300 ${
          rendering ? "opacity-60" : "opacity-100"
        }`}
        style={{ minWidth: cssWidth || undefined, minHeight: rendering && drawn.page === 0 ? 360 : undefined }}
        aria-busy={rendering}
      >
        {/* Multiplying the page's white with parchment tints the paper and keeps the ink dark. */}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Page ${pageNumber}`}
          className="block mix-blend-multiply"
        />
        {showHighlights &&
          highlights.items.map((h, i) => (
            <span
              key={i}
              data-highlight
              aria-hidden="true"
              className="pointer-events-none absolute rounded-[2px] bg-hl-gold/55"
              style={{ left: h.left, top: h.top, width: h.width, height: h.height }}
            />
          ))}
        {/* Aged-paper vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_70px_rgba(110,75,25,0.38)]"
        />
      </div>
      {error && (
        <p
          role="alert"
          className="absolute left-1/2 top-8 -translate-x-1/2 rounded border border-red-400/50 bg-red-950/90 px-4 py-2 text-sm text-red-200"
        >
          This page could not be drawn.
        </p>
      )}
    </div>
  );
}
