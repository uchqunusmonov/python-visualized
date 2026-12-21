import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { CHAPTERS, LESSONS } from '../content/index.js';
import { lessonHref } from '../lib/router.js';

const pad = (n) => String(n).padStart(2, '0');

export default function Sidebar({ currentLessonId, progress }) {
  const currentChapter = LESSONS.find((l) => l.id === currentLessonId)?.chapter.id;
  const [open, setOpen] = useState(() => new Set(currentChapter ? [currentChapter] : [CHAPTERS[0].id]));
  const tocRef = useRef(null);

  // entering another chapter expands it and collapses the others (manual toggles last until then)
  useEffect(() => {
    if (currentChapter) setOpen(new Set([currentChapter]));
  }, [currentChapter]);

  useEffect(() => {
    const el = tocRef.current?.querySelector('.toc-lesson.is-current');
    el?.scrollIntoView({ block: 'nearest' });
  }, [currentLessonId]);

  const toggle = (id) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const doneCount = LESSONS.filter((l) => progress[l.id]?.done).length;
  return (
    <aside className="sidebar" aria-label="Course contents">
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
  );
}
