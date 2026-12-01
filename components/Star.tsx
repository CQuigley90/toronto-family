/** The family mark: an eight-pointed star of the kind set in Damascene tile and Italian church floors alike. */
export function Star({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" className="star-ring" />
      <rect x="25" y="25" width="50" height="50" className="star-sq" />
      <rect x="25" y="25" width="50" height="50" className="star-sq" transform="rotate(45 50 50)" />
      <circle cx="50" cy="50" r="9" className="star-dot" />
    </svg>
  );
}
