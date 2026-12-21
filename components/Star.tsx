/** The family mark: a trinity knot, the three-cornered Celtic knot, for the Irish families Mike and Esther come from. */
export function Star({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" className="star-ring" />
      <path d="M50.0 16.0A33 33 0 0 1 50.0 69.0A33 33 0 0 1 50.0 16.0Z" className="star-sq" />
      <path d="M81.2 70.0A33 33 0 0 1 35.3 43.5A33 33 0 0 1 81.2 70.0Z" className="star-sq" />
      <path d="M18.8 70.0A33 33 0 0 1 64.7 43.5A33 33 0 0 1 18.8 70.0Z" className="star-sq" />
      <circle cx="50" cy="52" r="5" className="star-dot" />
    </svg>
  );
}
