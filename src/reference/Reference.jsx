import { useState } from 'react';
import { GLOSSARY } from './glossary.js';
import { lessonHref } from '../lib/router.js';
import { LESSONS } from '../content/index.js';

const TITLE = new Map(LESSONS.map((l) => [l.id, l.title]));
const SORTED = GLOSSARY.slice().sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
import SiteFooter from '../components/SiteFooter.jsx';

export default function Reference() {
  const [q, setQ] = useState('');
  const items = SORTED.filter((g) => `${g.term} ${g.code || ''} ${g.text}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="page">
      <h1>Reference</h1>
      <p>Short definitions of the terms used across the course. Each links back to the lesson that explains it.</p>
      <input className="ref-filter" placeholder="Filter terms…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="ref-list">
        {items.map((g) => (
          <article key={g.term} className="ref-item">
            <h3>
              {g.term} {g.code && <code>{g.code}</code>}
            </h3>
            <p>
              {g.text} {g.lesson && TITLE.has(g.lesson) && (
                <a href={lessonHref(g.lesson, g.step || 1)} style={{ color: 'var(--accent-strong)' }}>
                  {TITLE.get(g.lesson)} →
                </a>
              )}
            </p>
          </article>
        ))}
      </div>
      <SiteFooter />
    </main>
  );
}
