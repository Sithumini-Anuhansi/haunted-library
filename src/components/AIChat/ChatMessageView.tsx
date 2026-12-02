import type { ChatMessage } from "@/types/ai";
import LibrarianAvatar from "./LibrarianAvatar";
import SourceReferences from "./SourceReferences";

interface ChatMessageViewProps {
  message: ChatMessage;
  onGoToPage: (page: number) => void;
}

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((paragraph, i) => (
        <p key={i} className="whitespace-pre-line [&:not(:first-child)]:mt-2">
          {paragraph}
        </p>
      ))}
    </>
  );
}

export default function ChatMessageView({ message, onGoToPage }: ChatMessageViewProps) {
  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[88%] rounded-lg rounded-br-sm border border-hl-gold/40 bg-hl-purple/60 px-3.5 py-2.5 text-sm text-hl-text sm:max-w-[80%]">
        <span className="sr-only">You asked: </span>
        <Paragraphs text={message.content} />
      </div>
    );
  }

  const notFound = message.found === false;
  return (
    <div className="flex max-w-[96%] items-start gap-2.5 sm:max-w-[88%]">
      <LibrarianAvatar size={34} />
      <div
        className={`min-w-0 rounded-lg rounded-tl-sm border px-3.5 py-2.5 text-sm leading-relaxed text-hl-text ${
          notFound ? "border-hl-text-muted/40 bg-hl-black/50" : "border-hl-purple bg-hl-black/60"
        }`}
      >
        <span className="sr-only">The Librarian answered: </span>
        {notFound && (
          <p className="mb-1.5 inline-block rounded-full border border-hl-text-muted/50 px-2 py-0.5 text-[11px] uppercase tracking-wider text-hl-text-muted">
            Not found in this document
          </p>
        )}
        <Paragraphs text={message.content} />
        <SourceReferences pages={message.pages ?? []} sources={message.sources ?? []} onGoToPage={onGoToPage} />
      </div>
    </div>
  );
}
