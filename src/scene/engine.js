// Scene engine: turns a declarative scene spec into per-frame render data.
//  - normalize(): fill defaults, resolve colors, turn links into items
//  - interp():    deep tween between two prop sets (numbers, #hex colors, arrays, objects)
//  - timeline:    pure function of time → prop overrides for each item
//  - viewOf():    bounding box of the scene in screen units (for the camera)
import { P, mixHex, parseHex, easeInOut, easeOut, U, textWidth, hull } from './iso.js';
import { pal } from './palette.js';
import { REGISTRY, resolveType } from './primitives/index.js';
import { ANCHOR_KEYS } from './schema.js';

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
    const props = { ...prim.defaults, ...raw, type, id };
    if (props.at) props.at = v3(props.at);
    if (props.from && Array.isArray(props.from)) props.from = v3(props.from);
    if (props.to && Array.isArray(props.to)) props.to = v3(props.to);
    if (props.color !== undefined || prim.defaults?.color) props.color = pal(props.color ?? prim.defaults.color, theme);
    if (props.opacity === undefined) props.opacity = 1;
    props._vis = 1;
    // links whose ends attach to a sub-part (a cell, a code line…) are drawn above the items
    const anchored = isLink && [raw.from, raw.to].some((r) => r && typeof r === 'object' && !Array.isArray(r));
    const layer = raw.layer ?? (anchored ? 5 : prim.layer ?? 0);
    if (isLink) props._under = layer < 0; // drawn under the items: parts of it can be hidden
    items.set(id, { id, type, prim, layer, props });
  };
  (scene?.items || []).forEach((r) => add(r, false));
  (scene?.links || []).forEach((r) => add(r, true));
  // `visible: [[t0, t1], …]` on an item or link → a `visible` track
  const extra = [];
  for (const it of items.values()) {
    if (Array.isArray(it.props.visible) && it.props.visible.length) extra.push({ target: it.id, do: 'visible', ranges: it.props.visible });
  }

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
  if (extra.length) timeline = { ...(timeline || {}), tracks: [...(timeline?.tracks || []), ...extra] };
  if (timeline) {
    const statics = new Map([...items.values()].map((it) => [it.id, { it, props: it.props }]));
    const tracks = (timeline.tracks || []).map((t) => resolveTrack(
      t.do === 'visible'
        ? { ...t, at: 0, dur: Math.max(1, ...asRanges(t.ranges).map((r) => r[1])) }
        : { ...t, at: t.at ?? 0, dur: t.dur ?? defaultDur(t.do) },
      statics,
    ));
    const end = tracks.reduce((m, t) => Math.max(m, t.at + t.dur), 0);
    timeline = { loop: timeline.loop !== false, duration: timeline.duration ?? end + 1400, tracks };
  }
  return { items, focus, timeline, camera: scene?.camera || {} };
}

const asRanges = (r) => (Array.isArray(r) ? r.filter((q) => Array.isArray(q) && q.length >= 2) : []);

/** Anchors / item ids in a track's positions (move paths, `at` targets) → world points. */
function resolveTrack(tr, statics) {
  const pt = (ref) => (Array.isArray(ref) ? ref : anchorOf(ref, statics));
  const isRef = (v) => v && !Array.isArray(v) && (typeof v === 'string' || typeof v === 'object');
  // `refPath` keeps the references: the scene re-resolves them each frame against the items as
  // the timeline has them then (a stack's layers grown by a steps track…); `path` is the fallback
  if (tr.do === 'move' && Array.isArray(tr.path) && tr.path.some(isRef)) return { ...tr, refPath: tr.path, path: tr.path.map(pt).filter(Boolean) };
  if (tr.prop === 'at') {
    if (tr.do === 'tween' && (isRef(tr.to) || isRef(tr.from))) return { ...tr, to: pt(tr.to) ?? tr.to, from: tr.from === undefined ? undefined : pt(tr.from) ?? tr.from };
    if (tr.do === 'set' && isRef(tr.value)) return { ...tr, value: pt(tr.value) ?? tr.value };
    if (tr.do === 'steps' && Array.isArray(tr.values) && tr.values.some(isRef)) return { ...tr, values: tr.values.map((v) => pt(v) ?? v) };
  }
  return tr;
}

