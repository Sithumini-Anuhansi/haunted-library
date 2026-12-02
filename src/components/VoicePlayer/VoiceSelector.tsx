import { useId } from "react";

interface VoiceSelectorProps {
  voices: SpeechSynthesisVoice[];
  selected: SpeechSynthesisVoice | null;
  /** True once the browser has had time to report its voices. */
  settled: boolean;
  onSelect: (voiceURI: string) => void;
}

export default function VoiceSelector({ voices, selected, settled, onSelect }: VoiceSelectorProps) {
  const id = useId();
  const empty = voices.length === 0;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs uppercase tracking-wider text-hl-text-muted">
        Voice
      </label>
      <select
        id={id}
        value={selected?.voiceURI ?? ""}
        disabled={empty}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full min-w-0 rounded border border-hl-purple bg-hl-black/70 px-2.5 py-2 text-sm text-hl-text focus:border-hl-gold focus:outline-none focus:ring-2 focus:ring-hl-gold/40 disabled:opacity-60"
      >
        {empty ? (
          <option value="">{settled ? "Browser default voice" : "Loading voices..."}</option>
        ) : (
          voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang})
            </option>
          ))
        )}
      </select>
      {empty && settled && (
        <p className="text-xs text-hl-text-muted">
          This browser did not list any voices, so it will use its default voice.
        </p>
      )}
    </div>
  );
}
