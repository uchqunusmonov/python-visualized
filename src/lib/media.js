// Layout breakpoints shared by JS and CSS (keep in sync with src/styles/responsive.css).
import { useEffect, useState } from 'react';

/** Below this width the course sidebar is an off-canvas drawer. */
export const DRAWER = '(max-width: 1279.98px)';
/** Below this width the lesson stacks (stage, step card, bar) and the page scrolls as a document. */
export const STACKED = '(max-width: 1023.98px)';

export const matches = (q) => typeof matchMedia !== 'undefined' && matchMedia(q).matches;

export function useMedia(q) {
  const [on, setOn] = useState(() => matches(q));
  useEffect(() => {
    const m = matchMedia(q);
    const f = () => setOn(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [q]);
  return on;
}

export const prefersReducedMotion = () => matches('(prefers-reduced-motion: reduce)');
