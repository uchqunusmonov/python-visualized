// Scene engine: turns a declarative scene spec into per-frame render data.
//  - normalize(): fill defaults, resolve colors, turn links into items
//  - interp():    deep tween between two prop sets (numbers, #hex colors, arrays, objects)
//  - timeline:    pure function of time → prop overrides for each item
//  - viewOf():    bounding box of the scene in screen units (for the camera)
import { P, mixHex, parseHex, easeInOut, easeOut, U } from './iso.js';
import { pal } from './palette.js';
import { REGISTRY, resolveType } from './primitives/index.js';

export const TRANSITION_MS = 680;
const DIM = 0.5;

const v3 = (a) => (Array.isArray(a) ? [a[0] ?? 0, a[1] ?? 0, a[2] ?? 0] : a);

/** Id of an item reference: 'id', { id, cell|line|layer|node|row }, or a point (→ null). */
export const refId = (ref) => (typeof ref === 'string' ? ref : ref && !Array.isArray(ref) && typeof ref === 'object' ? ref.id ?? null : null);

export const LINK = {
  layer: -1.5,
  defaults: { kind: 'line', route: 'direct', z: 0.18, arrow: false },
  bounds: () => null,
  overlay: null, // set by Scene.jsx (needs the frame to find endpoints)
};

/** Normalize a step's scene into { items: Map, order: [], focus: Set, timeline, camera }. */
export function normalize(scene, theme) {
  const items = new Map();
  const focus = new Set(scene?.focus || []);
  const add = (raw, isLink) => {
    const type = isLink ? '__link' : resolveType(raw.type);
    const prim = isLink ? LINK : REGISTRY[type];
    if (!prim) {
      console.warn(`[scene] unknown primitive type "${raw.type}"`);
      return;
    }
    const id = raw.id ?? (isLink ? `link:${raw.from}->${raw.to}` : `${type}:${items.size}`);
    const props = { ...prim.defaults, ...raw, type };
    if (props.at) props.at = v3(props.at);
    if (props.from && Array.isArray(props.from)) props.from = v3(props.from);
    if (props.to && Array.isArray(props.to)) props.to = v3(props.to);
    if (props.color !== undefined || prim.defaults?.color) props.color = pal(props.color ?? prim.defaults.color, theme);
    if (props.opacity === undefined) props.opacity = 1;
    props._vis = 1;
    // links whose ends attach to a sub-part (a cell, a code line…) are drawn above the items
    const anchored = isLink && [raw.from, raw.to].some((r) => r && typeof r === 'object' && !Array.isArray(r));
    items.set(id, { id, type, prim, layer: raw.layer ?? (anchored ? 5 : prim.layer ?? 0), props });
  };
  (scene?.items || []).forEach((r) => add(r, false));
  (scene?.links || []).forEach((r) => add(r, true));

  // focus → dim / glow factors (tweenable numbers)
  for (const it of items.values()) {
    const p = it.props;
    let lit = !focus.size || focus.has(it.id) || p.dim === false || it.layer >= 20;
    if (it.type === '__link') lit = lit || focus.has(refId(p.from)) || focus.has(refId(p.to));
    if (it.type === 'tag' || it.type === 'bubble') lit = lit || focus.has(refId(p.to));
    p._dim = lit ? 1 : DIM;
    p._focus = focus.has(it.id) && it.type !== '__link' ? 1 : 0;
  }

  let timeline = scene?.timeline || null;
  if (Array.isArray(timeline)) timeline = { tracks: timeline };
  if (timeline) {
    const tracks = (timeline.tracks || []).map((t) => ({ ...t, at: t.at ?? 0, dur: t.dur ?? defaultDur(t.do) }));
    const end = tracks.reduce((m, t) => Math.max(m, t.at + t.dur), 0);
    timeline = { loop: timeline.loop !== false, duration: timeline.duration ?? end + 1400, tracks };
  }
  return { items, focus, timeline, camera: scene?.camera || {} };
}

function defaultDur(op) {
  return { show: 350, hide: 350, pulse: 650, blink: 900, type: 1200, steps: 1600, set: 0 }[op] ?? 700;
}

