/**
 * One backdrop for every section after the hero. It is fixed to the screen,
 * so the sections scroll over the same soft neon glow with no seams between
 * them. The hero has its own opaque background and covers it.
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute top-[30%] -left-40 h-[34rem] w-[44rem] rounded-full bg-primary/12 blur-[150px]" />
      <div className="absolute -right-32 -bottom-24 h-[30rem] w-[40rem] rounded-full bg-neon-orange/9 blur-[150px]" />
      <div className="absolute top-[12%] right-[8%] h-72 w-[28rem] rounded-full bg-neon-red/7 blur-[140px]" />
    </div>
  );
}
