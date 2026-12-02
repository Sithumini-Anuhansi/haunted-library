import { MODE_INFO, describeRange } from "@/lib/summary-modes";
import type { SummaryResult } from "@/types/summary";

/** Markdown with the reader's own formatting removed, for plain-text exports. */
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+(.*)$/gm, (_m, heading: string) => `${heading.toUpperCase()}`)
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "\u2022 ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function heading(summary: SummaryResult, bookTitle: string): string {
  const section = summary.sectionLabel ? ` \u2013 ${summary.sectionLabel}` : "";
  return `${MODE_INFO[summary.mode].label}: ${bookTitle}${section}`;
}

function meta(summary: SummaryResult): string {
  return `${describeRange(summary.range)} \u00b7 ${new Date(summary.createdAt).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" })}`;
}

export function toMarkdownDocument(summary: SummaryResult, bookTitle: string): string {
  const notes = summary.notices.map((n) => `> ${n}`).join("\n>\n");
  return `# ${heading(summary, bookTitle)}\n\n*${meta(summary)}*\n\n${notes ? `${notes}\n\n` : ""}${summary.text}\n`;
}

export function toPlainTextDocument(summary: SummaryResult, bookTitle: string): string {
  const notes = summary.notices.map((n) => `Note: ${n}`).join("\n");
  return `${heading(summary, bookTitle)}\n${meta(summary)}\n\n${notes ? `${notes}\n\n` : ""}${markdownToPlainText(summary.text)}\n`;
}

export function exportFileName(summary: SummaryResult, bookTitle: string, extension: "md" | "txt"): string {
  const slug = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
  const pages = summary.range.start === summary.range.end ? `p${summary.range.start}` : `p${summary.range.start}-${summary.range.end}`;
  return `${slug(bookTitle) || "summary"}-${summary.mode}-${pages}.${extension}`;
}

export function downloadTextFile(fileName: string, content: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fall back for browsers or contexts without clipboard permission.
    const box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}
