"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import OptionGroup from "@/components/Quiz/OptionGroup";
import TypingDots from "@/components/ui/TypingDots";
import { MAX_HINTS, useExaminer, type ExaminerEntry } from "@/hooks/useExaminer";
import { DIFFICULTY_LABEL, QUESTION_TYPE_LABEL } from "@/lib/quiz-labels";
import { DIFFICULTIES, QUESTION_TYPES, type QuizSettings } from "@/types/quiz";
import { CHARACTERS, EXAMINER_ROUNDS } from "./characters";

interface ExaminerPanelProps {
  doc: PDFDocumentProxy;
  bookTitle: string;
  onGoToPage: (page: number) => void;
  onClose: () => void;
  onBack?: () => void;
}

const info = CHARACTERS.examiner;
const { Avatar } = info;
const LETTERS = ["A", "B", "C", "D"];
const COUNTS = [5, 10] as const;

const quietButton =
  "rounded border border-hl-purple px-3 py-1 text-sm text-hl-text-muted transition-colors hover:text-hl-text focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-40";
const goldButton =
  "rounded border border-hl-gold bg-hl-purple px-4 py-2 text-sm font-medium text-hl-gold-glow shadow-[0_0_12px_rgba(198,161,91,0.35)] transition-colors hover:bg-hl-purple/80 focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-40";

function Bubble({ children, testId }: { children: React.ReactNode; testId?: string }) {
  return (
    <div className="flex max-w-[96%] items-start gap-2.5 [animation:message-in_0.3s_ease-out_both] sm:max-w-[88%]" data-testid={testId}>
      <Avatar size={34} />
      <div className="min-w-0 rounded-lg rounded-tl-sm border border-red-300/30 bg-hl-black/60 px-3.5 py-2.5 text-sm leading-relaxed text-hl-text">
        <span className="sr-only">The Examiner says: </span>
        {children}
      </div>
    </div>
  );
}

function Entry({ entry, onGoToPage }: { entry: ExaminerEntry; onGoToPage: (page: number) => void }) {
  switch (entry.kind) {
    case "text":
      return <Bubble>{entry.text}</Bubble>;
    case "question":
      return (
        <Bubble testId="examiner-question">
          <p className="text-xs uppercase tracking-wider text-hl-text-muted">
            Question {entry.number} of {entry.total} &middot; {entry.question.kind === "mc" ? "Multiple choice" : "True or false"}
          </p>
          <p className="mt-1 font-serif text-base text-hl-gold">{entry.question.prompt}</p>
        </Bubble>
      );
    case "hint":
      return (
        <Bubble testId="examiner-hint">
          <span className="font-semibold text-hl-gold-glow">Hint: </span>
          {entry.text}
        </Bubble>
      );
    case "answer":
      return (
        <div className="ml-auto max-w-[88%] rounded-lg rounded-br-sm border border-hl-gold/40 bg-hl-purple/60 px-3.5 py-2.5 text-sm text-hl-text [animation:message-in_0.3s_ease-out_both] sm:max-w-[80%]">
          <span className="sr-only">You answered: </span>
          {entry.text}
        </div>
      );
    case "feedback": {
      const { question, correct } = entry;
      return (
        <Bubble testId="examiner-feedback">
          <p className={`font-semibold ${correct ? "text-emerald-300" : "text-red-300"}`} data-correct={correct}>
            {correct ? "Correct. Well reasoned." : `Not quite. The answer is: ${question.options[question.answer]}`}
          </p>
          <p className="mt-1.5">
            <span className="font-semibold text-hl-gold-glow">Why: </span>
            {question.explanation}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-2 text-xs text-hl-text-muted">
            <button
              type="button"
              onClick={() => onGoToPage(question.page)}
              aria-label={`Go to page ${question.page}`}
              className="rounded-full border border-hl-gold/60 bg-hl-black/50 px-2.5 py-0.5 font-medium text-hl-gold-glow transition-colors hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
            >
              Page {question.page}
            </button>
            <q className="italic">{question.quote}</q>
          </div>
        </Bubble>
      );
    }
    case "summary":
      return (
        <Bubble testId="examiner-summary">
          <p className="font-serif text-lg text-hl-gold-glow">
            You answered {entry.score} of {entry.total} correctly.
          </p>
          <p className="mt-1 text-hl-text-muted">
            {entry.score === entry.total
              ? "Not a single slip. I am impressed."
              : entry.score >= entry.total / 2
                ? "A solid showing. Review the pages I pointed to and return stronger."
                : "The pages still hold their secrets from you. Read the cited pages, then face me again."}
          </p>
        </Bubble>
      );
  }
}

