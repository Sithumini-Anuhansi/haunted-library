import type { PDFDocumentProxy } from "pdfjs-dist";

export const MAX_PDF_SIZE_BYTES = 50 * 1024 * 1024;
export const MAX_TITLE_LENGTH = 120;

const COVER_WIDTH = 320;

export class PdfError extends Error {}

export interface PdfInfo {
  title?: string;
  pageCount: number;
  coverDataUrl?: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function titleFromFilename(filename: string): string {
  return filename
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Returns an error message, or null when the file passes the basic checks. */
export function validatePdfFile(file: File): string | null {
  const looksLikePdf =
    file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!looksLikePdf) return "Only PDF files can be added to the library.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_PDF_SIZE_BYTES) {
    return `This file is ${formatFileSize(file.size)}. The limit is ${formatFileSize(MAX_PDF_SIZE_BYTES)}.`;
  }
  return null;
}

/** Loads PDF.js in the browser and points it at the worker served from /public. */
export async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

/** Real PDFs start with "%PDF-", whatever the extension says. */
async function hasPdfSignature(file: File): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  return String.fromCharCode(...head) === "%PDF-";
}

function cleanMetadataTitle(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const title = raw.trim();
  if (title.length < 2) return undefined;
  // Skip auto-generated titles such as "Microsoft Word - report.docx".
  if (/^(microsoft (word|powerpoint|excel)|untitled)\b/i.test(title)) {
    return undefined;
  }
  return title.slice(0, MAX_TITLE_LENGTH);
}

/**
 * Checks that the file is a readable PDF and extracts its title, page count
 * and a cover image of the first page. Runs in the browser only.
 */
export async function analysePdf(
  file: File,
  onProgress: (percent: number) => void,
): Promise<PdfInfo> {
  onProgress(5);
  if (!(await hasPdfSignature(file))) {
    throw new PdfError("This file is not a valid PDF.");
  }

  const pdfjs = await loadPdfjs();
  onProgress(20);

  const data = new Uint8Array(await file.arrayBuffer());
  onProgress(40);

  const loadingTask = pdfjs.getDocument({ data });
  let doc;
  try {
    doc = await loadingTask.promise;
  } catch (error) {
    if (error instanceof pdfjs.PasswordException) {
      throw new PdfError("This PDF is password protected and cannot be opened.");
    }
    void loadingTask.destroy();
    throw new PdfError("This PDF is damaged or could not be read.");
  }

  try {
    onProgress(60);
    let title: string | undefined;
    try {
      const meta = await doc.getMetadata();
      title = cleanMetadataTitle((meta.info as { Title?: unknown })?.Title);
    } catch {
      // Metadata is optional.
    }

    let coverDataUrl: string | undefined;
    try {
      const page = await doc.getPage(1);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: COVER_WIDTH / base.width });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const context = canvas.getContext("2d");
      if (context) {
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        coverDataUrl = canvas.toDataURL("image/jpeg", 0.75);
      }
    } catch {
      // A placeholder cover is used when the first page cannot be drawn.
    }

    onProgress(100);
    return { title, pageCount: doc.numPages, coverDataUrl };
  } finally {
    void loadingTask.destroy();
  }
}


const textCache = new WeakMap<PDFDocumentProxy, Map<number, string>>();

/** Plain text of one page, cached per document so repeated searches stay fast. */
export async function getPageText(doc: PDFDocumentProxy, pageNumber: number): Promise<string> {
  let pages = textCache.get(doc);
  if (!pages) {
    pages = new Map();
    textCache.set(doc, pages);
  }
  const cached = pages.get(pageNumber);
  if (cached !== undefined) return cached;

  const page = await doc.getPage(pageNumber);
  const content = await page.getTextContent();
  const text = content.items
    .map((item) => ("str" in item ? item.str : ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  pages.set(pageNumber, text);
  return text;
}

/** First page in [from, to] that has readable text, or null when none does. */
export async function findPageWithText(
  doc: PDFDocumentProxy,
  from: number,
  to: number,
): Promise<number | null> {
  for (let page = from; page <= to; page++) {
    if (/[\p{L}\p{N}]/u.test(await getPageText(doc, page))) return page;
  }
  return null;
}