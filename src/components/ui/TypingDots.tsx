/** Three bouncing dots: someone is writing. */
export default function TypingDots({ dotClass = "bg-hl-gold-glow" }: { dotClass?: string }) {
  return (
    <span aria-hidden="true" className="inline-flex items-end gap-1" data-testid="typing-dots">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${dotClass} [animation:typing-dot_1.2s_ease-in-out_infinite]`}
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}
