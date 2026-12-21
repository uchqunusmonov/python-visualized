import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { Block } from './Blocks.jsx';
import { Md } from '../lib/markdown.jsx';
import { Scene } from '../scene/index.js';
import { KINDS } from '../content/schema.js';
import { LESSONS } from '../content/meta.js';
import { lessonHref, go } from '../lib/router.js';
import { markStep, useLearnOpen } from '../lib/store.js';
import { matches, prefersReducedMotion, STACKED } from '../lib/media.js';

export default function LessonView({ lesson, step, theme, progress }) {
  const steps = lesson.steps;
  const idx = Math.min(steps.length - 1, Math.max(0, step - 1));
  const cur = steps[idx];
  const [paused, setPaused] = useState(false);
  const prevIdx = useRef(idx);
  const prevLesson = useRef(lesson.id);
  const dir = prevLesson.current === lesson.id && idx < prevIdx.current ? -1 : 1;

  useEffect(() => {
    prevIdx.current = idx;
    prevLesson.current = lesson.id;
    markStep(lesson.id, idx, steps.length);
  }, [lesson.id, idx, steps.length]);

  useEffect(() => setPaused(false), [lesson.id, idx]);

  const prevLessonObj = LESSONS[lesson.index - 1];
  const nextLessonObj = LESSONS[lesson.index + 1];
  const goPrev = () => {
    if (idx > 0) go(lessonHref(lesson.id, idx));
    else if (prevLessonObj) go(lessonHref(prevLessonObj.id, prevLessonObj.steps.length));
  };
  const goNext = () => {
    if (idx < steps.length - 1) go(lessonHref(lesson.id, idx + 2));
    else if (nextLessonObj) go(lessonHref(nextLessonObj.id, 1));
    else go('#/');
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (document.querySelector('.finder, .sidebar.is-open')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
      else if (e.key === ' ' && !(t && t.tagName === 'BUTTON')) { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // the step card scrolls when its content is taller than the rail; a fade at the bottom and a
  // "more" chip (click: scroll on) say so
  const viewRef = useRef(null);
  const [more, setMore] = useState(false);
  const measure = () => {
    const el = viewRef.current;
    if (el) setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 6);
  };
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    el.scrollTop = 0;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [lesson.id, idx]);

  // narrow screens: the lesson stacks and the page scrolls. A new step brings the stage back
  // into view (if it was scrolled away) and the current step pill into the stepper's view.
  const stageRef = useRef(null);
  const stepperRef = useRef(null);
  const firstRun = useRef(true);
  useEffect(() => {
    const nav = stepperRef.current;
    const pill = nav?.querySelector('.is-current');
    if (nav && pill && nav.scrollWidth > nav.clientWidth + 1) {
      const left = pill.offsetLeft - (nav.clientWidth - pill.offsetWidth) / 2;
      nav.scrollTo({ left, behavior: firstRun.current || prefersReducedMotion() ? 'auto' : 'smooth' });
    }
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const stage = stageRef.current;
    if (!stage || !matches(STACKED)) return;
    const head = document.querySelector('.header')?.offsetHeight || 0;
    const top = stage.getBoundingClientRect().top;
    if (top < head) window.scrollTo({ top: window.scrollY + top - head - 8, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [lesson.id, idx]);

  // touch: swipe left / right on the stage for the next / previous step
  const swipe = useRef(null);
  const onTouchStart = (e) => {
    const t = e.touches[0];
    swipe.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: Date.now() } : null;
  };
  const onTouchEnd = (e) => {
    const s0 = swipe.current;
    swipe.current = null;
    const t = e.changedTouches[0];
    if (!s0 || !t) return;
    const dx = t.clientX - s0.x;
    const dy = t.clientY - s0.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - s0.at < 800) (dx < 0 ? goNext : goPrev)();
  };

  const seen = new Set(progress[lesson.id]?.seen || []);
  const chapter = lesson.chapter;

  return (
    <>
      <main className="lesson">
        <div className="lesson__top is-fresh" key={lesson.id}>
          <div className="lesson__intro">
            <h1 className="lesson__title">{lesson.title}</h1>
            <p className="lesson__summary">{lesson.summary}</p>
          </div>
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              <li className="crumbs__item" style={{ '--level': 0 }}>
                <a className="crumbs__chip" href="#/">
                  <Icon name="book" size={15} />
                  Tutorials
                </a>
              </li>
              <li className="crumbs__item is-current" style={{ '--level': 1 }}>
                <a className="crumbs__chip" href={lessonHref(chapter.lessons[0].id)}>
                  <Icon name={chapter.icon} size={15} />
                  {chapter.title}
                </a>
              </li>
            </ol>
          </nav>
        </div>
        <div className={`stage${paused ? ' is-paused' : ''}`} ref={stageRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => (swipe.current = null)}>
          <Scene scene={cur.scene} sceneKey={`${lesson.id}/${idx}`} theme={theme} paused={paused} />
          <div className="stage__hud">
            <span className="stage__paused">
              Paused <kbd>Space</kbd>
            </span>
          </div>
        </div>
      </main>

      <aside className="rail" aria-label="Step explanation">
        <section className="card step-card" aria-live="polite">
          <div className="step-card__head">
            <span className="step-card__count">
              Step {idx + 1} of {steps.length}
            </span>
            <span key={cur.kind + idx} className={`kind kind--${cur.kind} is-swap`}>
              {KINDS[cur.kind] || cur.kind}
            </span>
          </div>
          <div className={`step-card__view${more ? ' has-more' : ''}`} ref={viewRef} onScroll={measure}>
            <div key={`${lesson.id}/${idx}`} className="step-card__content is-entering" style={{ '--slide': `${dir * 36}px` }}>
              <h2 className="step-card__title">{cur.title}</h2>
              <div className="step-card__body">
                {(cur.body || []).map((p, i) => (
                  <p key={i}>
                    <Md text={p} />
                  </p>
                ))}
              </div>
              {(cur.blocks || []).map((b, i) => (
                <Block key={i} b={b} />
              ))}
            </div>
          </div>
          {more && (
            <button
              type="button"
              className="step-card__more"
              onClick={() => viewRef.current?.scrollBy({ top: viewRef.current.clientHeight * 0.7, behavior: 'smooth' })}
            >
              more
              <Icon name="chev-down" size={13} stroke={2.4} />
            </button>
          )}
        </section>
        <LearnCard lesson={lesson} idx={idx} />
      </aside>

      <footer className="lessonbar">
        <div className="lessonbar__meta">
          <span className="lessonbar__icon">
            <Icon name={chapter.icon} size={19} />
          </span>
          <span className="lessonbar__text">
            <small>
              Lesson {lesson.index + 1} of {LESSONS.length}
              <span className="lessonbar__time">
                <Icon name="clock" size={12} />
                {lesson.minutes} min
              </span>
            </small>
            <strong>{lesson.title}</strong>
          </span>
        </div>
        <nav className="stepper" aria-label="Steps" ref={stepperRef}>
          {steps.map((s, i) => {
            const isCur = i === idx;
            const isDone = !isCur && seen.has(i);
            return (
              <a
                key={i}
                href={lessonHref(lesson.id, i + 1)}
                className={`stepper__step${isCur ? ' is-current' : ''}${isDone ? ' is-done' : ''}`}
                data-label={s.short || s.title}
                aria-current={isCur ? 'step' : undefined}
                aria-label={`Step ${i + 1}: ${s.title}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(lessonHref(lesson.id, i + 1));
                }}
              >
                <span className="stepper__num">{i + 1}</span>
                <span className="stepper__title">
                  <span>{s.short || s.title}</span>
                </span>
              </a>
            );
          })}
        </nav>
        <div className="lessonbar__nav">
          <button className="btn btn--ghost" data-go="prev" onClick={goPrev} disabled={idx === 0 && !prevLessonObj}>
            <Icon name="chev-left" size={16} stroke={2} />
            <span className="btn__text">Previous</span>
          </button>
          <button className="btn btn--primary" data-go="next" onClick={goNext}>
            <span>{idx < steps.length - 1 ? 'Next' : nextLessonObj ? 'Next lesson' : 'Finish'}</span>
            <Icon name="chev-right" size={16} stroke={2} />
          </button>
        </div>
      </footer>
    </>
  );
}

/** Short screens: the step card needs the height, so the goals list starts collapsed. */
const SHORT = '(max-height: 940px)';
function useShortScreen() {
  const [short, setShort] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(SHORT).matches);
  useEffect(() => {
    const m = matchMedia(SHORT);
    const on = () => setShort(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return short;
}

function LearnCard({ lesson, idx }) {
  const [pref, setPref] = useLearnOpen();
  const short = useShortScreen();
  const items = lesson.learn || [];
  if (!items.length) return null;
  const open = pref ?? !short;
  const done = new Set();
  lesson.steps.forEach((s, i) => {
    if (i <= idx && s.learn !== undefined) [].concat(s.learn).forEach((k) => done.add(k));
  });
  const next = items.findIndex((_, i) => !done.has(i));
  return (
    <section className={`card learn-card${open ? '' : ' is-compact'}`}>
      <h3 className="learn-card__title">
        <button type="button" className="learn-card__toggle" aria-expanded={open} onClick={() => setPref(!open)}>
          <Icon name="target" size={18} />
          You’ll learn
          {!open && (
            <span className="learn-card__bar" aria-hidden="true">
              <span style={{ width: `${(done.size / items.length) * 100}%` }} />
            </span>
          )}
          <span className="learn-card__count">
            {done.size}/{items.length}
          </span>
          <Icon name="chev-down" size={15} stroke={2} className="learn-card__chev" />
        </button>
      </h3>
      {open && (
        <ul className="goals">
          {items.map((g, i) => (
            <li key={i} className={`goal${done.has(i) ? ' is-done' : ''}${i === next ? ' is-next' : ''}`}>
              <span className="goal__mark">
                <Icon name="check" size={10} stroke={3} />
              </span>
              <span>
                <Md text={g} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
