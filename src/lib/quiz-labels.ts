import type { Difficulty, QuestionType } from "@/types/quiz";

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  mc: "Multiple Choice",
  tf: "True/False",
  mixed: "Mixed",
};

export function verdict(percentage: number): string {
  if (percentage === 100) return "Flawless. The library bows to you.";
  if (percentage >= 80) return "Masterful. The spirits are impressed.";
  if (percentage >= 60) return "A worthy effort. A little more study and the trial is yours.";
  if (percentage >= 40) return "The pages still hold secrets from you. Review and try again.";
  return "The shadows won this round. Revisit the pages and return.";
}
