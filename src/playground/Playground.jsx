// Playground — run real Python (Pyodide in a Web Worker) and step through it, Python Tutor–style.
// Left: editor + input box. Center: frames/objects for the current step, exception callout, console.
// Bottom: step controls. Deep link: #/playground?code=<base64url>  (see playgroundLink()).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Editor from './Editor.jsx';
import Viz from './Viz.jsx';
import { EXAMPLES, DEFAULT_CODE } from './examples.js';
import { runPython, stop, warmUp, useRunnerStatus, MAX_STEPS, TIMEOUT } from './runner.js';
import { codeFromHash, playgroundLink } from './link.js';
import './playground.css';

const CODE_KEY = 'pyviz:playground:code';
const STDIN_KEY = 'pyviz:playground:stdin';
const SPEEDS = [
  { label: '0.5×', ms: 1400 },
  { label: '1×', ms: 750 },
  { label: '2×', ms: 380 },
  { label: '4×', ms: 170 },
];

const load = (k, d) => {
  try {
    return localStorage.getItem(k) ?? d;
  } catch {
    return d;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};

function describe(ev, isLast, result) {
  if (!ev) return '';
  switch (ev.ev) {
    case 'call':
      return `Calling ${ev.func}() — a new frame`;
    case 'return':
      return ev.func === '<module>' ? (result?.error ? 'Program stopped' : 'Program finished') : `${ev.func}() returns`;
    case 'unwind':
      return ev.func === '<module>' ? 'Program stopped by an exception' : `${ev.func}() exits with an exception`;
    case 'exception':
      return `${ev.exc?.type ?? 'Exception'} raised on line ${ev.line}`;
    default:
      return isLast && result?.limit ? `Stopped at line ${ev.line}` : `Line ${ev.line} runs next`;
  }
}

function lineMarks(events, step) {
  const ev = events[step];
  if (!ev) return {};
  if (ev.ev === 'return' || ev.ev === 'unwind' || ev.ev === 'exception') return { done: ev.line };
  const prev = events[step - 1];
  return { next: ev.line, done: prev && prev.line !== ev.line ? prev.line : undefined };
}

export default function Playground() {
  const status = useRunnerStatus();
  const [code, setCode] = useState(() => codeFromHash() ?? load(CODE_KEY, DEFAULT_CODE));
  const [stdin, setStdin] = useState(() => load(STDIN_KEY, ''));
  const [exampleId, setExampleId] = useState('');
  const [result, setResult] = useState(null); // { mode, events, out, error, limit, killed }
  const [liveOut, setLiveOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [compact, setCompact] = useState(false);
  const [copied, setCopied] = useState(false);
  const runToken = useRef(0);
  const lastLink = useRef(null);

  // Load Pyodide as soon as the playground opens.
  useEffect(() => {
    warmUp()?.catch(() => {});
  }, []);

  useEffect(() => save(CODE_KEY, code), [code]);
  useEffect(() => save(STDIN_KEY, stdin), [stdin]);

  const execute = useCallback(
    async (mode, src = code, input = stdin) => {
      const token = ++runToken.current;
      setPlaying(false);
      setBusy(true);
      setLiveOut('');
      setResult(null);
      setStep(0);
      let buf = '';
      let raf = 0;
      const onStdout = (t) => {
        if (buf.length > 60000) return;
        buf += t;
        if (!raf)
          raf = requestAnimationFrame(() => {
            raf = 0;
            if (token === runToken.current) setLiveOut(buf);
          });
      };
      const t0 = performance.now();
      let res;
      try {
        res = await runPython({ code: src, stdin: input, mode, onStdout });
      } catch (err) {
        res = { events: [], out: '', error: { type: 'LoadError', msg: `Could not load Python: ${err.message}`, tb: String(err.message) }, limit: false };
      }
      if (token !== runToken.current) return;
      if (res.killed === 'replaced') return;
      if (res.killed) {
        res.out = buf;
        warmUp()?.catch(() => {}); // fresh worker for next time
      }
      setBusy(false);
      setResult({ ...res, mode, ms: performance.now() - t0, code: src });
      setLiveOut(res.out || buf);
      setStep(0);
    },
    [code, stdin],
  );

  // Deep link: #/playground?code=…  → load + visualize
  useEffect(() => {
    const onHash = () => {
      const q = location.hash.indexOf('?') >= 0 ? location.hash : null;
      if (!q || q === lastLink.current) return;
      const c = codeFromHash();
      if (c == null) return;
      lastLink.current = q;
      setCode(c);
      setExampleId('');
      execute('trace', c, stdin);
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const events = result?.mode === 'trace' ? result.events : [];
  const total = events.length;
  const tracing = total > 0;
  const stale = result && result.code !== code;
  const ev = events[step];
  const isLast = step === total - 1;

  // playback
  useEffect(() => {
    if (!playing) return;
    if (step >= total - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStep((s) => Math.min(total - 1, s + 1)), SPEEDS[speed].ms);
    return () => clearTimeout(t);
  }, [playing, step, total, speed]);

  // ← / → step through when focus is not in a field
  useEffect(() => {
    if (!tracing) return;
    const onKey = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') && document.activeElement.type !== 'range') return;
      if (e.key === 'ArrowRight') setStep((s) => Math.min(total - 1, s + 1));
      else if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
      else if (e.key === 'Home') setStep(0);
      else if (e.key === 'End') setStep(total - 1);
      else return;
      e.preventDefault();
      setPlaying(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tracing, total]);

  const marks = useMemo(() => {
    if (stale || !result) return {};
    if (tracing) {
      const m = lineMarks(events, step);
      if (isLast && result.error?.line) m.error = result.error.line;
      return m;
    }
    return result.error?.line ? { error: result.error.line } : {};
  }, [stale, result, tracing, events, step, isLast]);

  const pickExample = (id) => {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (!ex) return;
    setExampleId(id);
    setCode(ex.code);
    if (ex.stdin != null) setStdin(ex.stdin);
    setResult(null);
    setLiveOut('');
  };

  const copyLink = async () => {
    const url = `${location.origin}${location.pathname}${playgroundLink(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  // console text: in trace mode the output *so far*; new text this step is highlighted
  let out = liveOut;
  let fresh = '';
  if (tracing && ev) {
    out = ev.out;
    const before = events[step - 1]?.out ?? '';
    if (out.startsWith(before) && out.length > before.length) {
      fresh = out.slice(before.length);
      out = before;
    }
  }

  const loading = status.state === 'loading';
  const showError = result?.error && (!tracing || isLast);
  const killedMsg =
    result?.killed === 'timeout'
      ? `Stopped after ${TIMEOUT[result.mode] / 1000} s — the program was still running. Is there a loop that never ends? Python was restarted.`
      : result?.killed === 'stopped'
        ? 'Stopped. Python was restarted.'
        : result?.killed === 'crashed'
          ? 'Python crashed (out of memory?) and was restarted.'
          : null;

  return (
    <main className="pg">
      <header className="pg-head">
        <div>
          <h1>Playground</h1>
          <p>Write Python, then step through it: watch names, frames and objects change line by line.</p>
        </div>
        <div className={`pg-status is-${status.state}`} role="status">
          <i />
          {status.state === 'idle' && !busy ? 'Python sleeps until you run' : status.text}
        </div>
      </header>

      <section className="pg-left card">
        <div className="pg-toolbar">
          <label className="pg-select">
            <span className="sr-only">Examples</span>
            <select value={exampleId} onChange={(e) => pickExample(e.target.value)}>
              <option value="" disabled>
                Examples…
              </option>
              {EXAMPLES.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
            <Icon name="chev-down" size={15} />
          </label>
          <button className="pg-iconbtn" onClick={copyLink} title="Copy a link to this code" aria-label={copied ? "Link copied" : "Copy a link to this code"}>
            <Icon name={copied ? 'check' : 'link'} size={16} />
            <span>{copied ? 'Copied' : 'Link'}</span>
          </button>
          <div className="pg-toolbar__run">
            {busy ? (
              <button className="btn btn--ghost pg-btn" onClick={() => stop('stopped')}>
                <span className="pg-stopsq" /> Stop
              </button>
            ) : (
              <button className="btn btn--ghost pg-btn" onClick={() => execute('run')} title="Run (⇧⌘↵)">
                <Icon name="play" size={14} /> Run
              </button>
            )}
            <button className="btn btn--primary pg-btn" onClick={() => execute('trace')} disabled={busy} title="Visualize (⌘↵)">
              <Icon name="sparkle" size={15} /> Visualize
            </button>
          </div>
        </div>
        <Editor value={code} onChange={setCode} marks={marks} onSubmit={(m) => !busy && execute(m)} />
        <div className="pg-stdin">
          <label htmlFor="pg-stdin">
            <Icon name="enter" size={14} /> Input <small>one line per <code>input()</code> call</small>
          </label>
          <textarea id="pg-stdin" value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} spellCheck={false} placeholder="(empty)" />
        </div>
      </section>

      <section className="pg-center">
        <div className="pg-stage card">
          {tracing && ev ? (
            <>
              {stale && (
                <div className="pg-stale">
                  <Icon name="info" size={14} /> The code changed — press <b>Visualize</b> to trace it again.
                </div>
              )}
              <Viz ev={ev} prev={events[step - 1]} compact={compact} />
            </>
          ) : (
            <div className="pg-empty-stage">
              {busy ? (
                <>
                  <span className="pg-spinner" />
                  <b>{loading ? status.text : result === null && status.state === 'running' ? status.text : 'Working…'}</b>
                  {loading && <span>The first start downloads Python (≈ 10 MB, cached afterwards).</span>}
                </>
              ) : result?.mode === 'run' ? (
                <>
                  <Icon name="terminal" size={30} />
                  <b>{result.error || result.killed ? 'The program stopped' : `Ran in ${Math.max(1, Math.round(result.ms))} ms`}</b>
                  <span>Run only shows the output. Press Visualize to step through it.</span>
                </>
              ) : (
                <>
                  <Icon name="sparkle" size={30} />
                  <b>Press Visualize to step through your code</b>
                  <span>
                    Or pick one of the examples. <kbd>⌘</kbd> <kbd>↵</kbd> visualizes, <kbd>←</kbd> <kbd>→</kbd> step.
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {tracing && ev?.ev === 'exception' && !isLast && (
          <div className="blk-callout is-warn pg-callout">
            <span className="blk-callout__icon">
              <Icon name="alert" size={15} />
            </span>
            <p>
              <b className="blk-callout__title">
                {ev.exc.type}: {ev.exc.msg}
              </b>
              Raised on line {ev.line}. Python now looks for a matching <code>except</code> — first in this frame, then in the callers.
            </p>
          </div>
        )}
        {showError && (
          <div className="blk-callout is-warn pg-callout">
            <span className="blk-callout__icon">
              <Icon name="alert" size={15} />
            </span>
            <div>
              <p>
                <b className="blk-callout__title">
                  {result.error.type}
                  {result.error.line ? ` on line ${result.error.line}` : ''}
                </b>
              </p>
              <pre className="pg-tb">{result.error.tb}</pre>
            </div>
          </div>
        )}
        {(killedMsg || (result?.limit && (!tracing || isLast))) && (
          <div className="blk-callout pg-callout">
            <span className="blk-callout__icon">
              <Icon name="clock" size={15} />
            </span>
            <p>
              <b className="blk-callout__title">{killedMsg ? 'Program stopped' : `Stopped after ${MAX_STEPS} steps`}</b>
              {killedMsg ||
                `The visualizer records at most ${MAX_STEPS} steps. Is there a loop that never ends? Try smaller numbers, or press Run to execute without recording.`}
            </p>
          </div>
        )}

        <div className="pg-console blk-terminal">
          <div className="blk-terminal__bar">
            <i />
            <i />
            <i />
            <span>Output</span>
            {tracing && <em>so far, at this step</em>}
          </div>
          <pre>
            {out}
            {fresh && <span className="pg-fresh">{fresh}</span>}
            {!out && !fresh && <span className="pg-console__empty">{busy ? '…' : 'Nothing printed yet.'}</span>}
          </pre>
        </div>
      </section>

      <footer className="pg-bar">
        <div className="pg-bar__nav">
          <button className="pg-navbtn" onClick={() => (setPlaying(false), setStep(0))} disabled={!tracing || step === 0} aria-label="First step">
            <Icon name="chev-left" size={15} />
            <Icon name="chev-left" size={15} style={{ marginLeft: -10 }} />
          </button>
          <button className="pg-navbtn" onClick={() => (setPlaying(false), setStep((s) => Math.max(0, s - 1)))} disabled={!tracing || step === 0} aria-label="Previous step">
            <Icon name="chev-left" size={16} />
          </button>
          <button
            className="pg-navbtn pg-navbtn--play"
            onClick={() => {
              if (!playing && step >= total - 1) setStep(0);
              setPlaying((p) => !p);
            }}
            disabled={!tracing || total < 2}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <span className="pg-pause" /> : <Icon name="play" size={14} />}
          </button>
          <button className="pg-navbtn" onClick={() => (setPlaying(false), setStep((s) => Math.min(total - 1, s + 1)))} disabled={!tracing || isLast} aria-label="Next step">
            <Icon name="chev-right" size={16} />
          </button>
          <button className="pg-navbtn" onClick={() => (setPlaying(false), setStep(total - 1))} disabled={!tracing || isLast} aria-label="Last step">
            <Icon name="chev-right" size={15} />
            <Icon name="chev-right" size={15} style={{ marginLeft: -10 }} />
          </button>
        </div>
        <div className="pg-bar__track">
          <div className="pg-bar__meta">
            <strong>{tracing ? `Step ${step + 1} of ${total}` : 'No trace yet'}</strong>
            <span>{tracing ? describe(ev, isLast, result) : 'Press Visualize to record every step'}</span>
          </div>
          <input
            type="range"
            className="pg-range"
            min={0}
            max={Math.max(0, total - 1)}
            value={step}
            disabled={!tracing}
            onChange={(e) => (setPlaying(false), setStep(+e.target.value))}
            style={{ '--p': total > 1 ? `${(step / (total - 1)) * 100}%` : '0%' }}
            aria-label="Step"
          />
        </div>
        <div className="pg-bar__opts">
          <div className="pg-legend" aria-hidden="true">
            <span className="pg-legend__done" /> just ran
            <span className="pg-legend__next" /> runs next
          </div>
          <label className="pg-select pg-select--sm" title="Playback speed">
            <span className="sr-only">Speed</span>
            <select value={speed} onChange={(e) => setSpeed(+e.target.value)}>
              {SPEEDS.map((s, i) => (
                <option key={s.label} value={i}>
                  {s.label}
                </option>
              ))}
            </select>
            <Icon name="chev-down" size={13} />
          </label>
          <label className="pg-toggle" title="Draw small values (numbers, strings) inside the frame instead of as separate objects">
            <input type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
            <span />
            Inline values
          </label>
        </div>
      </footer>
    </main>
  );
}
