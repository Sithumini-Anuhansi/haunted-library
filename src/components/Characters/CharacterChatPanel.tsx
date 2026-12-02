"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import ChatInput from "@/components/AIChat/ChatInput";
import ChatMessageView from "@/components/AIChat/ChatMessageView";
import SuggestedQuestions from "@/components/AIChat/SuggestedQuestions";
import OptionGroup from "@/components/Quiz/OptionGroup";
import TypingDots from "@/components/ui/TypingDots";
import { isLengthFollowUp, LENGTH_FOLLOW_UPS, useCharacterChat, type IndexState } from "@/hooks/useLibrarian";
import type { ChatCharacter, ExplanationDetail } from "@/types/ai";
import { CHARACTERS, WITCH_SUGGESTIONS } from "./characters";

interface CharacterChatPanelProps {
  doc: PDFDocumentProxy;
  bookId: string;
  character: ChatCharacter;
  onGoToPage: (page: number) => void;
  onClose: () => void;
  /** Shown as "All characters" when the panel was opened from the character list. */
  onBack?: () => void;
}

interface ChatCopy {
  greeting: string;
  thinking: string;
  logLabel: string;
  placeholder: string;
  suggestions?: string[];
}

const COPY: Record<ChatCharacter, ChatCopy> = {
  librarian: {
    greeting:
      "Greetings, seeker. I keep the pages of this document. Ask me anything, or ask for a summary, and I will search them for you and tell you honestly if the answer is not written here.",
    thinking: "The Librarian is consulting the shelves",
    logLabel: "Conversation with the Librarian",
    placeholder: "Ask the Librarian about this document...",
  },
  witch: {
    greeting:
      "Ah, a curious mind! Name any topic from this document that puzzles you and I will brew a simple explanation, with an example and the key terms. Ask me for shorter or deeper whenever you like.",
    thinking: "The Scholar Witch is stirring her cauldron",
    logLabel: "Conversation with the Scholar Witch",
    placeholder: "Name a topic for the Scholar Witch to explain...",
    suggestions: WITCH_SUGGESTIONS,
  },
};

const DETAILS = ["short", "standard", "detailed"] as const;
const DETAIL_LABEL: Record<ExplanationDetail, string> = { short: "Brief", standard: "Standard", detailed: "Detailed" };

const quietButton =
  "rounded border border-hl-purple px-3 py-1 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow";