/** Number formatting for `count`: '{n}', or '{n:,}' with thousands separators. */
function formatCount(format, n, decimals) {
  const s = n.toFixed(decimals);
  const sep = (x) => {
    const [i, f] = x.split('.');
    const neg = i.startsWith('-');
    const d = (neg ? i.slice(1) : i).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + d + (f !== undefined ? '.' + f : '');
  };
  return String(format ?? '{n}').replace(/\{n(:,)?\}/g, (_, c) => (c ? sep(s) : s));
}

function defaultDur(op) {
  return { show: 350, hide: 350, pulse: 650, blink: 900, type: 1200, steps: 1600, set: 0 }[op] ?? 700;
}

/* ───────────── interpolation ───────────── */
const ANCHOR_SET = new Set(ANCHOR_KEYS);
/** An item reference with a sub-part: { id, cell | line | layer | node | row | col | side }. */
const isAnchorRef = (r) => !!r && typeof r === 'object' && !Array.isArray(r) && 'id' in r && Object.keys(r).every((k) => ANCHOR_SET.has(k));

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
    if (isAnchorRef(b)) {
      // two anchors ({ id, cell … }): glide between the points they resolve to (not their indices)
      return isAnchorRef(a) || isLerpRef(a) ? { id: b.id, _lerp: [a, b, e] } : b;
    }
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
  (tr.do === 'show' || tr.do === 'hide' || tr.do === 'visible' ? '_vis' : null) ??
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

