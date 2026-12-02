import type { PDFDocumentProxy } from "pdfjs-dist";
import { getPageText } from "@/lib/pdf";
import type { Chapter } from "@/types/summary";

/** Scanning every page for headings is only worth it for documents up to this size. */
const MAX_HEADING_SCAN_PAGES = 600;

interface OutlineItem {
  title: string;
  dest: string | unknown[] | null;
  items?: OutlineItem[];
}

async function pageOfDestination(doc: PDFDocumentProxy, dest: OutlineItem["dest"]): Promise<number | null> {
  try {
    const resolved = typeof dest === "string" ? await doc.getDestination(dest) : dest;
    if (!Array.isArray(resolved) || resolved.length === 0) return null;
    const target = resolved[0];
    if (typeof target === "number") return target + 1;
    if (target && typeof target === "object") return (await doc.getPageIndex(target as Parameters<PDFDocumentProxy["getPageIndex"]>[0])) + 1;
    return null;
  } catch {
    return null;
  }
}

/**
 * Chapters do not always start at the top of a page, so a chapter's range runs
 * from its first page to the page where the next one begins. Neighbouring
 * chapters can therefore share a page, and the summary prompt accounts for it.
 */
function withEndPages(starts: { title: string; startPage: number }[], numPages: number, source: Chapter["source"]): Chapter[] {
  const sorted = [...starts].sort((a, b) => a.startPage - b.startPage);
  return sorted.map((c, i) => ({
    id: `${source}-${i}`,
    title: c.title,
    startPage: c.startPage,
    endPage: Math.max(c.startPage, sorted[i + 1]?.startPage ?? numPages),
    source,
  }));
}

async function chaptersFromOutline(doc: PDFDocumentProxy): Promise<Chapter[]> {
  const outline = (await doc.getOutline().catch(() => null)) as OutlineItem[] | null;
  if (!outline?.length) return [];
  // Many books wrap everything in a single top-level entry for the book itself.
  const items = outline.length === 1 && outline[0].items?.length ? outline[0].items : outline;

  const starts: { title: string; startPage: number }[] = [];
  for (const item of items) {
    const startPage = await pageOfDestination(doc, item.dest);
    const title = item.title?.trim();
    if (startPage && title && startPage <= doc.numPages) starts.push({ title: title.slice(0, 120), startPage });
  }
  return withEndPages(starts, doc.numPages, "outline");
}

const HEADING = /^\s*((?:chapter|part|section|unit|lesson)\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)\b[:.\s\u2013\u2014-]*[^.!?]{0,50})/i;

/** The first line of text on a page, so a heading's title does not run into the body text. */
async function firstLine(doc: PDFDocumentProxy, pageNumber: number): Promise<string> {
  const content = await (await doc.getPage(pageNumber)).getTextContent();
  const parts: string[] = [];
  for (const item of content.items) {
    if (!("str" in item)) continue;
    if (item.str.trim()) parts.push(item.str);
    if (item.hasEOL && parts.length > 0) break;
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

async function chaptersFromHeadings(doc: PDFDocumentProxy, signal?: AbortSignal): Promise<Chapter[]> {
  const starts: { title: string; startPage: number }[] = [];
  for (let page = 1; page <= doc.numPages; page++) {
    if (signal?.aborted) return [];
    // The cached page text is a quick first check; only likely heading pages are read again.
    if (!HEADING.test((await getPageText(doc, page)).slice(0, 100))) continue;
    const heading = (await firstLine(doc, page)).match(HEADING);
    if (heading) starts.push({ title: heading[1].replace(/[\s:.\u2013\u2014-]+$/, "").slice(0, 80), startPage: page });
  }
  return withEndPages(starts, doc.numPages, "headings");
}

/** The document's chapters, or an empty list when none can be found. */
export async function detectChapters(doc: PDFDocumentProxy, signal?: AbortSignal): Promise<Chapter[]> {
  const fromOutline = await chaptersFromOutline(doc);
  if (fromOutline.length >= 2) return fromOutline;
  if (doc.numPages > MAX_HEADING_SCAN_PAGES) return [];
  const fromHeadings = await chaptersFromHeadings(doc, signal);
  return fromHeadings.length >= 2 ? fromHeadings : [];
}
