import type { CharacterInfo } from "./characters";

interface CharacterCardProps {
  character: CharacterInfo;
  onSelect: () => void;
  disabled?: boolean;
}

const BOB_DELAY: Record<CharacterInfo["id"], string> = { librarian: "0s", witch: "1.2s", examiner: "2.4s" };

/** A character's portrait, name, description and the button that summons them. */
export default function CharacterCard({ character, onSelect, disabled }: CharacterCardProps) {
  const { Avatar } = character;
  return (
    <div
      role="group"
      aria-label={character.name}
      data-testid="character-card"
      className={`group relative flex flex-col items-center gap-3 overflow-hidden rounded-xl border bg-gradient-to-b ${character.tint} to-hl-black p-5 text-center shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-1.5 ${character.accent}`}
    >
      {/* The character's colour runs along the top edge. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5"
        style={{ background: `linear-gradient(90deg, transparent, ${character.aura}, transparent)` }}
      />
      <div className="relative" style={{ animation: `idle-bob 5s ease-in-out ${BOB_DELAY[character.id]} infinite` }}>
        <span
          aria-hidden="true"
          className="absolute -inset-3 rounded-full blur-md"
          style={{ background: `radial-gradient(circle, ${character.aura}, transparent 70%)`, animation: "aura 4s ease-in-out infinite" }}
        />
        <div className="relative transition-transform duration-300 group-hover:scale-105">
          <Avatar size={88} />
        </div>
      </div>
      <div>
        <h3 className="font-serif text-xl font-bold text-hl-gold">{character.name}</h3>
        <p className="font-serif text-sm italic text-hl-text-muted">{character.epithet}</p>
      </div>
      <span className="rounded-full border border-hl-gold/40 bg-hl-black/40 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-hl-gold-glow">
        {character.power}
      </span>
      <p className="flex-1 text-sm leading-relaxed text-hl-text-muted">{character.description}</p>
      <button
        type="button"
        onClick={onSelect}
        disabled={disabled}
        className="w-full rounded-full border border-hl-gold bg-gradient-to-b from-hl-purple to-hl-purple-dark px-4 py-2.5 text-sm font-semibold text-hl-gold-glow shadow-[0_0_14px_rgba(198,161,91,0.25)] hover:shadow-[0_0_24px_rgba(227,199,138,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl-gold-glow disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none pointer-coarse:py-3"
      >
        {character.action}
      </button>
    </div>
  );
}
