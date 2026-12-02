import type { ComponentType, ReactNode } from "react";
import type { ChatMessage } from "@/types/ai";
import LibrarianAvatar from "./LibrarianAvatar";
import SourceReferences from "./SourceReferences";

export interface Persona {
  name: string;
  Avatar: ComponentType<{ size?: number; thinking?: boolean }>;
}

const LIBRARIAN: Persona = { name: "The Librarian", Avatar: LibrarianAvatar };

interface ChatMessageViewProps {
  message: ChatMessage;
  onGoToPage: (page: number) => void;
  /** Who is answering. Defaults to the Librarian. */
  persona?: Persona;
  /** Extra controls under an answer, such as "Shorter" and "More detail". */
  footer?: ReactNode;
}

const DETAIL_LABEL = { short: "Brief", standard: "Standard", detailed: "Detailed" } as const;

function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <strong key={i} className="font-semibold text-hl-gold-glow">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((paragraph, i) => (
        <p key={i} className="whitespace-pre-line [&:not(:first-child)]:mt-2">
          <Inline text={paragraph} />
        </p>
      ))}
    </>
  );
}

export default function ChatMessageView({ message, onGoToPage, persona = LIBRARIAN, footer }: ChatMessageViewProps) {
  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[88%] rounded-lg rounded-br-sm border border-hl-gold/40 bg-gradient-to-br from-hl-purple to-hl-purple-dark px-3.5 py-2.5 text-sm text-hl-text [animation:message-in_0.3s_ease-out_both] sm:max-w-[80%]">
        <span className="sr-only">You asked: </span>
        <Paragraphs text={message.content} />
      </div>
    );
  }

  const notFound = message.found === false;
  const { Avatar } = persona;
  return (
    <div className="flex max-w-[96%] items-start gap-2.5 [animation:message-in_0.35s_ease-out_both] sm:max-w-[88%]">
      <Avatar size={34} />
      <div
        className={`min-w-0 rounded-lg rounded-tl-sm border px-3.5 py-2.5 text-sm leading-relaxed text-hl-text ${
          notFound ? "border-hl-text-muted/40 bg-hl-black/50" : "border-hl-purple bg-hl-black/60"
        }`}
      >
        <span className="sr-only">{persona.name} answered: </span>
        {notFound && (
          <p className="mb-1.5 inline-block rounded-full border border-hl-text-muted/50 px-2 py-0.5 text-[11px] uppercase tracking-wider text-hl-text-muted">
            Not found in this document
          </p>
        )}
        {!notFound && message.detail && (
          <p className="mb-1.5 inline-block rounded-full border border-teal-300/40 px-2 py-0.5 text-[11px] uppercase tracking-wider text-teal-200" data-testid="detail-badge">
            {DETAIL_LABEL[message.detail]}
          </p>
        )}
        <Paragraphs text={message.content} />
        <SourceReferences pages={message.pages ?? []} sources={message.sources ?? []} onGoToPage={onGoToPage} />
        {footer}
      </div>
    </div>
  );
}
