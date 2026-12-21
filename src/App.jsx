import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import LessonView from './components/LessonView.jsx';
import Home from './components/Home.jsx';
import Finder from './components/Finder.jsx';
import { Playground } from './playground/index.js';
import Reference from './reference/Reference.jsx';
import { useRoute, go } from './lib/router.js';
import { useTheme, useProgress } from './lib/store.js';
import { findLesson } from './content/index.js';

const LAST_KEY = 'pyviz:last';

export default function App() {
  const route = useRoute();
  const [theme, toggleTheme] = useTheme();
  const progress = useProgress();
  const [finder, setFinder] = useState(false);

  const lesson = route.page === 'lesson' ? findLesson(route.lessonId) : null;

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
        {isLesson && <LessonView lesson={lesson} step={route.step} theme={theme} progress={progress} />}
        {route.page === 'home' && <Home theme={theme} progress={progress} lastLesson={last} />}
        {route.page === 'playground' && <Playground theme={theme} />}
        {route.page === 'reference' && <Reference />}
      </div>
      {finder && <Finder onClose={() => setFinder(false)} progress={progress} />}
    </div>
  );
}
