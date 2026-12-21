// Tiny persistent stores (localStorage) for theme and progress, usable as React hooks.
import { useSyncExternalStore } from 'react';

function createStore(key, initial) {
  let value = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) value = JSON.parse(raw);
  } catch {
    /* ignore */
  }
  const subs = new Set();
  return {
    get: () => value,
    set(next) {
      value = typeof next === 'function' ? next(value) : next;
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* ignore */
      }
      subs.forEach((f) => f());
    },
    subscribe(f) {
      subs.add(f);
      return () => subs.delete(f);
    },
  };
}

/* ── theme ── */
const themeStore = createStore('pyviz:theme', document.documentElement.getAttribute('data-theme') || 'light');
export function useTheme() {
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.get);
  const toggle = () => {
    const next = themeStore.get() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    themeStore.set(next);
  };
  return [theme, toggle];
}

/* ── progress: { [lessonId]: { seen: number[] (0-based steps), done: bool } } ── */
const progressStore = createStore('pyviz:progress', {});
export function useProgress() {
  return useSyncExternalStore(progressStore.subscribe, progressStore.get);
}
export function markStep(lessonId, stepIndex, totalSteps) {
  const cur = progressStore.get()[lessonId] || { seen: [], done: false };
  if (cur.seen.includes(stepIndex) && (cur.done || stepIndex !== totalSteps - 1)) return;
  const seen = [...new Set([...cur.seen, stepIndex])].sort((a, b) => a - b);
  const done = cur.done || stepIndex === totalSteps - 1;
  progressStore.set((p) => ({ ...p, [lessonId]: { seen, done } }));
}
export function resetProgress() {
  progressStore.set({});
}

/* ── "You'll learn" card: true (open) / false (compact) / null (automatic: compact on short screens) ── */
const learnStore = createStore('pyviz:learnOpen', null);
export function useLearnOpen() {
  const v = useSyncExternalStore(learnStore.subscribe, learnStore.get);
  return [v, (next) => learnStore.set(next)];
}