function trackValue(tr, t, base, theme, resolve) {
  const raw = Math.max(0, Math.min(1, (t - tr.at) / (tr.dur || 1)));
  const f = (EASES[tr.ease] || (tr.do === 'type' ? EASES.linear : EASES.inOut))(raw);
  switch (tr.do) {
    case 'move': {
      if (tr.refPath && resolve) {
        const path = tr.refPath.map((r, i) => (Array.isArray(r) ? r : resolve(r) || tr.path[i])).filter(Boolean);
        if (path.length) return along(path, f);
      }
      return along(tr.path, f);
    }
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
      return formatCount(tr.format, n, tr.decimals ?? 0);
    }
    case 'type':
      return String(tr.text).slice(0, Math.round(String(tr.text).length * raw));
    case 'show':
      return f;
    case 'hide':
      return 1 - f;
    case 'visible': {
      const fade = tr.fade ?? 200;
      let v = 0;
      for (const [a, b] of asRanges(tr.ranges)) {
        if (t < a || t > b) continue;
        const k = Math.min(1, (t - a) / (fade || 1), (b - t) / (fade || 1));
        v = Math.max(v, fade ? Math.max(0, k) : 1);
      }
      return v;
    }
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

/**
 * Props of one item at timeline time t. `resolve(ref)` (optional) turns an anchor reference in a
 * move path into a world point using the other items' props at time t.
 */
export function applyTimeline(props, tracksByProp, t, theme, resolve) {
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
    if (active) v = trackValue(active, t, props[prop], theme, resolve);
    else if (holdsStatic(list[0]) && props[prop] !== undefined) v = props[prop]; // "change later" tracks
    else v = trackValue(list[0], list[0].at, props[prop], theme, resolve);
    if (prop === 'opacity') out.opacity = (props.opacity || 1) * v; // base 0 counts as 1
    else out[prop] = v;
    // a typewriter track also tells the item the whole text (so it can size for it up front)
    const typer = active?.do === 'type' ? active : list[0].do === 'type' ? list[0] : null;
    if (typer) out[`_${prop}Full`] = String(typer.text);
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
    const times = [0, Math.max(0, dur - 1)];
    for (const tr of tracks.get('_vis') || []) if (tr.do === 'visible') for (const [a, b] of asRanges(tr.ranges)) times.push((a + b) / 2);
    for (const t of times) {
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
  const box = viewOf(list, (k) => props.get(k));
  // links: their corners / waypoints and their labels (links have no bounds of their own)
  const lookup = new Map();
  for (const [it, p] of states) if (it.type !== '__link') lookup.set(it.id, { it, props: p });
  const movers = new Set();
  for (const [id, m] of tl || []) if (m.has('at')) movers.add(id);
  const panels = labelObstacles([...lookup.values()], movers);
  const grow = (x, y) => {
    box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
  };
  for (const [it, p] of states) {
    // bubbles pointing at an item: their box hangs off wherever that item is
    const ab = it.prim.anchoredBox?.(p, (r) => anchorOf(r, lookup));
    if (ab) { grow(ab[0], ab[1]); grow(ab[2], ab[3]); }
    let pts = null;
    if (it.type === '__link') pts = linkPoints(p, lookup);
    else if (it.type === 'arrow' && !it.prim.bounds(p)) {
      const a = anchorOf(p.from, lookup), b = anchorOf(p.to, lookup);
      if (a && b) pts = [a, b];
    }
    if (!pts) continue;
    for (const q of pts) grow(...P(...q));
    const spot = it.type === '__link' ? placeLinkLabel(p.label, pts, panels, linkLabelOpts(p)) : null;
    if (spot) { grow(spot.box[0], spot.box[1]); grow(spot.box[2], spot.box[3]); }
  }
  return { box, moving };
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

/* ───────────── anchors & link geometry ─────────────
   `lookup` maps item id → { it, props } (the items as they are drawn this frame). */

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

/** A reference that is gliding between two anchors (see interp): { id, _lerp: [a, b, t] }. */
export const isLerpRef = (ref) => !!(ref && typeof ref === 'object' && ref._lerp);
/** Stable key of a reference (a gliding reference is keyed by where it is going). */
export const refKey = (ref) => JSON.stringify(isLerpRef(ref) ? ref._lerp[1] : ref);

/** Resolve an item reference to a world point: 'id' (top centre), [x,y,z], or { id, cell|line|layer|node|row|col }. */
export function anchorOf(ref, lookup) {
  if (!ref) return null;
  if (Array.isArray(ref)) return [ref[0], ref[1], ref[2] ?? 0];
  if (isLerpRef(ref)) {
    const [ra, rb, t] = ref._lerp;
    const a = anchorOf(ra, lookup), b = anchorOf(rb, lookup);
    if (!a || !b) return b || a;
    return a.map((v, i) => v + (b[i] - v) * t);
  }
  const id = refId(ref);
  const f = lookup.get(id);
  if (!f) return null;
  let pt = null;
  if (typeof ref === 'object' && f.it.prim.anchor) {
    const q = f.it.prim.anchor(f.props, ref);
    if (q && q.every(Number.isFinite)) pt = q;
  }
  pt = pt || topOf(f.it, f.props);
  // { …, offset: [dx, dy, dz] } shifts the point (world cells)
  const o = typeof ref === 'object' && Array.isArray(ref.offset) ? ref.offset : null;
  return o ? [pt[0] + (o[0] ?? 0), pt[1] + (o[1] ?? 0), pt[2] + (o[2] ?? 0)] : pt;
}

function endpoint(ref, lookup, z) {
  if (Array.isArray(ref)) return { pt: [ref[0], ref[1], ref[2] ?? z], box: null };
  if (ref && typeof ref === 'object') {
    const pt = anchorOf(ref, lookup);
    return pt ? { pt, box: null } : null;
  }
  const f = lookup.get(ref);
  if (!f) return null;
  if (f.it.prim.linkTarget) return { id: ref, f, box: null }; // resolved once the other end is known
  const b = boundsOf(f.it, f.props);
  if (!b) return { pt: f.props.at || [0, 0, z], box: null };
  return { pt: [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2] + z], box: b, poly: f.it.prim.footPoly?.(f.props) };
}

/** World polyline of a link (clipped to its endpoints' footprints), or null. */
export function linkPoints(p, lookup) {
  const A = endpoint(p.from, lookup, p.z), B = endpoint(p.to, lookup, p.z);
  if (!A || !B) return null;
  // items that pick their own attachment point (a tree attaches at its nearest node)
  const toward = (E) => (E.pt ? E.pt : boundsOf(E.f.it, E.f.props) ? topOf(E.f.it, E.f.props) : E.f.props.at || [0, 0, 0]);
  const firstVia = Array.isArray(p.via) && p.via.length ? p.via : null;
  if (!A.pt) A.pt = A.f.it.prim.linkTarget(A.f.props, firstVia ? v3(firstVia[0]) : toward(B));
  if (!B.pt) B.pt = B.f.it.prim.linkTarget(B.f.props, firstVia ? v3(firstVia[firstVia.length - 1]) : A.pt);
  let pts;
  if (firstVia) pts = [A.pt, ...p.via.map((q) => [q[0], q[1], q[2] ?? p.z]), B.pt];
  else if (p.route === 'xy') pts = [A.pt, [B.pt[0], A.pt[1], A.pt[2]], B.pt];
  else if (p.route === 'yx') pts = [A.pt, [A.pt[0], B.pt[1], A.pt[2]], B.pt];
  else pts = [A.pt, B.pt];
  // `drop`: an arching link (high `via` points) comes straight down onto its target instead of
  // ending in the air. Automatic when the last waypoint is well above the target item's top.
  let drop = null;
  if (firstVia && p.drop !== false) {
    const last = pts[pts.length - 2];
    const top = B.box ? [(B.box[0] + B.box[3]) / 2, (B.box[1] + B.box[4]) / 2, B.box[5]] : B.pt;
    if (p.drop === true || (B.box && last[2] > B.box[5] + 0.3)) drop = { top, z: Math.max(last[2], top[2] + 0.5) };
  }
  if (drop) pts = [...pts.slice(0, -1), [drop.top[0], drop.top[1], drop.z], [drop.top[0], drop.top[1], drop.top[2] + 0.04]];
  pts = pts.filter((q, i) => i === 0 || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], drop && i === pts.length - 1 ? q[2] - pts[i - 1][2] : 0) > 0.01);
  if (pts.length < 2) return null;
  const clip = (E, a, b, pad) => (E.poly ? clipToPoly(a, b, E.poly, pad) : clipToBox(a, b, E.box, pad));
  pts[0] = clip(A, pts[0], pts[1], 0.12);
  const n = pts.length;
  if (!drop) pts[n - 1] = clip(B, pts[n - 1], pts[n - 2], p.arrow ? 0.22 : 0.12);
  return pts;
}

