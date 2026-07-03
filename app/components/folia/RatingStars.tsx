/**
 * Gold star strip used wherever a review average shows (PDP rating row +
 * reviews section). Rounds to the nearest whole star — keep every call site
 * on this same rounding so numbers never disagree with the stars.
 */
export function RatingStars({
  rating,
  className = '',
}: {
  rating: number;
  className?: string;
}) {
  const filled = Math.min(5, Math.max(0, Math.round(rating)));
  return (
    <span
      aria-hidden="true"
      className={`tracking-[3px] text-folia-gold ${className}`}
    >
      {'★'.repeat(filled)}
      <span className="text-neutral-300">{'☆'.repeat(5 - filled)}</span>
    </span>
  );
}
