import type { ComponentType } from "react";
import LibrarianAvatar from "@/components/AIChat/LibrarianAvatar";
import type { QuizSettings } from "@/types/quiz";
import ExaminerAvatar from "./ExaminerAvatar";
import ScholarWitchAvatar from "./ScholarWitchAvatar";

export const CHARACTER_IDS = ["librarian", "witch", "examiner"] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];

export function isCharacterId(value: string | null): value is CharacterId {
  return value !== null && (CHARACTER_IDS as readonly string[]).includes(value);
}

export interface CharacterInfo {
  id: CharacterId;
  name: string;
  epithet: string;
  description: string;
  /** What the character uses behind the scenes, shown on the card. */
  power: string;
  action: string;
  Avatar: ComponentType<{ size?: number; thinking?: boolean }>;
  /** Tailwind classes for the character's accent border and glow. */
  accent: string;
  /** The character's own colour, for the aura behind the portrait. */
  aura: string;
  /** Card background tint. */
  tint: string;
  /** Typing indicator dot colour. */
  dot: string;
}

export const CHARACTERS: Record<CharacterId, CharacterInfo> = {
  librarian: {
    id: "librarian",
    name: "The Librarian",
    epithet: "Keeper of forbidden knowledge",
    description: "Ask anything about this book. She searches its pages and answers with page references, and says so when the answer is not written there.",
    power: "Answers questions",
    action: "Speak with The Librarian",
    Avatar: LibrarianAvatar,
    accent: "border-hl-gold/60 hover:shadow-[0_0_28px_rgba(198,161,91,0.45)]",
    aura: "rgba(227,199,138,0.45)",
    tint: "from-[#2c1844]",
    dot: "bg-hl-gold-glow",
  },
  witch: {
    id: "witch",
    name: "The Scholar Witch",
    epithet: "Brewer of clear explanations",
    description: "Name a difficult topic and she explains it in simple words, with an example and the key terms. Ask her to make it shorter or go deeper.",
    power: "Explains topics",
    action: "Consult The Scholar Witch",
    Avatar: ScholarWitchAvatar,
    accent: "border-teal-300/50 hover:shadow-[0_0_28px_rgba(94,234,212,0.35)]",
    aura: "rgba(94,234,212,0.4)",
    tint: "from-[#132a33]",
    dot: "bg-teal-300",
  },
  examiner: {
    id: "examiner",
    name: "The Examiner",
    epithet: "Warden of the trials",
    description: "He sets practice questions from this book one at a time, offers hints when you are stuck, and explains every answer.",
    power: "Practice questions",
    action: "Face The Examiner",
    Avatar: ExaminerAvatar,
    accent: "border-red-300/50 hover:shadow-[0_0_28px_rgba(248,113,113,0.35)]",
    aura: "rgba(248,113,113,0.4)",
    tint: "from-[#33121f]",
    dot: "bg-red-300",
  },
};

export const WITCH_SUGGESTIONS = [
  "Explain the hardest idea in this document.",
  "What do the key terms here mean?",
  "Explain the main idea with an example.",
  "Walk me through this step by step.",
];

/** The Examiner's suggested prompts are ready-made practice rounds. */
export const EXAMINER_ROUNDS: { label: string; settings: QuizSettings }[] = [
  { label: "Quick practice: 5 easy questions", settings: { count: 5, difficulty: "easy", questionType: "mixed" } },
  { label: "Test me properly: 5 hard questions", settings: { count: 5, difficulty: "hard", questionType: "mc" } },
  { label: "True or false drill", settings: { count: 10, difficulty: "medium", questionType: "tf" } },
  { label: "Mixed challenge: 10 questions", settings: { count: 10, difficulty: "medium", questionType: "mixed" } },
];
