import { DIFFICULTY_LABEL, QUESTION_TYPE_LABEL } from "@/lib/quiz-labels";
import { DIFFICULTIES, QUESTION_COUNTS, QUESTION_TYPES, type QuizSettings } from "@/types/quiz";
import OptionGroup from "./OptionGroup";

interface QuizSetupProps {
  settings: QuizSettings;
  onChange: (settings: QuizSettings) => void;
  onBegin: () => void;
}

export default function QuizSetup({ settings, onChange, onBegin }: QuizSetupProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <OptionGroup
          label="Questions"
          options={QUESTION_COUNTS}
          value={settings.count}
          format={String}
          onChange={(count) => onChange({ ...settings, count })}
        />
        <OptionGroup
          label="Difficulty"
          options={DIFFICULTIES}
          value={settings.difficulty}
          format={(d) => DIFFICULTY_LABEL[d]}
          onChange={(difficulty) => onChange({ ...settings, difficulty })}
        />
        <OptionGroup
          label="Question type"
          options={QUESTION_TYPES}
          value={settings.questionType}
          format={(t) => QUESTION_TYPE_LABEL[t]}
          onChange={(questionType) => onChange({ ...settings, questionType })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBegin}
          className="rounded-md border border-hl-gold bg-hl-purple px-5 py-2.5 font-medium tracking-wide text-hl-gold-glow shadow-[0_0_14px_rgba(198,161,91,0.4)] transition-colors hover:bg-hl-purple/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow"
        >
          Begin the trial
        </button>
        <p className="text-xs text-hl-text-muted">Questions are written from this document&apos;s own text, each with its source page.</p>
      </div>
    </div>
  );
}
