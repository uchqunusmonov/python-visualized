// Lightweight code editor: a transparent <textarea> laid exactly over a syntax-highlighted <pre>
// (the course's own tokenizer), with a line-number gutter and execution markers.
import { useEffect, useMemo, useRef } from 'react';
import { tokenizeLines } from '../lib/pyhighlight.js';

const LINE_H = 21; // px — keep in sync with --pg-line in playground.css
const PAD_Y = 12;

function insertText(ta, text) {
  ta.focus();
  // execCommand keeps the browser's undo stack; fall back to setRangeText.
  if (!document.execCommand?.('insertText', false, text)) {
    ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

export default function Editor({ value, onChange, marks = {}, onSubmit, label = 'main.py' }) {
  const scrollRef = useRef(null);
  const lines = useMemo(() => tokenizeLines(value), [value]);
  const { done, next, error } = marks;

  // keep the "next" (or error / done) line in view
  const focusLine = error ?? next ?? done;
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !focusLine) return;
    const top = PAD_Y + (focusLine - 1) * LINE_H;
    if (top < el.scrollTop + 8 || top + LINE_H > el.scrollTop + el.clientHeight - 8) {
      el.scrollTo({ top: Math.max(0, top - el.clientHeight / 3), behavior: 'smooth' });
    }
  }, [focusLine]);

  const onKeyDown = (e) => {
    const ta = e.currentTarget;
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onSubmit?.(e.shiftKey ? 'run' : 'trace');
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: en } = ta;
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      if (e.shiftKey) {
        const m = /^ {1,4}/.exec(value.slice(lineStart));
        if (m) {
          ta.setSelectionRange(lineStart, lineStart + m[0].length);
          insertText(ta, '');
          ta.setSelectionRange(Math.max(lineStart, s - m[0].length), Math.max(lineStart, en - m[0].length));
        }
      } else insertText(ta, '    ');
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      const s = ta.selectionStart;
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      const before = value.slice(lineStart, s);
      let indent = /^[ \t]*/.exec(before)[0];
      if (/:\s*(#.*)?$/.test(before)) indent += '    ';
      insertText(ta, '\n' + indent);
    }
  };

  return (
    <div className="pg-editor">
      <div className="pg-editor__scroll" ref={scrollRef}>
        <div className="pg-editor__inner">
          <div className="pg-editor__gutter" aria-hidden="true">
            {lines.map((_, i) => {
              const n = i + 1;
              const cls = n === error ? ' is-err' : n === next ? ' is-next' : n === done ? ' is-done' : '';
              return (
                <span key={i} className={`pg-gutter-line${cls}`}>
                  {n}
                </span>
              );
            })}
          </div>
          <div className="pg-editor__code">
            <pre aria-hidden="true">
              <code>
                {lines.map((toks, i) => {
                  const n = i + 1;
                  const cls = `${n === done ? ' is-done' : ''}${n === next ? ' is-next' : ''}${n === error ? ' is-err' : ''}`;
                  return (
                    <span key={i} className={`pg-line${cls}`}>
                      {toks.map((t, j) => (t.t === 'x' ? t.v : <span key={j} className={`tok-${t.t}`}>{t.v}</span>))}
                    </span>
                  );
                })}
              </code>
            </pre>
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
              aria-label={`Python code editor (${label})`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
