// Hash routing: #/  ·  #/<lesson-id>/<step (1-based)>  ·  #/playground  ·  #/reference
import { useEffect, useState } from 'react';

export const PAGES = ['playground', 'reference'];

export function parseHash(hash = location.hash) {
  const parts = hash.replace(/^#\/?/, '').replace(/\?.*$/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (!parts.length) return { page: 'home' };
  if (PAGES.includes(parts[0])) return { page: parts[0] };
  const step = Math.max(1, parseInt(parts[1], 10) || 1);
  return { page: 'lesson', lessonId: parts[0], step };
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash());
  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const lessonHref = (id, step = 1) => `#/${id}/${step}`;

export function go(href, { replace = false } = {}) {
  if (replace) history.replaceState(null, '', href);
  else history.pushState(null, '', href);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
