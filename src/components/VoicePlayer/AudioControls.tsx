import IconButton, { iconProps } from "@/components/ui/IconButton";
import type { ReaderStatus } from "@/lib/speech-engine";

interface AudioControlsProps {
  status: ReaderStatus;
  disabled: boolean;
  canPrevious: boolean;
  canNext: boolean;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export default function AudioControls({
  status,
  disabled,
  canPrevious,
  canNext,
  onPlay,
  onPause,
  onResume,
  onStop,
  onPrevious,
  onNext,
}: AudioControlsProps) {
  const speaking = status === "speaking";
  const paused = status === "paused";
  const loading = status === "loading";
  const reading = speaking || paused || loading;

  const main = speaking
    ? { label: "Pause reading", onClick: onPause }
    : paused
      ? { label: "Resume reading", onClick: onResume }
      : { label: "Read this page aloud", onClick: onPlay };

  return (
    <div className="flex items-center justify-center gap-2" role="group" aria-label="Audio controls">
      <IconButton label="Previous page" onClick={onPrevious} disabled={disabled || !canPrevious}>
        <svg {...iconProps}>
          <path d="M19 5v14L8 12zM5 5v14" />
        </svg>
      </IconButton>

      <button
        type="button"
        aria-label={main.label}
        title={main.label}
        onClick={main.onClick}
        disabled={disabled || loading}
        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-hl-gold bg-hl-purple text-hl-gold-glow shadow-[0_0_18px_rgba(201,168,76,0.5)] transition-all hover:scale-105 hover:shadow-[0_0_26px_rgba(240,192,96,0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
      >
        <svg {...iconProps} width={22} height={22} fill="currentColor" stroke="none">
          {speaking ? (
            <path d="M7 4h4v16H7zM13 4h4v16h-4z" />
          ) : (
            <path d="M8 4.5v15a.5.5 0 0 0 .77.42l12-7.5a.5.5 0 0 0 0-.84l-12-7.5A.5.5 0 0 0 8 4.5z" />
          )}
        </svg>
      </button>

      <IconButton label="Stop reading" onClick={onStop} disabled={disabled || !reading}>
        <svg {...iconProps} fill="currentColor" stroke="none">
          <rect x="6" y="6" width="12" height="12" rx="1.5" />
        </svg>
      </IconButton>

      <IconButton label="Next page" onClick={onNext} disabled={disabled || !canNext}>
        <svg {...iconProps}>
          <path d="M5 5v14l11-7zM19 5v14" />
        </svg>
      </IconButton>
    </div>
  );
}