/* ───────────── interpolation ───────────── */
export function interp(a, b, e) {
  if (e >= 1 || a === undefined) return b;
  if (e <= 0 && b !== undefined && typeof b !== 'object') return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * e;
  if (typeof a === 'string' && typeof b === 'string') {
    if (a === b) return b;
    return parseHex(a) && parseHex(b) ? mixHex(a, b, e) : b;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a === b) return b;
    const out = b.map((v, i) => (i < a.length ? interp(a[i], v, e) : v));
    if (a.length !== b.length) {
      out._from = Math.min(a.length, b.length);
      out._e = e;
      if (a.length > b.length) out._gone = a.slice(b.length);
    }
    return out;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    if ('id' in b) return b; // anchors ({ id, cell … }) are discrete; tags/bubbles glide instead
    const out = {};
    for (const k of Object.keys(b)) out[k] = interp(a[k], b[k], e);
    return out;
  }
  return b;
}

/* ───────────── timeline ───────────── */
// show/hide drive a separate visibility factor (_vis), so they work whatever the item's
// base opacity is (an item with `opacity: 0` + a `show` track appears at full opacity).
const propOf = (tr) =>
  (tr.do === 'show' || tr.do === 'hide' ? '_vis' : null) ??
  tr.prop ?? { move: 'at', count: 'text', type: 'typing', pulse: '_pulse', blink: '_blink' }[tr.do];

/** Resolve palette names for color props set by `steps` / `set` tracks. */
const colorVal = (prop, v, theme) => (prop === 'color' && v !== undefined && v !== null ? pal(v, theme) : v);

function along(path, f) {
  const pts = path.map(v3);
  if (pts.length === 1) return pts[0];
  const seg = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    seg.push(l);
    total += l;
  }
  let d = f * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? Math.min(1, d / seg[i]) : 1;
      return pts[i].map((v, k) => v + (pts[i + 1][k] - v) * t);
    }
    d -= seg[i];
  }
  return pts[pts.length - 1];
}

const EASES = { linear: (t) => t, inOut: easeInOut, out: easeOut, in: (t) => t * t * t };

function trackValue(tr, t, base, theme) {
  const raw = Math.max(0, Math.min(1, (t - tr.at) / (tr.dur || 1)));
  const f = (EASES[tr.ease] || (tr.do === 'type' ? EASES.linear : EASES.inOut))(raw);
  switch (tr.do) {
    case 'move':
      return along(tr.path, f);
    case 'tween': {
      let from = tr.from ?? base;
      let to = tr.to;
      if (tr.prop === 'color') {
        from = pal(from, theme);
        to = pal(to, theme);
      }
      if (Array.isArray(to) && to.length <= 3 && typeof to[0] === 'number' && tr.prop === 'at') to = v3(to);
      return interp(from, to, f);
    }
    case 'steps': {
      const n = tr.values.length;
      const idx = Math.min(n - 1, Math.floor(raw * n));
      const v = colorVal(tr.prop, tr.values[idx], theme);
      // arrays/objects (stack layers, table rows…) blend in briefly so additions animate
      if (idx > 0 && v && typeof v === 'object' && t >= tr.at && t <= tr.at + tr.dur) {
        const into = t - tr.at - (idx * tr.dur) / n;
        const blend = tr.blend ?? 320;
        if (into < blend) return interp(colorVal(tr.prop, tr.values[idx - 1], theme), v, easeOut(Math.max(0, into) / blend));
      }
      return v;
    }
    case 'set':
      return colorVal(tr.prop, tr.value, theme);
    case 'count': {
      const from = tr.from ?? 0;
      const n = from + (tr.to - from) * f;
      const s = n.toFixed(tr.decimals ?? 0);
      return (tr.format ?? '{n}').replace('{n}', s);
    }
    case 'type':
      return String(tr.text).slice(0, Math.round(String(tr.text).length * raw));
    case 'show':
      return f;
    case 'hide':
      return 1 - f;
    case 'pulse':
      return t >= tr.at && t <= tr.at + tr.dur ? Math.sin(Math.PI * raw) : 0;
    case 'blink': {
      if (t < tr.at || t > tr.at + tr.dur) return 0;
      const times = tr.times ?? 3;
      return Math.floor(raw * times * 2) % 2 === 0 ? 1 : 0;
    }
    default:
      return base;
  }
}

/** Group tracks by target + prop once per normalized scene. */
export function indexTimeline(timeline) {
  const byTarget = new Map();
  if (!timeline) return byTarget;
  for (const tr of timeline.tracks) {
    if (!tr.target) continue;
    const prop = propOf(tr);
    if (!byTarget.has(tr.target)) byTarget.set(tr.target, new Map());
    const m = byTarget.get(tr.target);
    if (!m.has(prop)) m.set(prop, []);
    m.get(prop).push(tr);
  }
  for (const m of byTarget.values()) for (const list of m.values()) list.sort((a, b) => a.at - b.at);
  return byTarget;
}

