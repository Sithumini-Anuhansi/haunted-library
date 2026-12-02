import type { PageRange, SummaryMode } from "@/types/summary";

export const MODE_INFO: Record<SummaryMode, { label: string; description: string }> = {
  quick: { label: "Quick Summary", description: "A few sentences on what it is about." },
  detailed: { label: "Detailed Summary", description: "Topic by topic, with the important details." },
  chapters: { label: "Chapter-wise Summary", description: "One chapter or page range at a time." },
  keypoints: { label: "Key Points", description: "The main points as a short list." },
  terms: { label: "Key Terms and Definitions", description: "Important terms and what they mean." },
  simple: { label: "Simple Explanation", description: "Plain language, with jargon explained." },
};

export function describeRange(range: PageRange): string {
  return range.start === range.end ? `page ${range.start}` : `pages ${range.start}\u2013${range.end}`;
}
