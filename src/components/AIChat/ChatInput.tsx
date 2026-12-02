"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_QUESTION_CHARS } from "@/lib/ai-limits";

interface ChatInputProps {
  disabled: boolean;
  placeholder: string;
  onSend: (question: string) => void;
}

export default function ChatInput({ disabled, placeholder, onSend }: ChatInputProps) {
  const [value, setValue] = useState("");

  function submit() {
    const question = value.trim();
    if (!question || disabled) return;
    onSend(question);
    setValue("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends; Shift+Enter adds a new line.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        submit();
      }}
      className="flex items-end gap-2"
    >
      <label htmlFor="librarian-question" className="sr-only">
        Ask the Librarian a question about this document
      </label>
      <textarea
        id="librarian-question"
        rows={2}
        value={value}
        maxLength={MAX_QUESTION_CHARS}
        disabled={disabled}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className="min-h-12 flex-1 resize-none rounded border border-hl-purple bg-hl-black/70 px-3 py-2 text-sm text-hl-text placeholder:text-hl-text-muted focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40 disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || value.trim() === ""}
        className="h-12 rounded border border-hl-gold bg-hl-purple px-4 text-sm font-medium text-hl-gold-glow shadow-[0_0_12px_rgba(198,161,91,0.3)] transition-colors hover:bg-hl-purple/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
      >
        Ask
      </button>
    </form>
  );
}