function IndexingBanner({ state, name }: { state: Extract<IndexState, { kind: "indexing" }>; name: string }) {
  const percent = state.total > 0 ? Math.round((state.done / state.total) * 100) : 0;
  const label = state.phase === "reading" ? "Reading the pages" : "Studying the passages";
  return (
    <div className="flex flex-col gap-2 rounded border border-hl-gold/30 bg-hl-black/50 px-4 py-3" role="status" aria-live="polite">
      <p className="text-sm text-hl-text">
        {label}... <span className="text-hl-text-muted">{state.done} of {state.total}</span>
      </p>
      <div
        role="progressbar"
        aria-label={`Preparing ${name.replace(/^The /, "the ")}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 overflow-hidden rounded-full bg-hl-purple-dark"
      >
        <div className="h-full rounded-full bg-hl-gold transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-xs text-hl-text-muted">This happens once for each document. You can keep reading meanwhile.</p>
    </div>
  );
}

/** A grounded conversation with the Librarian or the Scholar Witch about the open book. */
export default function CharacterChatPanel({ doc, bookId, character, onGoToPage, onClose, onBack }: CharacterChatPanelProps) {
  const info = CHARACTERS[character];
  const copy = COPY[character];
  const { Avatar } = info;
  const chat = useCharacterChat(doc, bookId, character);
  const { messages, indexState, asking, failure, historyLoaded } = chat;
  const [detail, setDetail] = useState<ExplanationDetail>("standard");
  const logRef = useRef<HTMLDivElement>(null);
  const ready = indexState.kind === "ready";
  const witch = character === "witch";
  const lastAnswer = [...messages].reverse().find((m) => m.role === "librarian");

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages.length, asking, failure]);

  // The topic of the latest explanation: the last question that was not itself a length request.
  const topic = [...messages].reverse().find((m) => m.role === "user" && !isLengthFollowUp(m.content))?.content ?? "";
  const reExplain = (length: "short" | "detailed") =>
    void chat.send(
      LENGTH_FOLLOW_UPS[length],
      length,
      `Explain this again, ${length === "short" ? "more briefly" : "in more detail"}: ${topic}`,
    );

  const lengthControls = (
    <div className="mt-3 flex flex-wrap gap-2 border-t border-hl-purple/60 pt-2.5" role="group" aria-label="Change the explanation length">
      <button type="button" disabled={asking || !topic} onClick={() => reExplain("short")} className={quietButton}>
        Shorter
      </button>
      <button type="button" disabled={asking || !topic} onClick={() => reExplain("detailed")} className={quietButton}>
        More detail
      </button>
    </div>
  );

  return (
    <section
      aria-label={info.name}
      className="flex flex-col gap-4 rounded-lg border border-hl-gold/40 bg-hl-purple-dark/90 p-4 shadow-[0_0_30px_rgba(155,114,200,0.2)] sm:p-5"
      onKeyDown={(e) => {
        if (e.key === "Escape" && (e.target as HTMLElement).tagName !== "TEXTAREA") onClose();
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar size={46} thinking={asking} />
          <div>
            <h2 className="font-serif text-lg font-semibold text-hl-gold text-glow sm:text-xl">{info.name}</h2>
            <p className="text-xs text-hl-text-muted">{info.epithet}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {onBack && (
            <button type="button" onClick={onBack} className={quietButton}>
              &larr; All characters
            </button>
          )}
          {messages.length > 0 && (
            <button type="button" onClick={chat.clear} className={quietButton}>
              Clear chat
            </button>
          )}
          <button type="button" onClick={onClose} className={quietButton}>
            Close
          </button>
        </div>
      </div>

      {indexState.kind === "loading" && (
        <p className="text-sm text-hl-text-muted" role="status">
          {info.name} is opening the document...
        </p>
      )}
      {indexState.kind === "indexing" && <IndexingBanner state={indexState} name={info.name} />}
      {indexState.kind === "empty" && (
        <p role="alert" className="rounded border border-hl-gold/40 bg-hl-black/50 px-4 py-3 text-sm text-hl-text">
          This document has no readable text, so {info.name.replace(/^The /, "the ")} has nothing to work from. Scanned PDFs are made of
          pictures, not text.
        </p>
      )}
      {indexState.kind === "unavailable" && (
        <p role="alert" className="rounded border border-hl-gold/40 bg-hl-black/50 px-4 py-3 text-sm text-hl-text">
          {indexState.message}
        </p>
      )}
      {indexState.kind === "error" && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded border border-red-400/50 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          <span>{indexState.message}</span>
          <button
            type="button"
            onClick={chat.rebuild}
            className="rounded border border-red-300/60 px-3 py-1 transition-colors hover:bg-red-900/50 focus-visible:outline-2 focus-visible:outline-red-200"
          >
            Try again
          </button>
        </div>
      )}

      {(ready || indexState.kind === "indexing") && historyLoaded && (
        <div
          ref={logRef}
          role="log"
          aria-label={copy.logLabel}
          aria-live="polite"
          className="flex max-h-[26rem] min-h-24 flex-col gap-3 overflow-y-auto rounded border border-hl-purple/50 bg-hl-black/30 p-3"
        >
          {messages.length === 0 && !asking && (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-2.5">
                <Avatar size={34} />
                <p className="rounded-lg rounded-tl-sm border border-hl-purple bg-hl-black/60 px-3.5 py-2.5 text-sm text-hl-text">{copy.greeting}</p>
              </div>
              <SuggestedQuestions onPick={(q) => void chat.send(q, detail)} disabled={!ready || asking} questions={copy.suggestions} />
            </div>
          )}

          {messages.map((message) => (
            <ChatMessageView
              key={message.id}
              message={message}
              onGoToPage={onGoToPage}
              persona={info}
              footer={witch && message === lastAnswer && message.found !== false && !asking ? lengthControls : undefined}
            />
          ))}

          {asking && (
            <div className="flex items-center gap-2.5 [animation:message-in_0.3s_ease-out_both]" role="status" aria-live="polite" data-testid={`${character}-thinking`}>
              <Avatar size={34} thinking />
              <div className="flex items-center gap-2 rounded-lg border border-hl-purple bg-hl-black/60 px-3.5 py-2.5 text-sm text-hl-text-muted">
                {copy.thinking}
                <TypingDots dotClass={info.dot} />
              </div>
            </div>
          )}

          {failure && !asking && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded border border-red-400/50 bg-red-950/40 px-3.5 py-2.5 text-sm text-red-200">
              <span>{failure.message}</span>
              <button
                type="button"
                onClick={() => void chat.retry()}
                className="rounded border border-red-300/60 px-3 py-1 transition-colors hover:bg-red-900/50 focus-visible:outline-2 focus-visible:outline-red-200"
              >
                Ask again
              </button>
            </div>
          )}
        </div>
      )}

      {witch && ready && (
        <OptionGroup label="Explanation length" options={DETAILS} value={detail} format={(d) => DETAIL_LABEL[d]} onChange={setDetail} disabled={asking} />
      )}

      <ChatInput
        disabled={!ready || asking}
        placeholder={ready ? copy.placeholder : `${info.name} is not ready yet`}
        onSend={(q) => void chat.send(q, detail)}
      />
    </section>
  );
}
