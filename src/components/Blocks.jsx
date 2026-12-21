// Content blocks shown in the step card. See docs/AUTHORING.md → "Blocks".
import Icon from './Icon.jsx';
import { Md } from '../lib/markdown.jsx';
import { tokenizeLines } from '../lib/pyhighlight.js';
import { isRunnable } from '../lib/runnable.js';
import { playgroundLink } from '../playground/link.js';

const asSet = (v) => new Set(Array.isArray(v) ? v : v === undefined ? [] : [v]);

export function CodeView({ code, highlight, dim, title, runnable }) {
  const lines = tokenizeLines(String(code ?? '').replace(/\n$/, ''));
  const hl = asSet(highlight);
  const dm = asSet(dim);
  const canRun = runnable ?? isRunnable(code);
  return (
    <div className="blk blk-code">
      {(title || canRun) && (
        <div className="blk-code__title">
          <span className="blk-code__name">{title}</span>
          {canRun && (
            <a className="blk-code__run" href={playgroundLink(code)} title="Open this code in the Playground">
              <Icon name="play" size={11} stroke={2.2} />
              Playground
            </a>
          )}
        </div>
      )}
      <pre>
        <code>
          {lines.map((line, i) => (
            <span key={i} className={`code-line${hl.has(i + 1) ? ' is-hl' : ''}${dm.has(i + 1) ? ' is-dim' : ''}`}>
              {line.map((t, j) => (t.t === 'x' ? <span key={j}>{t.v}</span> : <span key={j} className={`tok-${t.t}`}>{t.v}</span>))}
              {line.length === 0 && ' '}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

function Terminal({ lines, title }) {
  const ls = Array.isArray(lines) ? lines : String(lines ?? '').split('\n');
  return (
    <div className="blk blk-terminal">
      <div className="blk-terminal__bar">
        <i />
        <i />
        <i />
        <span>{title || 'Terminal'}</span>
      </div>
      <pre>
        {ls.map((l, i) => {
          const m = /^(\$ |>>> |\.\.\. )(.*)$/.exec(l);
          if (m)
            return (
              <div key={i}>
                <span className="t-prompt">{m[1]}</span>
                <span className="t-cmd">{m[2]}</span>
              </div>
            );
          const err = /^(Traceback|\s+File "|\w+Error\b|\w+Exception\b)/.test(l);
          return (
            <div key={i} className={err ? 't-err' : 't-out'}>
              {l || ' '}
            </div>
          );
        })}
      </pre>
    </div>
  );
}

const CALLOUT_ICON = { info: 'info', warn: 'alert', tip: 'bulb' };

export function Block({ b }) {
  switch (b.type) {
    case 'callout': {
      const tone = b.tone || 'info';
      return (
        <div className={`blk blk-callout is-${tone}`}>
          <span className="blk-callout__icon">
            <Icon name={CALLOUT_ICON[tone] || 'info'} size={15} stroke={2} />
          </span>
          <p>
            {b.title && <b className="blk-callout__title">{b.title}</b>}
            <Md text={b.text} />
          </p>
        </div>
      );
    }
    case 'table':
      return (
        <table className="blk blk-table">
          {b.head && (
            <thead>
              <tr>
                {b.head.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {b.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j}>
                    <Md text={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case 'sequence':
      return (
        <ol className="blk blk-seq">
          {b.items.map((it, i) => (
            <li key={i}>
              <span className="blk-seq__n">{i + 1}</span>
              <span>
                <Md text={it} />
              </span>
            </li>
          ))}
        </ol>
      );
    case 'checklist':
      return (
        <ul className="blk blk-check">
          {b.items.map((it, i) => (
            <li key={i}>
              <Icon name="check" size={11} stroke={3} />
              <span>
                <Md text={it} />
              </span>
            </li>
          ))}
        </ul>
      );
    case 'code':
      return <CodeView code={b.code} highlight={b.highlight} dim={b.dim} title={b.title} runnable={b.runnable} />;
    case 'terminal':
      return <Terminal lines={b.lines} title={b.title} />;
    case 'compare':
      return (
        <div className="blk blk-compare">
          {[b.left, b.right].map((side, i) => (
            <div key={i}>
              <h4>{side.title}</h4>
              <ul>
                {(side.items || []).map((it, j) => (
                  <li key={j}>
                    <Md text={it} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    case 'number':
      return (
        <div className="blk blk-number">
          <strong>{b.value}</strong>
          <span>
            <Md text={b.caption} />
          </span>
        </div>
      );
    case 'formula':
      return (
        <div className="blk blk-formula">
          <Md text={b.text} />
        </div>
      );
    case 'output':
      return (
        <div className="blk blk-output">
          <small>{b.label || 'Output'}</small>
          <code>{b.text}</code>
        </div>
      );
    default:
      return null;
  }
}
