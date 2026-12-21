// Frames + Objects view of one trace event, with SVG arrows from names to objects.
// Names → objects: every variable is an arrow to an object on the heap. Inside containers,
// small immutable values (int/str/…) are drawn inline to keep the picture readable.
import { useLayoutEffect, useMemo, useRef, useState } from 'react';

const MAX_DEPTH_COLS = 4;
const isPrimObj = (o) => o && o.k === 'prim';

/** BFS from frame variables → column (depth) per object, in stable discovery order. */
function layoutHeap(ev, compact) {
  const heap = ev.heap;
  const cols = [];
  const seen = new Set();
  let queue = [];
  const visit = (ref, depth) => {
    if (!ref || ref[0] !== 'R' || seen.has(ref[1]) || !heap[ref[1]]) return;
    if (compact && isPrimObj(heap[ref[1]])) return;
    seen.add(ref[1]);
    queue.push([ref[1], depth]);
  };
  for (const fr of ev.stack) {
    for (const [, ref] of fr.vars) visit(ref, 0);
    if (fr.ret) visit(fr.ret, 0);
  }
  while (queue.length) {
    const batch = queue;
    queue = [];
    for (const [id, depth] of batch) {
      const col = Math.min(depth, MAX_DEPTH_COLS - 1);
      (cols[col] ||= []).push(id);
      for (const r of childRefs(heap[id])) visit(r, depth + 1);
    }
  }
  return cols;
}

function childRefs(o) {
  if (!o) return [];
  if (o.k === 'list' || o.k === 'tuple' || o.k === 'set') return o.items;
  if (o.k === 'dict') return o.items.flat();
  if (o.k === 'inst' || o.k === 'class') return o.attrs.map((a) => a[1]);
  return [];
}

const refKey = (r) => (Array.isArray(r) ? r.join('\u0001') : String(r ?? ''));

/** Which bindings / objects / cells are new or changed relative to the previous event. */
function diff(ev, prev) {
  const vars = new Set();
  const objs = new Map(); // id -> 'new' | 'changed'
  const cells = new Set(); // `${id}:${index}`
  if (!prev) return { vars, objs, cells };
  const prevBind = new Map();
  for (const fr of prev.stack) for (const [n, r] of fr.vars) prevBind.set(`${fr.key}:${n}`, refKey(r));
  for (const fr of ev.stack)
    for (const [n, r] of fr.vars) {
      const k = `${fr.key}:${n}`;
      if (prevBind.get(k) !== refKey(r)) vars.add(k);
    }
  for (const [id, o] of Object.entries(ev.heap)) {
    const p = prev.heap[id];
    if (!p || p.k !== o.k) objs.set(id, 'new');
    else if (JSON.stringify(p) !== JSON.stringify(o)) {
      objs.set(id, 'changed');
      const a = o.items || o.attrs || [];
      const b = p.items || p.attrs || [];
      if (o.k === 'dict' || o.attrs) {
        const pm = new Map(b.map((it) => [refKey(it[0]), refKey(it[1])]));
        a.forEach((it, i) => {
          if (pm.get(refKey(it[0])) !== refKey(it[1])) cells.add(`${id}:${i}`);
        });
      } else a.forEach((it, i) => refKey(it) !== refKey(b[i]) && cells.add(`${id}:${i}`));
    }
  }
  return { vars, objs, cells };
}

/* ── value cells ── */
function Val({ r, src, heap, compact }) {
  if (!r) return null;
  if (r[0] === 'P') return <span className={`pg-val pg-val--${r[1]}`}>{r[2]}</span>;
  const o = heap[r[1]];
  if (!o) return <span className="pg-val pg-val--cut" title="not shown (too many objects)">…</span>;
  if (compact && isPrimObj(o)) return <span className={`pg-val pg-val--${o.t}`}>{o.v}</span>;
  return <span className="pg-ref" data-src={src} data-to={r[1]} title={`→ ${o.t} object`} />;
}