/** Screen point where a link's label sits by default (above the middle of its polyline). */
export function linkMid(pts) {
  const n = pts.length;
  const mid = n % 2 === 1 ? pts[(n - 1) / 2] : pts[n / 2 - 1].map((v, i) => (v + pts[n / 2][i]) / 2);
  return P(...mid);
}

/** Item types a link label may sit on (flat floor marks), or that only label things. */
const LABEL_IGNORE = new Set(['zone', 'label', 'arrow', 'bubble']);

/**
 * What link labels keep clear of, among the visible `entries` ({ it, props }): every item's
 * screen silhouette — upright panels and billboards by their screen box, solids by the hull of
 * their projected bounds — plus whatever a primitive lists in `labelAvoid` (diamond pills, tag
 * pills). Items in `moving` (ids the timeline moves) are skipped so labels don't hop around.
 * Each entry: { id, b: [x0, y0, x1, y1], poly?: [[sx, sy]…] }.
 */
export function labelObstacles(entries, moving) {
  const out = [];
  for (const { it, props } of entries) {
    if (it.type === '__link' || LABEL_IGNORE.has(it.type) || moving?.has(it.id)) continue;
    if ((props.opacity ?? 1) * (props._vis ?? 1) * Math.min(props._in ?? 1, props._out ?? 1) < 0.05) continue;
    if (it.prim.labelAvoid) {
      for (const b of it.prim.labelAvoid(props)) out.push({ id: it.id, b });
      continue;
    }
    const sb = it.prim.screenBox?.(props);
    const bb = boundsOf(it, props);
    if (it.prim.fitByScreen && sb) {
      // upright panels: their silhouette (their screen box is the bbox of a slanted strip — mostly
      // empty floor at two corners)
      const poly = it.prim.silhouette?.(props);
      if (poly) {
        const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
        out.push({ id: it.id, b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], poly });
      } else out.push({ id: it.id, b: sb });
      continue;
    }
    if (bb && (bb[3] - bb[0] > 0.05 || bb[4] - bb[1] > 0.05)) {
      const pts = [];
      for (const x of [bb[0], bb[3]]) for (const y of [bb[1], bb[4]]) for (const z of [bb[2], bb[5]]) pts.push(P(x, y, z));
      const poly = hull(pts);
      const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
      out.push({ id: it.id, b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], poly });
    }
    if (sb && it.type !== 'cells' && it.type !== 'disk') out.push({ id: it.id, b: sb });
  }
  return out;
}
/** @deprecated name kept for callers: see labelObstacles. */
export const panelBoxes = labelObstacles;

const inPoly = (poly, x, y) => {
  // convex polygon (any winding): the point is on the same side of every edge
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (Math.abs(c) < 1e-9) continue;
    if (!sign) sign = Math.sign(c);
    else if (Math.sign(c) !== sign) return false;
  }
  return true;
};
const covers = (o, x, y) => x >= o.b[0] && x <= o.b[2] && y >= o.b[1] && y <= o.b[3] && (!o.poly || inPoly(o.poly, x, y));

/** placeLinkLabel options from a link's props. */
export const linkLabelOpts = (p) => ({ at: p.labelAt, offset: p.labelOffset, hidden: !!p._under });

