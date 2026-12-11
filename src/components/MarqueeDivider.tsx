export function MarqueeDivider() {
  const phrase =
    "scroll down · ho chi minh city · c/c++ · fpga & ic design · ielts 7.5 · cars & edits · ";

  return (
    <div
      aria-hidden="true"
      className="marquee-wrapper relative z-20 overflow-hidden border-y border-[#E06C8E]/20 bg-[#FDEFF3]/65 py-3"
    >
      <div className="animate-marquee font-mono-label text-xs tracking-[0.2em] text-[#B83E64] uppercase">
        <span className="whitespace-nowrap pr-4">{phrase.repeat(3)}</span>
        <span className="whitespace-nowrap pr-4">{phrase.repeat(3)}</span>
      </div>
    </div>
  );
}
