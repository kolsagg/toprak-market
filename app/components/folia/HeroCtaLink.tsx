import {useState, type ReactNode} from 'react';
import {Link} from 'react-router';

/**
 * Link with an always-visible underline that disappears and reappears
 * left→right when the cursor enters, and right→left when it leaves.
 */
export function HeroCtaLink({
  to,
  children,
  className = '',
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  const [anim, setAnim] = useState<'idle' | 'enter' | 'leave'>('idle');

  return (
    <Link
      to={to}
      prefetch="intent"
      onMouseEnter={() => setAnim('enter')}
      onMouseLeave={() => setAnim('leave')}
      className={`folia-hcta relative ${className}`}
    >
      <span className="hcta-text inline-flex items-center gap-3">
        {children}
      </span>
      <span
        aria-hidden
        className={`hcta-line ${
          anim === 'enter' ? 'hcta-enter' : anim === 'leave' ? 'hcta-leave' : ''
        }`}
        onAnimationEnd={() => setAnim('idle')}
      />
    </Link>
  );
}
