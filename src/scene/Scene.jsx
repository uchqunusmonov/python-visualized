// <Scene> — renders a declarative isometric scene and animates between steps.
//
//   <Scene scene={step.scene} sceneKey="lesson/3" theme="light" paused={false} />
//
// When `scene` changes, items with the same id tween to their new props; new items
// rise in, removed items fade out, and the camera re-fits. The optional timeline
// loops while the step is shown. See docs/AUTHORING.md for the full API.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { P, U, C, S, fmt, pathOf, rrect, easeInOut } from './iso.js';
import { STAGE, pal, floorInkOn, contrast } from './palette.js';
import { LINK, normalize, interp, indexTimeline, applyTimeline, fitBoxOf, fitView, topOf, boundsOf, refId, anchorOf, linkPoints, placeLinkLabel, labelObstacles, linkLabelOpts, refKey, TRANSITION_MS } from './engine.js';

const fitCache = new WeakMap();
/** Text on faded / dimmed items stays at least this opaque. */
const TEXT_FLOOR = 0.55;
/** …and the fill under that text (chips, pills, cells) at least this opaque. */
const BODY_FLOOR = 0.42;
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
  const eng = useRef({ cur: new Map(), from: null, target: null, tl: null, transStart: 0, tlStart: 0, view: null, fromView: null, key: null, pausedAt: paused ? 0 : null });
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

  // A new target (another step, a lesson whose content just loaded, a theme switch) starts its
  // transition in this very render, from whatever is on screen now. (It used to start in an
  // effect, so the commit that brought the new step card still painted the previous target — an
  // empty one while a chapter loaded — and the scene only caught up on the next animation frame.)
  {
    const E = eng.current;
    if (E.target !== target || E.key !== sceneKey) {
      const now = performance.now();
      if (E.target !== target) {
        E.from = E.target ? new Map(E.cur) : null;
        E.prevItems = E.target ? E.target.items : null;
        E.fromView = E.view;
        E.target = target;
        E.tl = indexTimeline(target.timeline);
        E.transStart = now;
      }
      if (E.key !== sceneKey) {
        E.tlStart = now;
        E.key = sceneKey;
        if (E.pausedAt !== null) E.pausedAt = now;
      }
    }
  }

  useEffect(() => {
    const E = eng.current;
    const now = performance.now();
    if (paused) E.pausedAt = now;
    else if (E.pausedAt !== null) {
      E.tlStart += now - E.pausedAt;
      E.pausedAt = null;
    }
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  useEffect(() => kick(), [target, sceneKey, size, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  }, []);
  // self-healing: whenever a render still needs frames (a transition, a glide, a running
  // timeline) and no frame is scheduled, schedule one — the loop can never stall half-way
  useEffect(() => {
    if (!raf.current && animatingAt(performance.now())) kick();
  });

  function kick() {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(loop);
  }

  /** Does the scene still change at time `now` (so it needs another frame)? */
  function animatingAt(now) {
    const E = eng.current;
    const transT = reduced ? 1 : Math.min(1, (now - E.transStart) / TRANSITION_MS);
    const tl = E.target?.timeline;
    return transT < 1 || now < (E.glideUntil || 0) || !!(tl && !reduced && E.pausedAt === null && (tl.loop || now - E.tlStart < tl.duration));
  }

  function loop() {
    raf.current = 0;
    setTick((t) => (t + 1) % 1e9);
    if (animatingAt(performance.now())) raf.current = requestAnimationFrame(loop);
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
  // anchors in move paths resolve against the other items as the timeline has them right now
  const dyn = new Map();
  const dynLookup = {
    get(id) {
      if (!dyn.has(id)) {
        const it = T.items.get(id);
        dyn.set(id, it ? { it, props: applyTimeline(it.props, E.tl?.get(id), tlTime, theme) } : undefined);
      }
      return dyn.get(id);
    },
  };
  const resolve = (ref) => anchorOf(ref, dynLookup);
  for (const it of T.items.values()) {
    const goal = applyTimeline(it.props, E.tl?.get(it.id), tlTime, theme, resolve);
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
  let panels = null;
  const ctx = {
    theme,
    stage,
    topOf: (id) => {
      const f = lookup.get(id);
      return f ? topOf(f.it, f.props) : null;
    },
    get: (id) => lookup.get(id),
    lookup,
    /**
     * Ink for small text painted flat at world point (x, y, z): on the bare floor the stage's
     * floor ink; on top of a raised surface (a slab, a tray, a box…) an ink that contrasts with
     * that surface's top color — light slabs stay light in the dark theme.
     */
    floorInk: (x, y, z, selfId) => surfaceInk(x, y, z, selfId, frame, stage),
    refKey,
    /** Screen boxes link labels keep clear of (upright panels, diamond pills). */
    panels: () => (panels ??= labelObstacles(frame, movingIds(E.tl))),
    /** World point of a reference: 'id' (top centre), [x,y,z], or { id, cell|line|layer|node|row|col }. */
    anchor: (ref) => anchorOf(ref, lookup),
    /**
     * Where a tag's string / a bubble's leader ends: like `anchor`, but a plain id of an item
     * that names its own aim point (a whole `cells` row → its back edge, not a cell's text).
     */
    aim: (ref) => {
      const f = typeof ref === 'string' ? lookup.get(ref) : null;
      return (f && f.it.prim.aim?.(f.props)) || anchorOf(ref, lookup);
    },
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

  placeUpright(frame);

  const gridW = 2 * C * U, gridH = U;

  return (
    <div ref={wrapRef} className={`pv-scene ${className}`} data-scene={sceneKey} data-settled={e >= 1 ? 'true' : 'false'}>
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
        {frame.flatMap((f, i) => {
          const out = [<Entity key={f.it.id} it={f.it} props={f.props} ctx={ctx} />];
          // a link drawn above the items (it attaches to a cell, a row, a line…) must not cross
          // out their text: the text of every earlier item it runs over is drawn again on top
          if (f.it.type === '__link' && f.it.layer > 0) {
            for (const g of textUnder(f, frame.slice(0, i), lookup)) out.push(<Entity key={`t:${f.it.id}:${g.it.id}`} it={g.it} props={g.props} ctx={ctx} textOnly />);
          }
          return out;
        })}
        {frame.map(({ it, props }) =>
          it.prim.overlay ? <Entity key={'o:' + it.id} it={it} props={props} ctx={ctx} overlay /> : null,
        )}
      </svg>
    </div>
  );
}

/** Screen bbox of an entry (its projected bounds and / or its screen box). */
function screenRect(it, props) {
  const sb = it.prim.screenBox?.(props);
  if (sb && it.prim.fitByScreen) return sb;
  const b = boundsOf(it, props);
  let r = sb ? [...sb] : null;
  if (b) {
    for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) {
      const [sx, sy] = P(x, y, z);
      r = r ? [Math.min(r[0], sx), Math.min(r[1], sy), Math.max(r[2], sx), Math.max(r[3], sy)] : [sx, sy, sx, sy];
    }
  }
  return r;
}

/**
 * Upright pills (billboard chips) are drawn right after the last item that is behind them on
 * screen — the item they stand on, and anything whose footprint centre lies further back —
 * and before items in front of them. (The plain z-then-depth order drew a pill on the floor
 * under a panel standing on a box behind it, and a pill on a slab over the slab in front.)
 */
function placeUpright(frame) {
  const pills = frame.filter((f) => f.it.prim.upright?.(f.props));
  for (const pill of pills) {
    const [px, py, pz] = [pill.props.at?.[0] ?? 0, pill.props.at?.[1] ?? 0, pill.props.at?.[2] ?? 0];
    const pr = screenRect(pill.it, pill.props);
    if (!pr) continue;
    const i0 = frame.indexOf(pill);
    frame.splice(i0, 1);
    let lastBehind = -1, firstFront = -1;
    frame.forEach((f, i) => {
      if (f.it.layer !== pill.it.layer || f.it.type === '__link') return;
      const b = boundsOf(f.it, f.props);
      if (!b) return;
      const r = screenRect(f.it, f.props);
      if (!r || r[0] >= pr[2] || r[2] <= pr[0] || r[1] >= pr[3] || r[3] <= pr[1]) return;
      const under = px >= b[0] - 0.02 && px <= b[3] + 0.02 && py >= b[1] - 0.02 && py <= b[4] + 0.02 && b[5] <= pz + 0.06;
      const depth = (b[0] + b[3]) / 2 + (b[1] + b[4]) / 2;
      if (under || depth <= px + py) lastBehind = i;
      else if (firstFront < 0) firstFront = i;
    });
    let at = i0;
    if (lastBehind >= 0 || firstFront >= 0) at = lastBehind >= 0 ? lastBehind + 1 : firstFront;
    frame.splice(Math.min(at, frame.length), 0, pill);
  }
}

/** Earlier entries (drawn before link entry `f`) whose screen box the link's polyline crosses. */
function textUnder(f, earlier, lookup) {
  const pts = linkPoints(f.props, lookup);
  if (!pts) return [];
  const sp = pts.map((q) => P(...q));
  const hits = (r) => {
    for (let k = 1; k < sp.length; k++) {
      const [ax, ay] = sp[k - 1], [bx, by] = sp[k];
      // sample the segment: cheap and plenty for boxes tens of px wide
      const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 6));
      for (let j = 0; j <= n; j++) {
        const x = ax + ((bx - ax) * j) / n, y = ay + ((by - ay) * j) / n;
        if (x > r[0] && x < r[2] && y > r[1] && y < r[3]) return true;
      }
    }
    return false;
  };
  return earlier.filter((g) => g.it.type !== '__link' && g.it.type !== 'zone' && (() => {
    const r = screenRect(g.it, g.props);
    return r && hits(r);
  })());
}

const movingCache = new WeakMap();
/** Ids of items the timeline moves (link labels don't dodge them, or they would hop around). */
function movingIds(tl) {
  if (!tl) return null;
  let m = movingCache.get(tl);
  if (!m) {
    m = new Set();
    for (const [id, tracks] of tl) if (tracks.has('at')) m.add(id);
    movingCache.set(tl, m);
  }
  return m;
}

const SURFACES = new Set(['slab', 'box', 'machine', 'disk', 'stack', 'chip']);
function surfaceInk(x, y, z, selfId, frame, stage) {
  if (!(z > 0.03)) return stage.floorInk;
  let best = null;
  for (const { it, props } of frame) {
    if (it.id === selfId || !SURFACES.has(it.type) || !props.color || typeof props.color !== 'object') continue;
    const b = boundsOf(it, props);
    if (!b || Math.abs(b[5] - z) > 0.12) continue;
    if (x < b[0] - 0.05 || x > b[3] + 0.05 || y < b[1] - 0.05 || y > b[4] + 0.05) continue;
    if (!best || b[5] > best.z) best = { z: b[5], fill: props.color.top };
  }
  return best && contrast(best.fill, stage.floorInk) < 3 ? floorInkOn(best.fill) : stage.floorInk;
}

/** How visible a link end is: hidden / fading items count fully, faint ones only partly. */
function endVis(ref, ctx) {
  const id = refId(ref);
  if (!id) return 1;
  const f = ctx.get(id);
  if (!f) return 0;
  const p = f.props;
  return (p._vis ?? 1) * Math.min(p._in ?? 1, p._out ?? 1) * Math.min(1, (p.opacity ?? 1) / 0.5);
}

function Entity({ it, props, ctx, overlay = false, textOnly = false }) {
  const inF = props._in ?? 1;
  const outF = props._out ?? 1;
  // `base` is how faded the item is by design (opacity, focus dimming). Dimming an item that is
  // already faded does not fade it much further (0.35 × 0.5 used to leave 0.17: gone in dark mode).
  const op0 = props.opacity ?? 1, dim0 = props._dim ?? 1;
  let base = op0 < 1 && dim0 < 1 ? Math.max(op0 * dim0, Math.min(op0, dim0) * 0.75) : op0 * dim0;
  // items whose text sits on their own fill (chips, pills, cells, boxes…) keep that fill visible
  // enough for their text to read when they are dimmed (or faded on the dark stage): the text's
  // ink was picked for that fill, so the text alone would vanish against a dark floor
  if (it.prim.inkOnBody && base >= 0.12 && base < BODY_FLOOR && (dim0 < 1 || ctx.theme === 'dark')) base = BODY_FLOOR;
  // `trans` is the item's fade in / out
  let trans = (props._vis ?? 1) * Math.min(inF, outF);
  // a link fades with its endpoints (an end that is hidden or fading out takes the link along)
  if (it.type === '__link') trans *= Math.min(endVis(props.from, ctx), endVis(props.to, ctx));
  let op = base * trans;
  if (op <= 0.003) return null;
  // faded items keep their faded look, but their text never drops below TEXT_FLOOR
  const lift = it.type !== '__link' && base >= 0.12 && base < TEXT_FLOOR;
  if (lift && overlay) op = TEXT_FLOOR * trans; // overlays are titles and labels: text only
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
  if (textOnly) {
    return (
      <g className="pv-ent pv-textonly" aria-hidden="true" opacity={fmt(lift ? TEXT_FLOOR * trans : op)} transform={inF < 1 ? `translate(0,${fmt((1 - inF) * 18)})` : undefined}>
        {body}
      </g>
    );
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
  if (lift && !overlay) {
    const extra = (TEXT_FLOOR - base) / (1 - base);
    return (
      <g className="pv-ent" data-id={it.id} opacity={fmt(blink ? trans * 0.25 : trans)} transform={transform}>
        <g opacity={fmt(base)}>
          {ring}
          {body}
        </g>
        <g className="pv-textonly" opacity={fmt(extra)} aria-hidden="true">
          {body}
        </g>
      </g>
    );
  }
  return (
    <g className="pv-ent" data-id={it.id} opacity={fmt(blink ? op * 0.25 : op)} transform={transform}>
      {ring}
      {body}
    </g>
  );
}

/* ───────────── links ───────────── */
function linkLabel(p, ctx) {
  if (!p.label) return null;
  const pts = linkPoints(p, ctx.lookup);
  const spot = placeLinkLabel(p.label, pts, ctx.panels(), linkLabelOpts(p));
  if (!spot) return null;
  const st = ctx.stage;
  return (
    <text x={spot.x} y={spot.y} fontSize={12} fontWeight={700} fill={st.floorInk} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={st.halo} strokeWidth={4} strokeLinejoin="round">
      {p.label}
    </text>
  );
}
LINK.overlay = linkLabel;

function Link({ p, ctx }) {
  const pts = linkPoints(p, ctx.lookup);
  if (!pts) return null;
  const sp = pts.map((q) => P(...q));
  const d = pathOf(sp, false);
  const st = ctx.stage;
  const color = p.color ? p.color.deep : null;
  const marker = p.arrow && p.kind === 'pipe' ? 'url(#pv-arrow-wire)' : undefined;
  // arrowheads are drawn (not SVG markers) so they take the link's own color, whatever it is
  let head = null;
  if (p.arrow && p.kind !== 'pipe') {
    const [bx, by] = sp[sp.length - 1];
    let k = sp.length - 2;
    while (k > 0 && Math.hypot(bx - sp[k][0], by - sp[k][1]) < 0.5) k--;
    const [ax, ay] = sp[k];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len, uy = (by - ay) / len;
    const tx = bx + ux * 2.5, ty = by + uy * 2.5, L = 11.3, W = 5;
    const qx = tx - ux * L, qy = ty - uy * L;
    head = <path d={`M${fmt(tx)} ${fmt(ty)}L${fmt(qx - uy * W)} ${fmt(qy + ux * W)}L${fmt(qx + uy * W)} ${fmt(qy - ux * W)}Z`} fill={color || (p.kind === 'flow' ? st.link : st.link)} />;
  }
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
          <path d={d} stroke={color || st.link} strokeWidth={1.8} strokeDasharray="1.5 6" />
          <path className="pv-flow" d={d} stroke={color || '#c46c48'} strokeWidth={5.5} strokeDasharray="0.1 22" />
          {head}
        </g>
      );
      break;
    case 'dashed':
      body = (
        <g>
          <path className="pv-dash" d={d} fill="none" stroke={color || st.link} strokeWidth={1.8} strokeDasharray="7 6" strokeLinecap="round" />
          {head}
        </g>
      );
      break;
    default:
      body = (
        <g>
          <path d={d} fill="none" stroke={color || st.link} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          {head}
        </g>
      );
  }
  return body;

}

export { pal };
