// A whisper of paper grain laid over the whole site. Fixed, non-interactive,
// barely there — it makes the cream feel like a real page rather than a screen.
export function GrainOverlay() {
  return (
    <div
      aria-hidden
      className="grain pointer-events-none fixed inset-0 z-[1] opacity-[0.035] mix-blend-multiply"
    />
  );
}
