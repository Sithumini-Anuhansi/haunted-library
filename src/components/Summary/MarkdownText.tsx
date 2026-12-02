import type { ReactNode } from "react";

interface MarkdownTextProps {
  text: string;
  /** Called when a page reference such as (p. 12) is clicked. */
  onGoToPage: (page: number) => void;
}

const INLINE = /(\*\*[^*]+\*\*|\(pp?\.\s*[0-9][0-9\s,\u2013\u2014-]*\))/g;

function inline(text: string, onGoToPage: (page: number) => void): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i} className="font-semibold text-[#1c1206]">{part.slice(2, -2)}</strong>;
    }
    const ref = part.match(/^\((pp?\.\s*([0-9][0-9\s,\u2013\u2014-]*))\)$/);
    if (ref) {
      const first = Number(ref[2].match(/\d+/)?.[0]);
      return (
        <button
          key={i}
          type="button"
          onClick={() => onGoToPage(first)}
          aria-label={`Go to page ${first}`}
          className="mx-0.5 rounded-full border border-[#8a6d2a]/70 bg-[#c6a15b]/25 px-1.5 py-px align-baseline text-[0.8em] font-medium text-[#5a4210] transition-colors hover:bg-[#c6a15b]/55 focus-visible:outline-2 focus-visible:outline-[#5a4210]"
        >
          {ref[1].replace(/\s+/g, " ").trim()}
        </button>
      );
    }
    return part;
  });
}

type Block =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] };

function parse(markdown: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
    paragraph = [];
  };

  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    const bullet = line.match(/^[-*\u2022]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (!line) {
      flush();
    } else if (heading) {
      flush();
      blocks.push({ kind: "heading", text: heading[1] });
    } else if (bullet || numbered) {
      flush();
      const ordered = !bullet;
      const last = blocks[blocks.length - 1];
      const text = (bullet ?? numbered)![1];
      if (last?.kind === "list" && last.ordered === ordered) last.items.push(text);
      else blocks.push({ kind: "list", ordered, items: [text] });
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

/** A small, safe Markdown renderer: headings, lists, paragraphs, bold and clickable page references. */
export default function MarkdownText({ text, onGoToPage }: MarkdownTextProps) {
  return (
    <div className="flex flex-col gap-2.5 text-[15px] leading-relaxed text-[#2a1d0c]">
      {parse(text).map((block, i) => {
        if (block.kind === "heading") {
          return (
            <h4 key={i} className="mt-1 font-serif text-base font-bold text-[#3b2a0e]">
              {inline(block.text, onGoToPage)}
            </h4>
          );
        }
        if (block.kind === "list") {
          const Tag = block.ordered ? "ol" : "ul";
          return (
            <Tag key={i} className={`flex flex-col gap-1.5 pl-5 ${block.ordered ? "list-decimal" : "list-disc"} marker:text-[#8a6d2a]`}>
              {block.items.map((item, j) => (
                <li key={j}>{inline(item, onGoToPage)}</li>
              ))}
            </Tag>
          );
        }
        return <p key={i}>{inline(block.text, onGoToPage)}</p>;
      })}
    </div>
  );
}
