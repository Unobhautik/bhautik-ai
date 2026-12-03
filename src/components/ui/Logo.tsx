/**
 * The mark: a lowercase "b" whose bowl is the site's dial, with the signal dot as its pointer.
 * Drawn in currentColor so it works on any background; `dot` sets the pointer colour.
 */
export default function Logo({
  className = "",
  dot = "var(--signal)",
  title,
}: {
  className?: string;
  dot?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="8 4 17 23.5"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d="M10 6 V25.5" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <circle cx="16.5" cy="19" r="6.5" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <circle cx="18.2" cy="17.3" r="2.1" fill={dot} />
    </svg>
  );
}
