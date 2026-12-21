// Owns the Pyodide worker: lazy start, status for the UI, run with timeout, kill + respawn.
// A module-level singleton, so leaving and re-opening the playground keeps Python warm.
import { useSyncExternalStore } from 'react';
import tracerSource from './tracer.py?raw';

export const PYODIDE_VERSION = '0.29.5';
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
export const MAX_STEPS = 1000;
export const TIMEOUT = { trace: 6000, run: 8000 };

let worker = null;
let readyPromise = null;
let current = null; // { id, resolve, reject, timer, onStdout }
let nextId = 1;

let status = { state: 'idle', text: 'Python not loaded', version: null };
const subs = new Set();
function setStatus(s) {
  status = { ...status, ...s };
  subs.forEach((f) => f());
}
export function useRunnerStatus() {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => status,
  );
}

function spawn() {
  worker = new Worker(new URL('./pyWorker.js', import.meta.url));
  setStatus({ state: 'loading', text: 'Loading Python…' });
  readyPromise = new Promise((resolve, reject) => {
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'progress') setStatus({ state: 'loading', text: m.text });
      else if (m.type === 'ready') {
        setStatus({ state: 'ready', text: `Python ${m.version}`, version: m.version });
        resolve();
      } else if (m.type === 'fatal') {
        setStatus({ state: 'error', text: 'Python failed to load' });
        const err = new Error(m.message);
        reject(err);
        kill();
      } else if (m.type === 'stdout' && current && m.id === current.id) current.onStdout?.(m.text);
      else if (m.type === 'result' && current && m.id === current.id) {
        const c = current;
        current = null;
        clearTimeout(c.timer);
        setStatus({ state: 'ready', text: `Python ${status.version}` });
        try {
          c.resolve(JSON.parse(m.json));
        } catch (err) {
          c.reject(err);
        }
      }
    };
    worker.onerror = (e) => {
      setStatus({ state: 'error', text: 'Python worker crashed' });
      reject(new Error(e.message || 'worker error'));
      kill();
    };
  });
  readyPromise.catch(() => {});
  worker.postMessage({ type: 'init', indexURL: INDEX_URL, tracer: tracerSource });
}

/** Start loading Pyodide (no-op if already loading/loaded). */
export function warmUp() {
  if (!worker) spawn();
  return readyPromise;
}

function kill(reason = 'crashed') {
  if (worker) worker.terminate();
  worker = null;
  readyPromise = null;
  const c = current;
  current = null;
  if (c) {
    clearTimeout(c.timer);
    c.resolve({ events: [], out: '', limit: false, error: null, killed: reason });
  }
}

/** Stop the running program (terminates the worker; the next run starts a fresh one). */
export function stop(reason = 'stopped') {
  kill(reason);
  setStatus({ state: 'idle', text: 'Python stopped' });
}

/**
 * Run code. mode: 'run' (plain execution, streamed stdout) or 'trace' (step snapshots).
 * Resolves with { events, out, error, limit, killed? }.
 */
export async function runPython({ code, stdin = '', mode = 'trace', onStdout }) {
  if (current) stop('replaced');
  await warmUp();
  return new Promise((resolve, reject) => {
    const id = nextId++;
    const timeout = TIMEOUT[mode] ?? 8000;
    current = {
      id,
      resolve,
      reject,
      onStdout,
      timer: setTimeout(() => stop('timeout'), timeout),
    };
    setStatus({ state: 'running', text: mode === 'trace' ? 'Tracing…' : 'Running…' });
    worker.postMessage({ type: 'run', id, code, stdin, mode, maxSteps: MAX_STEPS });
  });
}
