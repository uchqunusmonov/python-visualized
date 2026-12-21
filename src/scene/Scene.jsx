// <Scene> — renders a declarative isometric scene and animates between steps.
//
//   <Scene scene={step.scene} sceneKey="lesson/3" theme="light" paused={false} />
//
// When `scene` changes, items with the same id tween to their new props; new items
// rise in, removed items fade out, and the camera re-fits. The optional timeline
// loops while the step is shown. See docs/AUTHORING.md for the full API.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { P, U, C, S, fmt, pathOf, rrect, easeInOut } from './iso.js';
import { STAGE, pal } from './palette.js';
import { LINK, normalize, interp, indexTimeline, applyTimeline, fitBoxOf, fitView, topOf, boundsOf, refId, TRANSITION_MS } from './engine.js';

const fitCache = new WeakMap();
const GLIDE_MS = 520;

function useReducedMotion() {
  const [r, setR] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setR(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return r;
}

const lerpView = (a, b, e) => (a ? a.map((v, i) => v + (b[i] - v) * e) : b);

export default function Scene({ scene, sceneKey, theme = 'light', paused = false, className = '', fit = true }) {
  const wrapRef = useRef(null);
  const [size, setSize] = useState({ w: 800, h: 500 });
  const reduced = useReducedMotion();
  const [, setTick] = useState(0);
  const eng = useRef({ cur: new Map(), from: null, target: null, tl: null, transStart: 0, tlStart: 0, view: null, fromView: null, key: null, pausedAt: null });
  const raf = useRef(0);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      setSize((s) => (Math.abs(s.w - r.width) < 1 && Math.abs(s.h - r.height) < 1 ? s : { w: r.width, h: r.height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const target = useMemo(() => normalize(scene, theme), [scene, theme]);

  // a new target → start a transition from whatever is on screen now
  useEffect(() => {
    const E = eng.current;
    const now = performance.now();
    E.from = E.target ? new Map(E.cur) : null;
    E.prevItems = E.target ? E.target.items : null;
    E.fromView = E.view;
    E.target = target;
    E.tl = indexTimeline(target.timeline);
    E.transStart = now;
    if (E.key !== sceneKey) {
      E.tlStart = now;
      E.key = sceneKey;
    }
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, sceneKey]);

  useEffect(() => {
    const E = eng.current;
    const now = performance.now();
    if (paused) E.pausedAt = now;
    else if (E.pausedAt) {
      E.tlStart += now - E.pausedAt;
      E.pausedAt = null;
    }
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  useEffect(() => kick(), [size, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function kick() {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(loop);
  }

  function loop() {
    const E = eng.current;
    const now = performance.now();
    const transT = reduced ? 1 : Math.min(1, (now - E.transStart) / TRANSITION_MS);
    const tl = E.target?.timeline;
    const animating = transT < 1 || now < (E.glideUntil || 0) || (tl && !reduced && !paused && (tl.loop || now - E.tlStart < tl.duration));
    setTick((t) => (t + 1) % 1e9);
    if (animating) raf.current = requestAnimationFrame(loop);
  }

  // ── compute this frame ──
  const E = eng.current;
  const now = performance.now();
  const T = E.target || target;
  const e = reduced ? 1 : easeInOut(Math.min(1, (now - E.transStart) / TRANSITION_MS));
  let tlTime = 0;
  if (T.timeline) {
    const tl = T.timeline;
    const elapsed = (E.pausedAt ?? now) - E.tlStart;
    tlTime = reduced ? tl.duration - 1 : tl.loop ? elapsed % tl.duration : Math.min(elapsed, tl.duration);
  }

  const frame = [];
  const cur = new Map();
  for (const it of T.items.values()) {
    const goal = applyTimeline(it.props, E.tl?.get(it.id), tlTime, theme);
    const prev = E.from?.get(it.id);
    let props;
    if (prev && prev.type === it.type) props = interp(prev, goal, e);
    else props = { ...goal, _in: E.from ? e : 1 };
    cur.set(it.id, props);
    frame.push({ it, props });
  }
  if (E.from && e < 1) {
    for (const [id, props] of E.from) {
      if (T.items.has(id)) continue;
      const it = E.prevItems?.get(id);
      if (it) frame.push({ it, props: { ...props, _out: 1 - e } });
    }
  }
  E.cur = cur;

  let fitted = fitCache.get(T);
  if (!fitted) {
    fitted = fitBoxOf(T, E.target === T ? E.tl : indexTimeline(T.timeline), theme);
    fitCache.set(T, fitted);
  }
  const cam = fitted.moving && T.camera.pad === undefined ? { ...T.camera, pad: 46 } : T.camera;
  const goalView = fitView(fitted.box, size, cam);
  const view = fit ? lerpView(E.fromView, goalView, e) : goalView;
  E.view = view;

  const stage = STAGE[theme] || STAGE.light;
  const lookup = new Map(frame.map((f) => [f.it.id, f]));
  if (!E.glides) E.glides = new Map();
  const ctx = {
    theme,
    stage,
    topOf: (id) => {
      const f = lookup.get(id);
      return f ? topOf(f.it, f.props) : null;
    },
    get: (id) => lookup.get(id),
    /** World point of a reference: 'id' (top centre), [x,y,z], or { id, cell|line|layer|node|row|col }. */
    anchor: (ref) => anchorOf(ref, lookup),
    /**
     * Smoothly glide a point when what it points at changes (tags re-pointing, bubbles…):
     * `key` identifies the current target; when it changes, the point eases from where it was.
     */
    glide: (id, key, pt) => {
      if (!pt) return pt;
      const g = E.glides.get(id);
      if (reduced || !g) {
        E.glides.set(id, { key, from: pt, to: pt, start: 0, last: pt });
        return pt;
      }
      if (g.key !== key) {
        g.from = g.last;
        g.key = key;
        g.start = now;
        E.glideUntil = now + GLIDE_MS + 40;
        kick();
      }
      const k = Math.min(1, (now - g.start) / GLIDE_MS);
      const out = k >= 1 ? pt : g.from.map((v, i) => v + (pt[i] - v) * easeInOut(k));
      g.last = out;
      return out;
    },
  };

  frame.sort((a, b) => {
    if (a.it.layer !== b.it.layer) return a.it.layer - b.it.layer;
    const ba = boundsOf(a.it, a.props), bb = boundsOf(b.it, b.props);
    if (!ba || !bb) return 0;
    const za = Math.round(ba[2] * 20), zb = Math.round(bb[2] * 20);
    if (za !== zb) return za - zb;
    return ba[0] + ba[3] + ba[1] + ba[4] - (bb[0] + bb[3] + bb[1] + bb[4]);
  });

  const gridW = 2 * C * U, gridH = U;

  return (
    <div ref={wrapRef} className={`pv-scene ${className}`}>
      <svg className="pv-svg" viewBox={view.map(fmt).join(' ')} preserveAspectRatio="xMidYMid meet" role="img" aria-label={scene?.alt || 'Animated diagram'}>
        <defs>
          <pattern id="pv-grid" patternUnits="userSpaceOnUse" width={gridW} height={gridH} x={-gridW / 2} y={0}>
            <path d={`M0 ${gridH / 2}L${gridW / 2} 0L${gridW} ${gridH / 2}L${gridW / 2} ${gridH}Z`} fill="none" stroke={stage.grid} strokeWidth={1} />
          </pattern>
          <filter id="pv-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id="pv-lift" x="-20%" y="-30%" width="140%" height="190%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#783c1e" floodOpacity="0.16" />
          </filter>
          <marker id="pv-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1L9 5L0 9Z" fill={stage.link} />
          </marker>
          <marker id="pv-arrow-accent" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1L9 5L0 9Z" fill="#c46c48" />
          </marker>
          <marker id="pv-arrow-wire" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10Z" fill={stage.wire[0]} />
          </marker>
        </defs>
        <rect className="pv-grid" x={view[0] - gridW} y={view[1] - gridH} width={view[2] + gridW * 2} height={view[3] + gridH * 2} fill="url(#pv-grid)" />
        {frame.map(({ it, props }) => (
          <Entity key={it.id} it={it} props={props} ctx={ctx} />
        ))}
        {frame.map(({ it, props }) =>
          it.prim.overlay ? <Entity key={'o:' + it.id} it={it} props={props} ctx={ctx} overlay /> : null,
        )}
      </svg>
    </div>
  );
}

function Entity({ it, props, ctx, overlay = false }) {
  const inF = props._in ?? 1;
  const outF = props._out ?? 1;
  const op = (props.opacity ?? 1) * (props._vis ?? 1) * Math.min(inF, outF) * (props._dim ?? 1);
  if (op <= 0.003) return null;
  const pulse = props._pulse || 0;
  const blink = props._blink || 0;
  let body;
  try {
    if (overlay) body = it.prim.overlay(props, ctx);
    else body = it.type === '__link' ? <Link p={props} ctx={ctx} /> : it.prim.render(props, ctx);
    if (!body) return null;
  } catch (err) {
    console.error(`[scene] failed to render "${it.id}"`, err);
    return null;
  }
  const b = it.type !== '__link' ? boundsOf(it, props) : null;
  let transform;
  if (inF < 1) transform = `translate(0,${fmt((1 - inF) * 18)})`;
  let ring = null;
  if (b && overlay && pulse > 0) {
    const [sx, sy] = P((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2);
    const s = 1 + pulse * 0.06;
    transform = `${transform || ''} translate(${fmt(sx)},${fmt(sy)}) scale(${fmt(s)}) translate(${fmt(-sx)},${fmt(-sy)})`;
  }
  if (b && !overlay && !it.prim.noRing && (pulse > 0 || (props._focus || 0) > 0.01)) {
    const cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2;
    if (pulse > 0) {
      const [sx, sy] = P(cx, cy, (b[2] + b[5]) / 2);
      const s = 1 + pulse * 0.06;
      transform = `${transform || ''} translate(${fmt(sx)},${fmt(sy)}) scale(${fmt(s)}) translate(${fmt(-sx)},${fmt(-sy)})`;
    }
    const w = b[3] - b[0], d = b[4] - b[1];
    if (w > 0.05 || d > 0.05) {
      const foot = (it.prim.ringFoot?.(props) || rrect(cx, cy, w + 0.55, d + 0.55, 0.35, 5)).map((q) => P(q[0], q[1], b[2]));
      ring = (
        <g>
          {(props._focus || 0) > 0.01 && (
            <path className="pv-ring" d={pathOf(foot)} fill={ctx.stage.glow} fillOpacity={0.1 * props._focus} stroke={ctx.stage.glow} strokeWidth={2.4} strokeOpacity={props._focus} strokeLinejoin="round" />
          )}
          {pulse > 0 && <path d={pathOf(foot)} fill="none" stroke={ctx.stage.glow} strokeWidth={2.2} opacity={pulse} strokeLinejoin="round" />}
        </g>
      );
    }
  }
  return (
    <g className="pv-ent" data-id={it.id} opacity={fmt(blink ? op * 0.25 : op)} transform={transform}>
      {ring}
      {body}
    </g>
  );
}

/* ───────────── links ───────────── */
function clipToPoly(a, b, poly, pad) {
  // where the ray a→b (world xy) leaves the convex polygon around a, plus `pad` cells
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const ex = q[0] - p[0], ey = q[1] - p[1];
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((p[0] - a[0]) * ey - (p[1] - a[1]) * ex) / den;
    const u = ((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / den;
    if (t >= 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.min(best, t);
  }
  if (!isFinite(best)) return a;
  const t = Math.min(1, best + pad / len);
  return [a[0] + dx * t, a[1] + dy * t, a[2] + (b[2] - a[2]) * t];
}

function clipToBox(a, b, box, pad = 0.12) {
  // returns the point where segment a→b (world xy) leaves the footprint box around a
  if (!box) return a;
  const [x0, y0, , x1, y1] = box;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let t = 0;
  const cands = [];
  if (dx) cands.push(((dx > 0 ? x1 + pad : x0 - pad) - a[0]) / dx);
  if (dy) cands.push(((dy > 0 ? y1 + pad : y0 - pad) - a[1]) / dy);
  t = Math.min(...cands.filter((c) => c >= 0), 1);
  if (!isFinite(t)) t = 0;
  return [a[0] + dx * t, a[1] + dy * t, a[2] + (b[2] - a[2]) * t];
}

/** Resolve an item reference to a world point (see ctx.anchor). */
function anchorOf(ref, lookup) {
  if (!ref) return null;
  if (Array.isArray(ref)) return [ref[0], ref[1], ref[2] ?? 0];
  const id = refId(ref);
  const f = lookup.get(id);
  if (!f) return null;
  if (typeof ref === 'object' && f.it.prim.anchor) {
    const pt = f.it.prim.anchor(f.props, ref);
    if (pt) return pt;
  }
  return topOf(f.it, f.props);
}

function endpoint(ref, ctx, z) {
  if (Array.isArray(ref)) return { pt: [ref[0], ref[1], ref[2] ?? z], box: null };
  if (ref && typeof ref === 'object') {
    const pt = ctx.anchor(ref);
    return pt ? { pt, box: null } : null;
  }
  const f = ctx.get(ref);
  if (!f) return null;
  const b = boundsOf(f.it, f.props);
  if (!b) return { pt: f.props.at || [0, 0, z], box: null };
  return { pt: [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2] + z], box: b, poly: f.it.prim.footPoly?.(f.props) };
}

function linkPoints(p, ctx) {
  const A = endpoint(p.from, ctx, p.z), B = endpoint(p.to, ctx, p.z);
  if (!A || !B) return null;
  let pts;
  if (Array.isArray(p.via) && p.via.length) pts = [A.pt, ...p.via.map((q) => [q[0], q[1], q[2] ?? p.z]), B.pt];
  else if (p.route === 'xy') pts = [A.pt, [B.pt[0], A.pt[1], A.pt[2]], B.pt];
  else if (p.route === 'yx') pts = [A.pt, [A.pt[0], B.pt[1], A.pt[2]], B.pt];
  else pts = [A.pt, B.pt];
  pts = pts.filter((q, i) => i === 0 || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 0.01);
  if (pts.length < 2) return null;
  const clip = (E, a, b, pad) => (E.poly ? clipToPoly(a, b, E.poly, pad) : clipToBox(a, b, E.box, pad));
  pts[0] = clip(A, pts[0], pts[1], 0.12);
  const n = pts.length;
  pts[n - 1] = clip(B, pts[n - 1], pts[n - 2], p.arrow ? 0.22 : 0.12);
  return pts;
}

function linkLabel(p, ctx) {
  if (!p.label) return null;
  const pts = linkPoints(p, ctx);
  if (!pts) return null;
  const st = ctx.stage;
  const mid = pts.length % 2 === 1 ? pts[(pts.length - 1) / 2] : pts[pts.length / 2 - 1].map((v, i) => (v + pts[pts.length / 2][i]) / 2);
  const [sx, sy] = P(...mid);
  return (
    <text x={sx} y={sy - 12} fontSize={12} fontWeight={700} fill={st.floorInk} textAnchor="middle" paintOrder="stroke" stroke={st.halo} strokeWidth={4} strokeLinejoin="round">
      {p.label}
    </text>
  );
}
LINK.overlay = linkLabel;

function Link({ p, ctx }) {
  const pts = linkPoints(p, ctx);
  if (!pts) return null;
  const d = pathOf(pts.map((q) => P(...q)), false);
  const st = ctx.stage;
  const color = p.color ? p.color.deep : null;
  const marker = p.arrow ? (p.kind === 'pipe' ? 'url(#pv-arrow-wire)' : color ? 'url(#pv-arrow-accent)' : 'url(#pv-arrow)') : undefined;
  let body;
  switch (p.kind) {
    case 'pipe':
      body = (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={d} stroke={st.wire[0]} strokeWidth={7.5} />
          <path d={d} stroke={st.wire[1]} strokeWidth={5} markerEnd={marker} />
          <path d={d} stroke={st.wire[2]} strokeWidth={1.4} />
          {p.flow !== false && <path className="pv-flow" d={d} stroke="#fff6ee" strokeWidth={3.4} strokeDasharray="0.1 22" />}
        </g>
      );
      break;
    case 'flow':
      body = (
        <g strokeLinecap="round" fill="none">
          <path d={d} stroke={color || st.link} strokeWidth={1.8} strokeDasharray="1.5 6" markerEnd={marker} />
          <path className="pv-flow" d={d} stroke={color || '#c46c48'} strokeWidth={5.5} strokeDasharray="0.1 22" />
        </g>
      );
      break;
    case 'dashed':
      body = <path className="pv-dash" d={d} fill="none" stroke={color || st.link} strokeWidth={1.8} strokeDasharray="7 6" strokeLinecap="round" markerEnd={marker} />;
      break;
    default:
      body = <path d={d} fill="none" stroke={color || st.link} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" markerEnd={marker} />;
  }
  return body;

}

export { pal };
