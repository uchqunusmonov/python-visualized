import { useEffect, useRef, useState } from 'react';
import Icon, { Logo } from './Icon.jsx';
import { CHAPTERS, LESSONS } from '../content/meta.js';
import { lessonHref } from '../lib/router.js';

const pad = (n) => String(n).padStart(2, '0');

const SECTIONS = [
  { id: 'tutorials', label: 'Tutorials', icon: 'book', href: '#/', pages: ['home', 'lesson'] },
  { id: 'playground', label: 'Playground', icon: 'play', href: '#/playground', pages: ['playground'] },
  { id: 'reference', label: 'Reference', icon: 'layers', href: '#/reference', pages: ['reference'] },
];

/**
 * The course contents. On wide screens a fixed column; below the drawer breakpoint an off-canvas
 * drawer (`drawer`), shown while `open`: Esc / the backdrop / the close button call `onClose`,
 * focus moves in on open and Tab stays inside.
 */
export default function Sidebar({ currentLessonId, progress, page, drawer = false, open: drawerOpen = false, onClose }) {
  const currentChapter = LESSONS.find((l) => l.id === currentLessonId)?.chapter.id;
  const [open, setOpen] = useState(() => new Set(currentChapter ? [currentChapter] : [CHAPTERS[0].id]));
  const tocRef = useRef(null);

  // entering another chapter expands it and collapses the others (manual toggles last until then)
  useEffect(() => {
    if (currentChapter) setOpen(new Set([currentChapter]));
  }, [currentChapter]);

  useEffect(() => {
    if (drawer) return; // the drawer scrolls the current lesson into view when it opens
    const el = tocRef.current?.querySelector('.toc-lesson.is-current');
    el?.scrollIntoView({ block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLessonId]);

  const asideRef = useRef(null);
  useEffect(() => {
    if (!drawerOpen) return;
    const el = asideRef.current;
    const cur = el?.querySelector('.toc-lesson.is-current a');
    (cur || el?.querySelector('.sidebar__close'))?.focus({ preventScroll: true });
    const toc = tocRef.current;
    if (cur && toc) {
      const r = cur.getBoundingClientRect();
      const t = toc.getBoundingClientRect();
      toc.scrollTop += r.top - t.top - (t.height - r.height) / 2;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      } else if (e.key === 'Tab' && el) {
        const f = [...el.querySelectorAll('a[href], button:not([disabled])')].filter((n) => n.offsetParent !== null);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!el.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen]);

  const toggle = (id) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const doneCount = LESSONS.filter((l) => progress[l.id]?.done).length;
  return (
    <>
      {drawer && <div className={`drawer-backdrop${drawerOpen ? ' is-open' : ''}`} onClick={onClose} aria-hidden="true" />}
      <aside
        ref={asideRef}
        id="course-contents"
        className={`sidebar${drawer ? ' is-drawer' : ''}${drawerOpen ? ' is-open' : ''}`}
        aria-label="Course contents"
        role={drawerOpen ? 'dialog' : undefined}
        aria-modal={drawerOpen ? 'true' : undefined}
        inert={drawer && !drawerOpen ? true : undefined}
        onClick={(e) => drawerOpen && e.target.closest?.('a[href]') && onClose?.()}
      >
        {drawer && (
          <div className="sidebar__top">
            <a className="sidebar__brand" href="#/">
              <Logo size={28} />
              <strong>Python Visualized</strong>
            </a>
            <button className="tool-btn sidebar__close" onClick={onClose} aria-label="Close course contents">
              <Icon name="close" size={18} />
            </button>
          </div>
        )}
        {drawer && (
          <nav className="sidebar__sections" aria-label="Sections">
            {SECTIONS.map((t) => {
              const on = t.pages.includes(page);
              return (
                <a key={t.id} href={t.href} className={`sidebar__section${on ? ' is-active' : ''}`} aria-current={on ? 'page' : undefined}>
                  <Icon name={t.icon} size={18} stroke={1.7} />
                  {t.label}
                </a>
              );
            })}
          </nav>
        )}
        <a className="tree-root" href="#/">
          <Icon name="book" size={19} className="tree-root__icon" />
          <span className="tree-root__title">Course</span>
          <span className="tree-root__meta">{LESSONS.length} {LESSONS.length === 1 ? 'lesson' : 'lessons'}</span>
        </a>
        <div className="toc" ref={tocRef}>
          {CHAPTERS.map((ch) => {
            const isOpen = open.has(ch.id);
            const done = ch.lessons.filter((l) => progress[l.id]?.done).length;
            const empty = ch.lessons.length === 0;
            return (
              <div key={ch.id} className={`toc-chapter${isOpen ? ' is-open' : ''}${ch.id === currentChapter ? ' is-active' : ''}${empty ? ' is-empty' : ''}`}>
                <button className="toc-chapter__head" onClick={() => toggle(ch.id)} aria-expanded={isOpen}>
                  <Icon name="chev-right" size={13} stroke={2} className="toc-chapter__chev" />
                  <Icon name={ch.icon} size={17} className="toc-chapter__icon" />
                  <span className="toc-chapter__title" title={`${pad(ch.number)}. ${ch.title}`}>
                    {pad(ch.number)}. {ch.title}
                  </span>
                  <span className="toc-chapter__count">{empty ? 'soon' : `${done}/${ch.lessons.length}`}</span>
                </button>
                <div className="toc-chapter__body">
                  <div className="toc-chapter__clip">
                    <ul className="toc-chapter__lessons">
                      {empty && <li className="toc-soon">Lessons coming soon</li>}
                      {ch.lessons.map((l) => {
                        const isDone = progress[l.id]?.done;
                        const cur = l.id === currentLessonId;
                        return (
                          <li key={l.id} className={`toc-lesson${isDone ? ' is-done' : ''}${cur ? ' is-current' : ''}`}>
                            <a href={lessonHref(l.id)} aria-current={cur ? 'page' : undefined}>
                              <span className="toc-mark">
                                <Icon name="check" size={9} stroke={3} />
                              </span>
                              <span className="toc-lesson__title">{l.title}</span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="course-progress">
          <strong>Progress</strong>
          <span className="meter">
            <span style={{ width: `${LESSONS.length ? (doneCount / LESSONS.length) * 100 : 0}%` }} />
          </span>
          <span className="course-progress__count">
            {doneCount} / {LESSONS.length}
          </span>
        </div>
      </aside>
    </>
  );
}
