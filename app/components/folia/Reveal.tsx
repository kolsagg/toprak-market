import {useEffect, useRef, useState, startTransition} from 'react';

/**
 * Reveals its children with a fade-up entrance the first time they scroll into
 * view. Keeps the markup in the document (opacity only) so it stays accessible
 * and crawlable before the animation runs.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startTransition(() => setShown(true));
          observer.disconnect();
        }
      },
      {threshold: 0.12, rootMargin: '0px 0px -8% 0px'},
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${className} ${
        shown
          ? 'animate-[folia-fade-up_0.7s_ease-out_both]'
          : 'opacity-0'
      }`}
      style={shown && delay ? {animationDelay: `${delay}ms`} : undefined}
    >
      {children}
    </div>
  );
}
