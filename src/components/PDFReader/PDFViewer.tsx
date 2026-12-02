"use client";

import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";

const MAX_PAGE_WIDTH = 900;

interface PDFViewerProps {
  doc: PDFDocumentProxy;
  pageNumber: number;
}

/** Draws one PDF page, scaled to the available width. */
export default function PDFViewer({ doc, pageNumber }: PDFViewerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(Math.min(entry.contentRect.width, MAX_PAGE_WIDTH)));
    });
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    let cancelled = false;
    let task: RenderTask | null = null;

    (async () => {
      try {
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const cssScale = width / base.width;
        const ratio = window.devicePixelRatio || 1;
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
        visible.style.width = `${Math.floor(viewport.width / ratio)}px`;
        visible.style.height = `${Math.floor(viewport.height / ratio)}px`;
        visibleContext.drawImage(offscreen, 0, 0);
        setError(false);
        setRendering(false);
      } catch {
        // A cancelled render rejects; only report real failures.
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
  }, [doc, pageNumber, width]);

  return (
    <div ref={wrapperRef} className="relative flex w-full justify-center">
      <canvas
        ref={canvasRef}
        aria-label={`Page ${pageNumber}`}
        className={`rounded bg-white shadow-[0_0_40px_rgba(74,26,122,0.6)] transition-opacity duration-300 ${
          rendering ? "opacity-40" : "opacity-100"
        }`}
        style={{ minHeight: rendering ? 300 : undefined, minWidth: rendering ? 200 : undefined }}
      />
      {error && (
        <p role="alert" className="absolute top-8 rounded border border-red-400/50 bg-red-950/80 px-4 py-2 text-sm text-red-200">
          This page could not be drawn.
        </p>
      )}
    </div>
  );
}
