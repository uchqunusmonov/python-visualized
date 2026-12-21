import { lazy, Suspense, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import LessonView from './components/LessonView.jsx';
import Home from './components/Home.jsx';
import Finder from './components/Finder.jsx';
// the playground (editor, tracer) and the reference page load on first visit
const Playground = lazy(() => import('./playground/index.js').then((m) => ({ default: m.Playground })));
const Reference = lazy(() => import('./reference/Reference.jsx'));
import { useRoute, go } from './lib/router.js';
import { useTheme, useProgress } from './lib/store.js';
import { findLesson, loadChapter, lessonContent, LESSONS } from './content/meta.js';

const LAST_KEY = 'pyviz:last';

/**
 * The lesson with its full steps (body, blocks, scene). Lesson content is code-split per chapter:
 * until the chapter has loaded, the steps carry titles only (the stage stays empty for a moment).
 */
function useLessonContent(lesson) {
  const [, setTick] = useState(0);
  const id = lesson?.id;
  useEffect(() => {
    if (!lesson) return;
    let live = true;
    loadChapter(lesson.chapter)
      .then(() => {
        if (live) setTick((t) => t + 1);
        // warm the next chapter's chunk so "Next" never waits
        const next = LESSONS[lesson.index + 1];
        if (next && next.chapter !== lesson.chapter) loadChapter(next.chapter).catch(() => {});
      })
      .catch((e) => console.error('[content] failed to load lesson', e));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  if (!lesson) return null;
  const content = lessonContent(lesson.id);
  return useMemoLesson(lesson, content);
}

const merged = new WeakMap();
function useMemoLesson(lesson, content) {
  if (!content) return lesson;
  let m = merged.get(content);
  if (!m) {
    m = { ...lesson, steps: lesson.steps.map((s, i) => ({ ...s, ...content.steps[i] })) };
    merged.set(content, m);
  }
  return m;
}

export default function App() {
  const route = useRoute();
  const [theme, toggleTheme] = useTheme();
  const progress = useProgress();
  const [finder, setFinder] = useState(false);

  const lesson = route.page === 'lesson' ? findLesson(route.lessonId) : null;
  const full = useLessonContent(lesson);

  // unknown lesson id → home
  useEffect(() => {
    if (route.page === 'lesson' && !lesson) go('#/', { replace: true });
  }, [route.page, lesson]);

  // clamp out-of-range steps in the URL
  useEffect(() => {
    if (lesson && route.step > lesson.steps.length) go(`#/${lesson.id}/${lesson.steps.length}`, { replace: true });
  }, [lesson, route.step]);

  useEffect(() => {
    if (lesson) {
      try {
        localStorage.setItem(LAST_KEY, JSON.stringify({ id: lesson.id, step: route.step }));
      } catch {
        /* ignore */
      }
      document.title = `${lesson.title} — Python Visualized`;
    } else {
      document.title = 'Python Visualized — How Python works, drawn step by step';
    }
  }, [lesson, route.step]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFinder((f) => !f);
      } else if (e.key === '/' && !finder && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) {
        e.preventDefault();
        setFinder(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finder]);

  let last = null;
  try {
    last = JSON.parse(localStorage.getItem(LAST_KEY) || 'null');
  } catch {
    /* ignore */
  }

  const isLesson = route.page === 'lesson' && lesson;
  return (
    <div className="shell">
      <Header page={route.page} theme={theme} onToggleTheme={toggleTheme} onSearch={() => setFinder(true)} />
      <div className={`workspace${isLesson ? '' : ' workspace--page'}`}>
        <Sidebar currentLessonId={lesson?.id} progress={progress} />
        {isLesson && <LessonView lesson={full} step={route.step} theme={theme} progress={progress} />}
        {route.page === 'home' && <Home theme={theme} progress={progress} lastLesson={last} />}
        <Suspense fallback={<main className="page" aria-busy="true" />}>
          {route.page === 'playground' && <Playground theme={theme} />}
          {route.page === 'reference' && <Reference />}
        </Suspense>
      </div>
      {finder && <Finder onClose={() => setFinder(false)} progress={progress} />}
    </div>
  );
}
