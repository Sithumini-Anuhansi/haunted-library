/** A scroll that unrolls while ink writes itself across it, with drifting gold sparks. */
export default function ScrollLoader() {
  return (
    <div aria-hidden="true" className="relative mx-auto flex h-28 w-48 items-center justify-center" data-testid="scroll-loader">
      {[18, 70, 118, 160].map((left, i) => (
        <span
          key={left}
          className="absolute bottom-6 h-1.5 w-1.5 rounded-full bg-hl-gold-glow opacity-0"
          style={{ left, animation: `sparkle 2.2s ease-in-out ${i * 0.45}s infinite` }}
        />
      ))}
      <div
        className="relative w-40 origin-center rounded-sm bg-hl-parchment px-4 py-5 shadow-[0_0_24px_rgba(201,168,76,0.45)]"
        style={{ animation: "scroll-unfurl 2.4s ease-in-out infinite" }}
      >
        <span className="absolute -top-2 left-[-6px] right-[-6px] h-3 rounded-full bg-gradient-to-b from-[#e0c06a] to-[#8a6d2a]" />
        <span className="absolute -bottom-2 left-[-6px] right-[-6px] h-3 rounded-full bg-gradient-to-b from-[#e0c06a] to-[#8a6d2a]" />
        {[100, 85, 95, 60].map((width, i) => (
          <span
            key={i}
            className="my-2 block h-1 origin-left rounded-full bg-[#5a4210]/70"
            style={{ width: `${width}%`, animation: `ink-write 2.4s ease-out ${i * 0.3}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}