function ObjBody({ id, o, heap, compact, cells }) {
  const cell = (i) => (cells.has(`${id}:${i}`) ? ' is-changed' : '');
  switch (o.k) {
    case 'prim':
      return <div className={`pg-prim pg-val--${o.t}`}>{o.v}</div>;
    case 'list':
    case 'tuple':
    case 'set':
      if (!o.items.length) return <div className="pg-empty">empty</div>;
      return (
        <div className={`pg-seq pg-seq--${o.k}`}>
          {o.items.map((r, i) => (
            <div key={i} className={`pg-cell${cell(i)}`}>
              {o.k !== 'set' && <small>{i}</small>}
              <Val r={r} src={`${id}:${i}`} heap={heap} compact={compact} />
            </div>
          ))}
          {o.more ? <div className="pg-cell pg-cell--more">+{o.more}</div> : null}
        </div>
      );
    case 'dict':
      if (!o.items.length) return <div className="pg-empty">empty</div>;
      return (
        <table className="pg-kv">
          <tbody>
            {o.items.map(([k, v], i) => (
              <tr key={i} className={cell(i)}>
                <th>
                  <Val r={k} src={`${id}:k${i}`} heap={heap} compact={compact} />
                </th>
                <td>
                  <Val r={v} src={`${id}:${i}`} heap={heap} compact={compact} />
                </td>
              </tr>
            ))}
            {o.more ? (
              <tr>
                <td colSpan={2} className="pg-cell--more">
                  +{o.more} more
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      );
    case 'inst':
    case 'class':
      return (
        <>
          {o.k === 'class' && <div className="pg-func">class {o.name}</div>}
          {o.attrs.length ? (
            <table className="pg-kv pg-kv--attrs">
              <tbody>
                {o.attrs.map(([n, v], i) => (
                  <tr key={n} className={cell(i)}>
                    <th>{n}</th>
                    <td>
                      <Val r={v} src={`${id}:${i}`} heap={heap} compact={compact} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            o.k === 'inst' && <div className="pg-empty">no attributes</div>
          )}
        </>
      );
    case 'func':
      return (
        <div className="pg-func">
          {o.user ? 'def ' : ''}
          <b>{o.name}</b>({o.params})
        </div>
      );
    default:
      return <div className="pg-other">{o.v}</div>;
  }
}

const typeLabel = (o) => (o.k === 'inst' ? `${o.t} object` : o.k === 'class' ? 'class' : o.t);

export default function Viz({ ev, prev, compact }) {
  const wrapRef = useRef(null);
  const posRef = useRef(new Map());
  const [arrows, setArrows] = useState({ w: 0, h: 0, list: [] });

  const cols = useMemo(() => layoutHeap(ev, compact), [ev, compact]);
  const changes = useMemo(() => diff(ev, prev), [ev, prev]);
  const active = ev.stack[ev.stack.length - 1]?.key;

  // Measure (transform-free, via offsets) → arrows; then FLIP-animate objects that moved.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const pos = (el) => {
      let x = 0;
      let y = 0;
      while (el && el !== wrap) {
        x += el.offsetLeft;
        y += el.offsetTop;
        el = el.offsetParent;
      }
      return { x, y };
    };
    const measure = () => {
      const list = [];
      wrap.querySelectorAll('[data-src]').forEach((s) => {
        const t = wrap.querySelector(`[data-obj="${s.dataset.to}"]`);
        if (!t) return;
        const a = pos(s);
        const b = pos(t);
        const sx = a.x + s.offsetWidth / 2;
        const sy = a.y + s.offsetHeight / 2;
        const tx = b.x;
        const ty = b.y + Math.min(17, t.offsetHeight / 2);
        let d;
        if (tx > sx + 24) {
          const dx = Math.max(28, (tx - sx) * 0.5);
          d = `M${sx} ${sy} C${sx + dx} ${sy} ${tx - dx} ${ty} ${tx - 2} ${ty}`;
        } else {
          // target to the left / same column: loop out to the right and come back in
          const out = 46;
          d = `M${sx} ${sy} C${sx + out} ${sy} ${tx - out} ${ty - (ty > sy ? 30 : -30)} ${tx - 2} ${ty}`;
        }
        const srcKey = s.dataset.src;
        list.push({ key: srcKey, d, hot: s.closest('.is-changed, .is-new') != null });
      });
      setArrows({ w: wrap.scrollWidth, h: wrap.scrollHeight, list });
    };
    measure();

    // FLIP
    const next = new Map();
    wrap.querySelectorAll('[data-obj], [data-frame]').forEach((el) => {
      const k = el.dataset.obj ? `o${el.dataset.obj}` : `f${el.dataset.frame}`;
      const p = pos(el);
      next.set(k, p);
      const old = posRef.current.get(k);
      if (old && (old.x !== p.x || old.y !== p.y) && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.style.transition = 'none';
        el.style.transform = `translate(${old.x - p.x}px, ${old.y - p.y}px)`;
        el.getBoundingClientRect();
        el.style.transition = '';
        el.style.transform = '';
      }
    });
    posRef.current = next;

    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [ev, compact, cols]);

  const bindCls = (k) => (changes.vars.has(k) ? ' is-new' : '');

  return (
    <div className="pg-viz" ref={wrapRef}>
      <section className="pg-viz__frames">
        <h3 className="pg-viz__label">Frames</h3>
        {ev.stack.map((fr) => (
          <div key={fr.key} data-frame={fr.key} className={`pg-frame${fr.key === active ? ' is-active' : ''}`}>
            <div className="pg-frame__name">
              {fr.key === 'global' ? 'Global frame' : <><b>{fr.name}</b><span>()</span></>}
            </div>
            {fr.vars.length === 0 && !fr.ret && <div className="pg-empty">no names yet</div>}
            {fr.vars.map(([n, r]) => (
              <div key={n} className={`pg-var${bindCls(`${fr.key}:${n}`)}`}>
                <span className="pg-var__name">{n}</span>
                <span className="pg-var__val">
                  <Val r={r} src={`${fr.key}:${n}`} heap={ev.heap} compact={compact} />
                </span>
              </div>
            ))}
            {fr.ret && (
              <div className="pg-var pg-var--ret is-new">
                <span className="pg-var__name">return value</span>
                <span className="pg-var__val">
                  <Val r={fr.ret} src={`${fr.key}:#ret`} heap={ev.heap} compact={compact} />
                </span>
              </div>
            )}
          </div>
        ))}
      </section>
      <section className="pg-viz__objects">
        <h3 className="pg-viz__label">Objects</h3>
        <div className="pg-heap">
          {cols.map((col, ci) => (
            <div className="pg-heap__col" key={ci}>
              {col.map((id) => {
                const o = ev.heap[id];
                const ch = changes.objs.get(id);
                return (
                  <div key={id} data-obj={id} className={`pg-obj pg-obj--${o.k}${ch ? ` is-${ch}` : ''}`}>
                    <div className="pg-obj__type">{typeLabel(o)}</div>
                    <ObjBody id={id} o={o} heap={ev.heap} compact={compact} cells={changes.cells} />
                  </div>
                );
              })}
            </div>
          ))}
          {!cols.length && <div className="pg-empty">No objects yet</div>}
        </div>
      </section>
      <svg className="pg-arrows" width={arrows.w} height={arrows.h} aria-hidden="true">
        <defs>
          <marker id="pg-head" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" className="pg-arrowhead" />
          </marker>
          <marker id="pg-head-hot" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" className="pg-arrowhead is-hot" />
          </marker>
        </defs>
        {arrows.list.map((a) => (
          <path key={a.key} d={a.d} className={`pg-arrow${a.hot ? ' is-hot' : ''}`} markerEnd={`url(#${a.hot ? 'pg-head-hot' : 'pg-head'})`} />
        ))}
      </svg>
    </div>
  );
}