/** The Examiner: one practice question at a time, with hints and explanations. */
export default function ExaminerPanel({ doc, bookTitle, onGoToPage, onClose, onBack }: ExaminerPanelProps) {
  const examiner = useExaminer(doc, bookTitle);
  const { status, entries, current, answered, hints, eliminated } = examiner;
  const [custom, setCustom] = useState<QuizSettings>({ count: 5, difficulty: "medium", questionType: "mixed" });
  const logRef = useRef<HTMLDivElement>(null);
  const working = status.name === "generating";
  const playing = status.name === "active" || status.name === "finished";

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [entries.length, status.name]);

  return (
    <section
      aria-label={info.name}
      className="flex flex-col gap-4 rounded-lg border border-hl-gold/40 bg-hl-purple-dark/90 p-4 shadow-[0_0_30px_rgba(155,114,200,0.2)] sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar size={46} thinking={working} />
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
          <button type="button" onClick={onClose} className={quietButton}>
            Close
          </button>
        </div>
      </div>

      {playing && (
        <p className="text-sm text-hl-text" data-testid="examiner-score">
          Score: <span className="text-hl-gold-glow">{examiner.score}</span> of {examiner.total}
          <span className="text-hl-text-muted"> &middot; question {examiner.index + 1} of {examiner.total}</span>
        </p>
      )}

      <div
        ref={logRef}
        role="log"
        aria-label="Conversation with the Examiner"
        aria-live="polite"
        className="flex max-h-[30rem] min-h-24 flex-col gap-3 overflow-y-auto rounded border border-hl-purple/50 bg-hl-black/30 p-3"
      >
        {!playing && (
          <Bubble>
            So, you wish to be tested. I set my questions only from the pages of this document, and I explain every answer. Choose a
            round below, or set your own terms.
          </Bubble>
        )}
        {entries.map((entry) => (
          <Entry key={entry.id} entry={entry} onGoToPage={onGoToPage} />
        ))}
        {working && (
          <div className="flex items-center gap-2.5" role="status" aria-live="polite" data-testid="character-thinking">
            <Avatar size={34} thinking />
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-hl-purple bg-hl-black/60 px-3.5 py-2.5 text-sm text-hl-text-muted">
              <span data-testid="examiner-progress">
                {status.progress?.phase === "writing" ? "The Examiner is writing your questions..." : "The Examiner is reading the pages..."}
              </span>
              <TypingDots dotClass={info.dot} />
              <button type="button" onClick={examiner.cancel} className={quietButton}>
                Stop
              </button>
            </div>
          </div>
        )}
      </div>

      {status.name === "error" && (
        <div
          role="alert"
          className={`flex flex-wrap items-center justify-between gap-3 rounded border px-4 py-3 text-sm ${
            status.unavailable ? "border-hl-gold/40 bg-hl-black/50 text-hl-text" : "border-red-400/50 bg-red-950/40 text-red-200"
          }`}
        >
          <span>{status.message}</span>
          {!status.unavailable && examiner.settings && (
            <button
              type="button"
              onClick={() => void examiner.start(examiner.settings!)}
              className="rounded border border-red-300/60 px-3 py-1 transition-colors hover:bg-red-900/50 focus-visible:outline-2 focus-visible:outline-red-200"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {status.name === "active" && current && (
        <div className="flex flex-col gap-3" data-testid="examiner-answers">
          <div role="radiogroup" aria-label="Your answer" className={`grid gap-2 ${current.kind === "tf" ? "grid-cols-2" : "sm:grid-cols-2"}`}>
            {current.options.map((option, i) => {
              const faded = eliminated.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={false}
                  disabled={answered || faded}
                  onClick={() => examiner.answer(i)}
                  className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-all focus-visible:outline-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed ${
                    faded
                      ? "border-hl-purple/40 text-hl-text-muted/50 line-through opacity-50"
                      : "border-hl-purple bg-hl-black/50 text-hl-text hover:border-hl-gold/60 hover:bg-hl-purple/30 disabled:opacity-60 disabled:hover:bg-hl-black/50"
                  }`}
                >
                  {current.kind === "mc" && <span className="font-semibold text-hl-gold">{LETTERS[i]}.</span>}
                  <span className={current.kind === "tf" ? "w-full text-center font-medium" : ""}>{option}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={examiner.hint} disabled={answered || hints >= MAX_HINTS} className={quietButton}>
              {hints >= MAX_HINTS ? "No more hints" : `Hint (${MAX_HINTS - hints} left)`}
            </button>
            {answered && (
              <button type="button" onClick={examiner.next} className={goldButton}>
                Next question
              </button>
            )}
          </div>
        </div>
      )}

      {status.name === "finished" && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => examiner.settings && void examiner.start(examiner.settings)} className={goldButton}>
            Another round
          </button>
          <button type="button" onClick={examiner.reset} className={quietButton}>
            Change the terms
          </button>
        </div>
      )}

      {!playing && !working && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2" role="group" aria-label="Suggested practice rounds">
            <p className="text-xs uppercase tracking-wider text-hl-text-muted">Try a round</p>
            <div className="flex flex-wrap gap-2">
              {EXAMINER_ROUNDS.map((round) => (
                <button
                  key={round.label}
                  type="button"
                  onClick={() => void examiner.start(round.settings)}
                  className="rounded-full border border-red-300/40 bg-hl-black/50 px-3 py-1.5 text-left text-sm text-hl-text transition-colors hover:border-hl-gold hover:bg-hl-purple focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
                >
                  {round.label}
                </button>
              ))}
            </div>
          </div>
          <details className="rounded border border-hl-purple/60 px-3 py-2">
            <summary className="cursor-pointer text-sm text-hl-text-muted hover:text-hl-text">Set your own terms</summary>
            <div className="mt-3 flex flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <OptionGroup label="Questions" options={COUNTS} value={custom.count as 5 | 10} format={String} onChange={(count) => setCustom((c) => ({ ...c, count }))} />
                <OptionGroup label="Difficulty" options={DIFFICULTIES} value={custom.difficulty} format={(d) => DIFFICULTY_LABEL[d]} onChange={(difficulty) => setCustom((c) => ({ ...c, difficulty }))} />
                <OptionGroup label="Question type" options={QUESTION_TYPES} value={custom.questionType} format={(t) => QUESTION_TYPE_LABEL[t]} onChange={(questionType) => setCustom((c) => ({ ...c, questionType }))} />
              </div>
              <button type="button" onClick={() => void examiner.start(custom)} className={`${goldButton} self-start`}>
                Begin practice
              </button>
            </div>
          </details>
        </div>
      )}
    </section>
  );
}