/** Props of one item at timeline time t. */
export function applyTimeline(props, tracksByProp, t, theme) {
  if (!tracksByProp) return props;
  const out = { ...props };
  for (const [prop, list] of tracksByProp) {
    if (prop === '_pulse' || prop === '_blink') {
      out[prop] = list.reduce((m, tr) => Math.max(m, trackValue(tr, t, 0, theme)), 0);
      continue;
    }
    let active = null;
    for (const tr of list) if (tr.at <= t) active = tr;
    let v;
    if (active) v = trackValue(active, t, props[prop], theme);
    else if (holdsStatic(list[0]) && props[prop] !== undefined) v = props[prop]; // "change later" tracks
    else v = trackValue(list[0], list[0].at, props[prop], theme);
    if (prop === 'opacity') out.opacity = (props.opacity || 1) * v; // base 0 counts as 1
    else out[prop] = v;
    // visibility is independent of base opacity: `opacity: 0` + show → fully visible
    if (prop === '_vis' && props.opacity === 0) out.opacity = 1;
  }
  return out;
}

/** `set` and single-value `steps` tracks leave the item's own prop in place until they start. */
const holdsStatic = (tr) => tr.do === 'set' || (tr.do === 'steps' && tr.values.length === 1);

/** Does this item have a timeline track that changes where it is (or whether it is visible)? */
export function tracksMotion(tracksByProp) {
  return !!tracksByProp && (tracksByProp.has('at') || tracksByProp.has('_vis') || tracksByProp.has('opacity'));
}

/* ───────────── geometry helpers ───────────── */
export function boundsOf(item, props) {
  const b = item.prim.bounds?.(props);
  return b || null;
}

export function topOf(item, props) {
  const b = boundsOf(item, props);
  if (!b) return props.at || [0, 0, 0];
  return [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[5]];
}

/** Screen-space bbox of a set of items: [x0, y0, x1, y1]. */
export function viewOf(items, propsOf) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const addPt = (sx, sy) => {
    x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
  };
  for (const it of items) {
    const p = propsOf(it);
    const b = it.prim.fitByScreen ? null : boundsOf(it, p);
    if (b) {
      for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) addPt(...P(x, y, z));
    }
    const sb = it.prim.screenBox?.(p);
    if (sb) { addPt(sb[0], sb[1]); addPt(sb[2], sb[3]); }
  }
  if (!isFinite(x0)) return [-200, -150, 200, 150];
  return [x0, y0, x1, y1];
}

/**
 * Screen bbox the camera should fit for a normalized scene: every item at its static
 * props, except that items the timeline moves / shows / hides are measured where they
 * are visible at the start and at the end of the loop (not along their paths).
 * Returns { box, moving } — `moving` is true when some item travels during the loop.
 */
export function fitBoxOf(target, tl, theme) {
  const states = [];
  let moving = false;
  const dur = target.timeline?.duration ?? 0;
  const visible = (p) => (p.opacity ?? 1) * (p._vis ?? 1) > 0.02;
  for (const it of target.items.values()) {
    const tracks = tl?.get(it.id);
    if (!tracksMotion(tracks)) {
      if (it.props.opacity !== 0) states.push([it, it.props]);
      continue;
    }
    if (tracks.has('at')) moving = true;
    for (const t of [0, Math.max(0, dur - 1)]) {
      const p = applyTimeline(it.props, tracks, t, theme);
      if (visible(p)) states.push([it, p]);
    }
  }
  if (!states.length) return { box: viewOf([...target.items.values()], (it) => it.props), moving };
  const props = new Map();
  const list = states.map(([it, p], i) => {
    const key = { ...it, id: `${it.id}#${i}` };
    props.set(key, p);
    return key;
  });
  return { box: viewOf(list, (k) => props.get(k)), moving };
}

/** Fit a screen bbox into a container: returns a viewBox [x, y, w, h]. */
export function fitView(bbox, size, camera = {}) {
  const pad = camera.pad ?? 36;
  const [x0, y0, x1, y1] = bbox;
  const bw = x1 - x0 + pad * 2, bh = y1 - y0 + pad * 2;
  const W = Math.max(50, size.w), H = Math.max(50, size.h);
  const maxScale = camera.maxZoom ?? 1.6;
  let scale = Math.min(W / bw, H / bh, maxScale) * (camera.zoom ?? 1);
  const cx = (x0 + x1) / 2 + (camera.offset?.[0] ?? 0) * U, cy = (y0 + y1) / 2 + (camera.offset?.[1] ?? 0) * U;
  const vw = W / scale, vh = H / scale;
  return [cx - vw / 2, cy - vh / 2, vw, vh];
}
