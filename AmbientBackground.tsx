export default function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-obsidian">
      <div className="absolute -left-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-cyan-glow/25 blur-[120px] motion-safe:animate-drift" />
      <div className="absolute -bottom-40 -right-24 h-[34rem] w-[34rem] rounded-full bg-violet-glow/25 blur-[130px] motion-safe:animate-drift [animation-delay:-9s]" />
      <div className="absolute inset-0 [background-image:radial-gradient(#ffffff18_1px,transparent_1px)] [background-size:24px_24px]" />
    </div>
  );
}
