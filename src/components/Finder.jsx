// ⌘K search over chapters and lessons (titles, summaries and step titles).
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { CHAPTERS } from '../content/meta.js';
import { lessonHref, go } from '../lib/router.js';

function highlight(text, q) {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export default function Finder({ onClose, progress }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => inputRef.current?.focus(), []);

  const groups = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const match = (hay) => words.every((w) => hay.includes(w));
    return CHAPTERS.map((ch) => {
      const rows = [];
      if (!ch.lessons.length) {
        if (!words.length || match(`${ch.title} ${ch.summary}`.toLowerCase()))
          rows.push({ key: ch.id, soon: true, title: ch.title, sub: ch.summary, icon: ch.icon });
      }
      for (const l of ch.lessons) {
        const hay = `${l.title} ${l.summary} ${ch.title} ${l.steps.map((s) => s.title).join(' ')}`.toLowerCase();
        if (!words.length || match(hay)) {
          const stepHit = words.length ? l.steps.findIndex((s) => words.every((w) => s.title.toLowerCase().includes(w))) : -1;
          rows.push({
            key: l.id,
            href: lessonHref(l.id, stepHit >= 0 ? stepHit + 1 : 1),
            title: l.title,
            sub: stepHit >= 0 ? `Step ${stepHit + 1}: ${l.steps[stepHit].title}` : l.summary,
            icon: 'lesson',
            meta: progress[l.id]?.done ? 'done' : `${l.minutes} min`,
          });
        }
      }
      return { ch, rows };
    }).filter((g) => g.rows.length);
  }, [q, progress]);

  const flat = groups.flatMap((g) => g.rows).filter((r) => !r.soon);
  const selKey = flat[Math.min(sel, flat.length - 1)]?.key;

  useEffect(() => setSel(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('.is-selected')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const open = (row) => {
    if (!row || row.soon) return;
    onClose();
    go(row.href);
  };

  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(flat.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); open(flat[sel]); }
  };

  const qq = q.trim();
  return (
    <div className="finder" onMouseDown={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label="Search lessons">
      <div className="finder__panel" onKeyDown={onKey}>
        <label className="finder__field">
          <Icon name="search" size={19} />
          <input ref={inputRef} type="search" placeholder="Search lessons, topics, steps…" value={q} onChange={(e) => setQ(e.target.value)} aria-controls="finder-list" />
          <kbd>Esc</kbd>
          <button type="button" className="finder__close" onClick={onClose} aria-label="Close search">
            <Icon name="close" size={18} />
          </button>
        </label>
        <ul className="finder__list" id="finder-list" ref={listRef} role="listbox">
          {groups.length === 0 && (
            <li className="finder__empty">
              <b>No lessons match “{qq}”</b>
              <span>Try a broader word, like “loop” or “bytecode”.</span>
            </li>
          )}
          {groups.map(({ ch, rows }) => (
            <li key={ch.id}>
              <div className="finder__section">
                <span>
                  {String(ch.number).padStart(2, '0')} · {ch.title}
                </span>
                <span>{ch.lessons.length ? `${ch.lessons.length} lesson${ch.lessons.length > 1 ? 's' : ''}` : 'coming soon'}</span>
              </div>
              {rows.map((r) => (
                <div
                  key={r.key}
                  className={`finder__row${r.key === selKey && !r.soon ? ' is-selected' : ''}${r.soon ? ' is-soon' : ''}`}
                  role="option"
                  aria-selected={r.key === selKey}
                  onMouseEnter={() => !r.soon && setSel(flat.indexOf(r))}
                  onClick={() => open(r)}
                  style={{ cursor: r.soon ? 'default' : 'pointer' }}
                >
                  <span className="finder__tile">
                    <Icon name={r.icon} size={17} />
                  </span>
                  <span className="finder__text">
                    <span className="finder__title">
                      <b>{highlight(r.title, qq.split(/\s+/)[0])}</b>
                      {r.soon && <small>coming soon</small>}
                    </span>
                    <span className="finder__sub">{highlight(r.sub || '', qq.split(/\s+/)[0])}</span>
                  </span>
                  {r.meta && <span className="finder__meta">{r.meta === 'done' ? <Icon name="check" size={14} stroke={2.4} /> : r.meta}</span>}
                </div>
              ))}
            </li>
          ))}
        </ul>
        <div className="finder__foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>↵</kbd> to open
          </span>
          <span>
            <kbd>Esc</kbd> to close
          </span>
          <span className="finder__count">{flat.length} {flat.length === 1 ? "result" : "results"}</span>
        </div>
      </div>
    </div>
  );
}