const LABEL_FS = 12;
/**
 * Where a link's label goes. `opts.at` (0…1, the link prop `labelAt`) pins it to that point along
 * the link; otherwise the label goes on the visible, free part of the link: spots along the link
 * (above or below it) are scored by how much of the label would cover items (the two items the
 * link connects included) and whether the link itself is hidden there, and the clearest spot
 * nearest the middle wins. `opts.offset` ([dx, dy] px, the link prop `labelOffset`) nudges the
 * result. `opts.hidden`: the link is drawn under the items (so parts of it behind items are not
 * visible). Returns { x, y, box } (text centre in screen px and its box), or null.
 */
export function placeLinkLabel(label, pts, obstacles, opts = {}) {
  if (!label || !pts || pts.length < 2) return null;
  const w = textWidth(label, LABEL_FS) * 1.06 + 8, h = 17;
  const sp = pts.map((q) => P(...q));
  const seg = [];
  let total = 0;
  for (let i = 1; i < sp.length; i++) {
    const l = Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]);
    seg.push(l);
    total += l;
  }
  const at = (f) => {
    let d = f * total;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) {
        const t = seg[i] ? Math.min(1, d / seg[i]) : 0;
        return [sp[i][0] + (sp[i + 1][0] - sp[i][0]) * t, sp[i][1] + (sp[i + 1][1] - sp[i][1]) * t];
      }
      d -= seg[i];
    }
    return sp[sp.length - 1];
  };
  const [ox, oy] = Array.isArray(opts.offset) ? [opts.offset[0] ?? 0, opts.offset[1] ?? 0] : [0, 0];
  const make = (x, y) => ({ x: x + ox, y: y + oy, box: [x + ox - w / 2, y + oy - h / 2, x + ox + w / 2, y + oy + h / 2] });
  if (typeof opts.at === 'number' && isFinite(opts.at)) {
    const [x, y] = at(Math.max(0, Math.min(1, opts.at)));
    return make(x, y - 16);
  }
  const obs = obstacles || [];
  // how much of a label box (sampled on a 5 × 3 grid) lies on items
  const cost = (b) => {
    const near = obs.filter((o) => o.b[0] < b[2] && o.b[2] > b[0] && o.b[1] < b[3] && o.b[3] > b[1]);
    if (!near.length) return 0;
    let n = 0;
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 3; j++) {
        const x = b[0] + ((i + 0.5) / 5) * (b[2] - b[0]), y = b[1] + ((j + 0.5) / 3) * (b[3] - b[1]);
        if (near.some((o) => covers(o, x, y))) n++;
      }
    }
    return n / 15;
  };
  const hiddenAt = (x, y) => (opts.hidden && obs.some((o) => covers(o, x, y)) ? 1 : 0);
  // the default spot: above the middle of the polyline (as labels always were) — kept when clear
  const [mx0, my0] = linkMid(pts);
  const first = make(mx0, my0 - 16);
  const c0 = cost(first.box);
  // clear, or just grazing an item's edge (≤ 1 of 15 samples): keep the default spot
  if (c0 <= 1 / 15 + 1e-9 && !hiddenAt(mx0, my0)) return first;
  let best = null, bestS = Infinity;
  for (const f of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82, 0.1, 0.9]) {
    const [x, y] = at(f);
    const hid = hiddenAt(x, y);
    for (const dy of [-16, 17, -30, 31]) {
      const c = make(x, y + dy);
      const s = cost(c.box) * 10 + hid * 4 + Math.abs(f - 0.5) * 1.2 + (Math.abs(dy) > 20 ? 0.5 : 0) + (dy > 0 ? 0.15 : 0);
      if (s < bestS) {
        best = c;
        bestS = s;
      }
    }
  }
  // a link too short (or too hidden) to carry its label: try beside it, left or right
  if (bestS >= 1) {
    for (const f of [0.5, 0.3, 0.7, 0.15, 0.85]) {
      const [x, y] = at(f);
      for (const dx of [w / 2 + 12, -(w / 2 + 12), w / 2 + 34, -(w / 2 + 34)]) {
        for (const dy of [0, -14, 14]) {
          const c = make(x + dx, y + dy);
          const sc = cost(c.box) * 10 + 0.9 + Math.abs(f - 0.5) + Math.abs(dx) / 200;
          if (sc < bestS) {
            best = c;
            bestS = sc;
          }
        }
      }
    }
  }
  const s0 = c0 * 10 + hiddenAt(mx0, my0) * 4;
  return s0 <= bestS ? first : best;
}
