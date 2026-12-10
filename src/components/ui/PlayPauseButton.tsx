/**
 * The pause control every moving thing on the site carries (WCAG 2.2.2). The
 * label names what it controls, e.g. "Pause video", and the icon shows the
 * action a press takes, as media players do.
 */
export function PlayPauseButton({
  playing,
  onToggle,
  what,
  className,
}: {
  playing: boolean;
  onToggle: () => void;
  what: "video" | "slideshow";
  className: string;
}) {
  const label = `${playing ? "Pause" : "Play"} ${what}`;
  return (
    <button type="button" onClick={onToggle} aria-label={label} title={label} className={className}>
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
      </svg>
    </button>
  );
}
