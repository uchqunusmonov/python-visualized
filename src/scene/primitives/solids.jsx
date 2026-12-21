// Solid isometric primitives: slab, box, stack, chip, cells, machine, disk, zone.
import { P, U, C, S, rrect, pathOf, textWidth, fmt, mixHex } from '../iso.js';
import { pal as palOf, inkOn, readableOn } from '../palette.js';
import { Prism, Block, FaceText, Billboard, revealOf, growOf, asArray, highlightSet, titleLook, MONO, SYMBOL_FONT } from './common.jsx';

const xyz = (at) => [at?.[0] ?? 0, at?.[1] ?? 0, at?.[2] ?? 0];
const boxBounds = (cx, cy, z, w, d, h) => [cx - w / 2, cy - d / 2, z, cx + w / 2, cy + d / 2, z + h];
/** 1–2 operator characters (`+`, `**`, `==`…): skewed flat on a top face they misread (`+` looks like `×`), so they stand upright. */
const isOperator = (t) => /^(?:[-+*/%<>=]|\*\*|\/\/|[-+*/%<>=!]=)$/.test(String(t ?? '').trim());

/* ───────────────────────── slab ───────────────────────── */
export const slab = {
  defaults: { w: 4, d: 3, h: 0.5, r: 0.28, color: 'sand', labelFace: 'front', labelSize: 15, labelAlign: 'start' },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    return boxBounds(cx, cy, z, p.w, p.d, p.h);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const pal = p.color;
    const fs = Math.min(p.labelSize, p.h * U * 0.72);
    const pad = Math.max(p.r, 0.3);
    const mid = p.labelAlign === 'middle';
    let label = null;
    if (p.label) {
      if (p.labelFace === 'side')
        label = <FaceText face="side" x={cx + p.w / 2} y={mid ? cy : cy + p.d / 2 - pad} z={z + p.h / 2} size={fs} fill={pal.ink} anchor={p.labelAlign}>{p.label}</FaceText>;
      else if (p.labelFace === 'top')
        label = <FaceText face="top" x={mid ? cx : cx - p.w / 2 + pad} y={cy + p.d / 2 - 0.38} z={z + p.h} size={Math.min(p.labelSize, 14)} fill={pal.ink} anchor={p.labelAlign} upper opacity={0.85}>{p.label}</FaceText>;
      else
        label = <FaceText face="front" x={mid ? cx : cx - p.w / 2 + pad} y={cy + p.d / 2} z={z + p.h / 2} size={fs} fill={pal.ink} anchor={p.labelAlign}>{p.label}</FaceText>;
    }
    return (
      <g>
        <Prism foot={rrect(cx, cy, p.w, p.d, p.r)} z0={z} z1={z + p.h} pal={pal} ctx={ctx} />
        {label}
        {p.caption && (
          <FaceText face="top" x={cx - p.w / 2 + pad} y={cy - p.d / 2 + 0.4} z={z + p.h} size={12} weight={650} fill={pal.ink} upper opacity={0.7}>{p.caption}</FaceText>
        )}
      </g>
    );
  },
};

/* ───────────────────────── box ───────────────────────── */
export const box = {
  inkOnBody: true,
  defaults: { w: 1, d: 1, h: 1, r: 0.1, color: 'peach', labelSize: 15 },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    return boxBounds(cx, cy, z, p.w, p.d, p.h);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const pal = p.color;
    // the label shrinks to fit the front face (like machine labels)
    const room = Math.max(0.3, p.w - 0.24) * U;
    const fs = Math.max(7.5, Math.min(p.labelSize, p.h * U * 0.55, room / Math.max(1, textWidth(p.label ?? '', 1, !!p.mono) * 1.04)));
    const subRoom = Math.max(0.3, p.d - 0.2) * U;
    const sfs = Math.max(7, Math.min(12, fs, subRoom / Math.max(1, textWidth(p.sub ?? '', 1, !!p.mono) * 1.04)));
    return (
      <g>
        <Block cx={cx} cy={cy} z={z} w={p.w} d={p.d} h={p.h} r={p.r} pal={pal} ctx={ctx} />
        <FaceText face="front" x={cx} y={cy + p.d / 2} z={z + p.h / 2} size={fs} fill={inkOn(pal.left, pal.ink)} anchor="middle" mono={p.mono}>{p.label}</FaceText>
        <FaceText face="side" x={cx + p.w / 2} y={cy} z={z + p.h / 2} size={sfs} weight={650} fill={pal.ink} anchor="middle" opacity={0.8} mono={p.mono}>{p.sub}</FaceText>
        <FaceText face="top" x={cx} y={cy} z={z + p.h} size={Math.min(14, p.w * U * 0.3)} weight={700} fill={pal.ink} anchor="middle" mono>{p.topText}</FaceText>
      </g>
    );
  },
  overlay(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    return <Billboard x={cx} y={cy} z={z + p.h} dy={-12 - p.d * U * 0.25} ctx={ctx}>{p.title}</Billboard>;
  },
};

/* ───────────────────────── stack ───────────────────────── */
const layerOf = (L) => (typeof L === 'object' && L ? L : { label: L });
export const stack = {
  inkOnBody: true,
  defaults: { w: 2.6, d: 1.6, layerH: 0.5, gap: 0.08, color: 'peach', layers: [], labelSize: 16, highlightColor: 'accent', labelFace: 'front' },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const n = Math.max(1, asArray(p.layers).length, p.minLayers || 0);
    return boxBounds(cx, cy, z, p.w, p.d, n * (p.layerH + p.gap));
  },
  anchor(p, ref) {
    if (ref.layer === undefined) return null;
    const [cx, cy, z] = xyz(p.at);
    const n = asArray(p.layers).length;
    // a negative layer counts from the top; a layer at or above n is where the next ones will go
    // (a call about to be pushed), so it is not clamped to the layers there are now
    if (!n && ref.layer < 0) return null;
    const i = ref.layer < 0 ? Math.max(0, n + ref.layer) : ref.layer;
    const step = p.layerH + p.gap;
    // right-hand edge of the layer's front face (tags and links read well from there)
    return [cx + p.w / 2, cy + p.d / 2, z + i * step + p.layerH / 2];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const layers = asArray(p.layers);
    const n = layers.length;
    const hl = highlightSet(p.highlight);
    const step = p.layerH + p.gap;
    const fs = Math.min(p.labelSize, p.layerH * U * 0.8);
    // the side-face caption shrinks to fit the layer's depth (narrow layers keep it readable)
    const sfs = (sub) => Math.max(8, Math.min(12.5, fs, ((p.d - 0.22) * U) / Math.max(1, textWidth(sub ?? '', 1, true) * 1.02)));
    const drawLayer = (L, i, k, gone) => {
      const lay = layerOf(L);
      const on = !gone && (lay.highlight || hl.has(i));
      const pal = palOf(on && !lay.color ? p.highlightColor : lay.color || p.color, ctx.theme);
      const g = gone ? 1 - (layers._e ?? 1) : growOf(layers, i) * revealOf(p.reveal, i);
      if (g <= 0.001) return null;
      const lift = (1 - g) * 1.4;
      const zz = z + i * step + lift;
      // the label is centred on the front face and as large as the layer allows: it may use the
      // face's whole width (long call labels like `countdown(n=0)` used to shrink to ~9px)
      const upright = p.labelFace === 'upright';
      const room = (p.w - (upright ? 0.3 : 0.2)) * U * (upright ? C : 1);
      const lfs = Math.max(upright ? 10 : 10.5, Math.min(fs, room / Math.max(1, textWidth(lay.label ?? '', 1, !!p.mono) * 1.02)));
      return (
        <g key={k} opacity={g}>
          <Block cx={cx} cy={cy} z={zz} w={p.w} d={p.d} h={p.layerH} r={0.1} pal={on ? { ...pal, line: ctx.stage.glow } : pal} ctx={ctx} shadow={i === 0} sw={on ? 2.4 : 1.4} />
          {upright ? (
            <FaceText face="screen" x={cx} y={cy + p.d / 2} z={zz + p.layerH / 2} size={lfs} weight={on ? 800 : 740} fill={inkOn(pal.left, pal.ink)} anchor="middle" mono={p.mono}>{lay.label}</FaceText>
          ) : (
            <FaceText face="front" x={cx} y={cy + p.d / 2} z={zz + p.layerH / 2} size={lfs} weight={on ? 800 : 720} fill={inkOn(pal.left, pal.ink)} anchor="middle" mono={p.mono}>{lay.label}</FaceText>
          )}
          <FaceText face="side" x={cx + p.w / 2} y={cy} z={zz + p.layerH / 2} size={sfs(lay.sub)} weight={720} fill={inkOn(pal.right, pal.ink)} anchor="middle" mono>{lay.sub}</FaceText>
        </g>
      );
    };
    const gone = layers._gone || [];
    return (
      <g>
        {p.base !== false && (
          <Block cx={cx} cy={cy} z={z - 0.12} w={p.w + 0.4} d={p.d + 0.4} h={0.12} r={0.16} pal={palOf('sand', ctx.theme)} ctx={ctx} />
        )}
        {layers.map((L, i) => drawLayer(L, i, i))}
        {gone.map((L, j) => drawLayer(L, layers.length + j, 'g' + j, true))}
      </g>
    );
  },
  overlay(p, ctx) {
    if (!p.title) return null;
    const [cx, cy, z] = xyz(p.at);
    // the title sits just above the layers that are actually drawn (growing / shrinking / revealed),
    // not above the empty `minLayers` room
    const layers = asArray(p.layers);
    let n = 0;
    layers.forEach((_, i) => (n += growOf(layers, i) * revealOf(p.reveal, i)));
    if (layers._gone) n += layers._gone.length * (1 - (layers._e ?? 1));
    // baseline just clear of the top face's back corner, (w + d) / 2 · S cells above its centre
    // (or of the wider base plate while the stack is (nearly) empty)
    const zt = n * (p.layerH + p.gap);
    const clear = Math.max(((p.w + p.d) / 2) * S * U, p.base !== false ? ((p.w + p.d + 0.8) / 2) * S * U - zt * U : 0);
    return <Billboard x={cx} y={cy} z={z + zt} dy={-8 - clear} ctx={ctx}>{p.title}</Billboard>;
  },
};

/* ───────────────────────── chip ───────────────────────── */
const chipSize = (p) => {
  const fs = p.size === 'sm' ? 12 : p.size === 'lg' ? 16 : 14;
  const w = p.w ?? Math.max(p.size === 'sm' ? 0.7 : 0.9, textWidth(p.text, fs, p.mono !== false) / U + 0.5);
  const d = p.d ?? (p.size === 'sm' ? 0.6 : p.size === 'lg' ? 0.95 : 0.78);
  const h = p.h ?? (p.face === 'front' ? 0.55 : 0.26);
  return { fs, w, d, h };
};
/** Upright (billboard) chip text: asked for, or automatic for operators. */
const chipUpright = (p) => p.upright ?? isOperator(p.text);
/** `upright: true` chips are billboard pills: a keycap that faces the viewer, as wide as its text. */
const isPill = (p) => p.upright === true && p.face !== 'front';
const PILL_T = 5;
const pillGeom = (p) => {
  const fs = (p.size === 'sm' ? 12 : p.size === 'lg' ? 16 : 14) + 0.5;
  const ph = p.size === 'sm' ? 22 : p.size === 'lg' ? 30 : 26;
  const pw = Math.max(ph + 6, textWidth(p.text, fs, p.mono !== false) + (p.size === 'sm' ? 18 : 24));
  const [cx, cy, z] = xyz(p.at);
  const [sx, sy] = P(cx, cy, z);
  return { fs, ph, pw, cx, cy, z, sx, sy, x0: sx - pw / 2, y0: sy - 2 - PILL_T - ph };
};
export const chip = {
  inkOnBody: true,
  defaults: { color: 'peach', face: 'top', size: 'md' },
  /** Billboard pills stand upright at `at`: the scene draws them after whatever is behind them. */
  upright: isPill,
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    if (isPill(p)) {
      const g = pillGeom(p);
      const u = g.pw / U / (4 * C) + 0.15;
      return [cx - u, cy - u, z, cx + u, cy + u, z + (g.ph + PILL_T + 2) / U];
    }
    const { w, d, h } = chipSize(p);
    return boxBounds(cx, cy, z, w, d, h);
  },
  screenBox(p) {
    if (!isPill(p)) return null;
    const g = pillGeom(p);
    return [g.x0 - 2, g.y0 - (p.title ? 22 : 2), g.x0 + g.pw + 2, g.sy + 5];
  },
  /** Pills draw their own focus / pulse outline around the keycap (no floor ring). */
  ringFoot(p) {
    return isPill(p) ? [] : null;
  },
  render(p, ctx) {
    const pal = p.color;
    const mono = p.mono !== false;
    if (isPill(p)) {
      const g = pillGeom(p);
      const ink = inkOn(pal.top, pal.ink);
      const r = g.ph / 2;
      return (
        <g>
          <ellipse cx={g.sx} cy={g.sy} rx={g.pw * 0.42} ry={4.5} fill={ctx.stage.shadow} filter="url(#pv-soft)" />
          {((p._focus || 0) > 0.01 || (p._pulse || 0) > 0) && (
            <rect className={(p._focus || 0) > 0.01 ? 'pv-ring' : undefined} x={g.x0 - 5} y={g.y0 - 5} width={g.pw + 10} height={g.ph + PILL_T + 10} rx={r + 5}
              fill={ctx.stage.glow} fillOpacity={0.08 * (p._focus || 0)} stroke={ctx.stage.glow} strokeWidth={2.2} strokeOpacity={Math.max(p._focus || 0, p._pulse || 0)} />
          )}
          <rect x={g.x0} y={g.y0 + PILL_T} width={g.pw} height={g.ph} rx={r} fill={pal.right} stroke={pal.line} strokeWidth={1.2} />
          <rect x={g.x0} y={g.y0} width={g.pw} height={g.ph} rx={r} fill={pal.top} stroke={pal.line} strokeWidth={1.2} />
          <text x={g.sx} y={g.y0 + g.ph / 2 + 0.5} fontSize={g.fs} fontWeight={750} fill={ink} textAnchor="middle" dominantBaseline="central" fontFamily={mono ? MONO : undefined} xmlSpace="preserve">
            {String(p.text ?? '')}
          </text>
        </g>
      );
    }
    const [cx, cy, z] = xyz(p.at);
    const { fs, w, d, h } = chipSize(p);
    const ink = inkOn(pal.top, pal.ink);
    return (
      <g>
        <Block cx={cx} cy={cy} z={z} w={w} d={d} h={h} r={Math.min(0.16, d / 3)} pal={pal} ctx={ctx} sw={1.2} />
        {p.face === 'front' ? (
          <FaceText face="front" x={cx} y={cy + d / 2} z={z + h / 2} size={Math.min(fs, h * U * 0.62)} fill={inkOn(pal.left, pal.ink)} anchor="middle" mono={mono}>{p.text}</FaceText>
        ) : chipUpright(p) ? (
          <FaceText face="screen" x={cx} y={cy} z={z + h} size={fs + 1} weight={800} fill={ink} anchor="middle" mono={mono}>{p.text}</FaceText>
        ) : (
          <FaceText face="top" x={cx} y={cy} z={z + h} size={fs} fill={ink} anchor="middle" mono={mono}>{p.text}</FaceText>
        )}
      </g>
    );
  },
  overlay(p, ctx) {
    if (!p.title) return null;
    if (isPill(p)) {
      const g = pillGeom(p);
      return <Billboard x={g.cx} y={g.cy} z={g.z} dy={g.y0 - g.sy - 13} size={11.5} ctx={ctx} muted>{p.title}</Billboard>;
    }
    const [cx, cy, z] = xyz(p.at);
    const { d, h } = chipSize(p);
    return <Billboard x={cx} y={cy} z={z + h} dy={-10 - d * U * 0.25} size={11.5} ctx={ctx} muted>{p.title}</Billboard>;
  },
};

/* ───────────────────────── cells ─────────────────────────
   A row of cells along x (or, with `vertical`, a column along y). Floor text in front of the
   row (toward +y; beside a column, toward +x), top to bottom: indices (or boundary indices),
   negative indices, the label. Layout works in (u, v): u along the run, v across it. */
const cellText = (v) => (typeof v === 'object' && v ? v.v ?? v.text ?? '' : v);
/** (u along, v across) → world [x, y]. */
const cmap = (p, u, v) => (p.vertical ? [v, u] : [u, v]);
const cellLabelLook = (p) => titleLook(p.label, p.labelCase);
const cellLabelW = (p) => {
  const look = cellLabelLook(p);
  const s = String(p.label ?? '');
  return (textWidth(look.style ? s.toUpperCase() : s, 12, look.mono) * (look.style ? 1.12 : 1.06)) / U;
};
const cellLayout = (p) => {
  const vals = asArray(p.values);
  const fs = p.fontSize || 13;
  const widths = vals.map((v) => p.cellW ?? Math.max(p.size, textWidth(cellText(v), fs, p.mono !== false) / U + 0.36));
  const total = widths.reduce((a, b) => a + b, 0) + Math.max(0, vals.length - 1) * p.gap;
  const [cx, cy] = xyz(p.at);
  const ca = p.vertical ? cy : cx, cc = p.vertical ? cx : cy;
  const mids = [];
  let x = ca - total / 2;
  for (const w of widths) {
    mids.push(x + w / 2);
    x += w + p.gap;
  }
  // floor rows in front of the cells (v coordinates)
  const y0 = cc + p.size / 2;
  let y = y0 + (p.vertical ? 0.3 : 0.32);
  const rows = {};
  if (p.indices) { rows.idx = y; y += p.vertical ? 0.42 : 0.3; }
  if (p.negIndices) { rows.neg = y; y += p.vertical ? 0.42 : 0.3; }
  const label = p.label && (p.labelSide ?? 'front') === 'front' && !p.vertical;
  if (label) { rows.label = y + 0.04; y += 0.34; }
  return { vals, widths, mids, total, fs, rows, ca, cc, front: Object.keys(rows).length ? y - 0.02 : y0 };
};
/** v of a `labelSide: 'back'` label: far enough behind the row that its raised top face doesn't hide it. */
const backLabelV = (p, cc) => cc - p.size / 2 - (2 * p.h + 0.26);
const spansOf = (p) => asArray(p.span).filter((s) => s && typeof s === 'object');
/** u of the left edge of cell i (i = n → the right edge of the last cell); fractional i interpolates. */
const cellEdge = (L, i) => {
  const n = L.vals.length;
  const at = (k) => (k >= n ? L.mids[n - 1] + L.widths[n - 1] / 2 : L.mids[k] - L.widths[k] / 2);
  const c = Math.max(0, Math.min(n, i));
  const k0 = Math.floor(c), f = c - k0;
  return f < 1e-6 ? at(k0) : at(k0) + (at(Math.min(n, k0 + 1)) - at(k0)) * f;
};
/** u of the right edge of cell i (fractional i interpolates). */
const cellRight = (L, i) => {
  const n = L.vals.length;
  const c = Math.max(0, Math.min(n - 1, i));
  const k0 = Math.floor(c), f = c - k0;
  const at = (k) => L.mids[k] + L.widths[k] / 2;
  return f < 1e-6 ? at(k0) : at(k0) + (at(Math.min(n - 1, k0 + 1)) - at(k0)) * f;
};
/** Centre u of cell i (fractional i interpolates, so anchors and spans can glide). */
const cellMid = (L, i) => {
  const n = L.vals.length;
  const c = Math.max(0, Math.min(n - 1, i));
  const k0 = Math.floor(c), f = c - k0;
  return f < 1e-6 ? L.mids[k0] : L.mids[k0] + (L.mids[Math.min(n - 1, k0 + 1)] - L.mids[k0]) * f;
};
/** u of boundary k (0 … n): the outer edges at the ends, the middle of the gap in between; fractional k glides. */
const boundaryAt = (L, k) => {
  const n = L.vals.length;
  const at = (j) => (j <= 0 ? L.mids[0] - L.widths[0] / 2 : j >= n ? L.mids[n - 1] + L.widths[n - 1] / 2 : (L.mids[j - 1] + L.widths[j - 1] / 2 + L.mids[j] - L.widths[j] / 2) / 2);
  const c = Math.max(0, Math.min(n, k));
  const k0 = Math.floor(c), f = c - k0;
  return f < 1e-6 ? at(k0) : at(k0) + (at(Math.min(n, k0 + 1)) - at(k0)) * f;
};
/** Edges [u0, u1] covered by cells from..to-1 (Python slice style); fractional bounds glide. */
const spanEdges = (L, sp) => {
  const n = L.vals.length;
  if (!n) return null;
  const norm = (i, d) => (i === undefined || i === null || !Number.isFinite(i) ? d : i < 0 ? n + i : i);
  const a = Math.max(0, Math.min(n - 1, norm(sp.from, 0)));
  const b = Math.max(a, Math.min(n - 1, norm(sp.to, n) - 1));
  return [cellEdge(L, a), cellRight(L, b)];
};
export const cells = {
  inkOnBody: true,
  defaults: { size: 0.9, gap: 0.1, h: 0.32, color: 'paper', highlightColor: 'accent', indices: true, values: [] },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const L = cellLayout(p);
    const top = spansOf(p).length ? 0.75 : 0;
    if (p.vertical) {
      const end = p.label ? 0.75 : 0;
      return [cx - p.size / 2, cy - L.total / 2, z, Math.max(cx + p.size / 2, L.front), cy + L.total / 2 + end, z + p.h + top];
    }
    const left = p.label && p.labelSide === 'left' ? cellLabelW(p) + 0.4 : 0;
    const back = p.label && p.labelSide === 'back' ? 2 * p.h + 0.5 : 0;
    return [cx - L.total / 2 - left, cy - p.size / 2 - back, z, cx + L.total / 2, Math.max(cy + p.size / 2, L.front), z + p.h + top];
  },
  screenBox(p) {
    // a front / back label starts at the row's left edge and may run past its right edge
    if (!p.label || (p.labelSide === 'left' && !p.vertical)) return null;
    const [cx, cy, z] = xyz(p.at);
    const L = cellLayout(p);
    const w = cellLabelW(p);
    let pts;
    if (p.vertical) {
      const ly = cy + L.total / 2 + 0.45, x0 = cx - p.size / 2;
      pts = [P(x0, ly - 0.2, z), P(x0 + w, ly - 0.2, z), P(x0, ly + 0.2, z), P(x0 + w, ly + 0.2, z)];
    } else {
      const ly = p.labelSide === 'back' ? backLabelV(p, cy) : L.rows.label;
      const x0 = cx - L.total / 2;
      pts = [P(x0, ly - 0.2, z), P(x0 + w, ly - 0.2, z), P(x0, ly + 0.2, z), P(x0 + w, ly + 0.2, z)];
    }
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  },
  /** A tag / bubble aimed at the whole row ends on the middle of its back top edge (clear of the cell text). */
  aim(p) {
    const [, , z] = xyz(p.at);
    const L = cellLayout(p);
    if (!L.vals.length) return null;
    return [...cmap(p, L.ca, L.cc - p.size / 2), z + p.h];
  },
  anchor(p, ref) {
    const [, , z] = xyz(p.at);
    const L = cellLayout(p);
    const n = L.vals.length;
    if (!n) return null;
    if (ref.edge !== undefined) {
      const k = ref.edge < 0 ? n + 1 + ref.edge : ref.edge;
      return [...cmap(p, boundaryAt(L, k), L.cc), z + p.h];
    }
    if (ref.cell === undefined) return null;
    const i = Math.max(0, Math.min(n - 1, ref.cell < 0 ? n + ref.cell : ref.cell));
    return [...cmap(p, cellMid(L, i), L.cc), z + p.h];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const L = cellLayout(p);
    const { vals, widths, mids, total, fs, rows, cc } = L;
    const n = vals.length;
    const hl = highlightSet(p.highlight);
    const vert = !!p.vertical;
    const ink = ctx.floorInk ? ctx.floorInk(...cmap(p, L.ca, rows.idx ?? cc + p.size / 2 + 0.3), z, p.id) : ctx.stage.floorInk;
    const out = [];
    const at = (u, v) => cmap(p, u, v);
    vals.forEach((v, i) => {
      const cell = typeof v === 'object' && v ? v : { v };
      const w = widths[i];
      const mx = mids[i];
      const g = growOf(vals, i) * revealOf(p.reveal, i);
      if (g <= 0.001) return;
      const on = hl.has(i);
      const faint = (cell.dim || cell.empty) && !on;
      const idxLabel = cell.index ?? (Array.isArray(p.indices) ? p.indices[i] : i);
      const [ix, iy] = at(mx, rows.idx);
      const index = p.indices && !p.boundaries && (
        <FaceText face="top" x={ix} y={iy} z={z} size={11} weight={700} fill={ink} anchor="middle" mono opacity={faint ? 0.5 : 1}>
          {idxLabel}
        </FaceText>
      );
      const [nx, ny] = at(mx, rows.neg);
      const neg = p.negIndices && !p.boundaries && (
        <FaceText face="top" x={nx} y={ny} z={z} size={10.5} weight={650} fill={ink} anchor="middle" mono opacity={faint ? 0.4 : 0.72}>
          {i - n}
        </FaceText>
      );
      const [bx, by] = at(mx, cc);
      const bw = vert ? p.size : w, bd = vert ? w : p.size;
      if (cell.empty && !on) {
        // spare capacity: a dashed outline on the floor, no block
        const d = pathOf(rrect(bx, by, bw, bd, 0.1, 3).map((q) => P(q[0], q[1], z)));
        out.push(
          <g key={i} opacity={g}>
            <path d={d} fill={ctx.stage.halo} fillOpacity={0.5} stroke={ink} strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="4 4" />
            {cellText(cell) !== '' && (
              <FaceText face="top" x={bx} y={by} z={z} size={fs} fill={ink} anchor="middle" mono={p.mono !== false} opacity={0.55}>{cellText(cell)}</FaceText>
            )}
            {index}
            {neg}
          </g>,
        );
        return;
      }
      const pal = palOf(on ? p.highlightColor : cell.color || (cell.dim ? 'gray' : p.color), ctx.theme);
      const tink = inkOn(pal.top, pal.ink);
      const lift = (1 - g) * 0.9;
      out.push(
        <g key={i} opacity={g}>
          <g opacity={faint ? 0.45 : 1}>
            <Block cx={bx} cy={by} z={z + lift} w={bw} d={bd} h={p.h} r={0.1} pal={pal} ctx={ctx} sw={1.2} />
            {isOperator(cellText(cell)) ? (
              <FaceText face="screen" x={bx} y={by} z={z + lift + p.h} size={fs + 1} weight={800} fill={tink} anchor="middle" mono={p.mono !== false}>{cellText(cell)}</FaceText>
            ) : (
              <FaceText face="top" x={bx} y={by} z={z + lift + p.h} size={fs} fill={tink} anchor="middle" mono={p.mono !== false}>{cellText(cell)}</FaceText>
            )}
          </g>
          {index}
          {neg}
        </g>,
      );
    });
    // boundary indices: 0…n at the edges between cells (handy for slices)
    const bounds = [];
    if (p.boundaries && n) {
      for (let k = 0; k <= n; k++) {
        const bu = boundaryAt(L, k);
        const t0 = P(...at(bu, cc + p.size / 2 + 0.04), z), t1 = P(...at(bu, cc + p.size / 2 + 0.2), z);
        bounds.push(
          <g key={'b' + k}>
            <path d={`M${fmt(t0[0])} ${fmt(t0[1])}L${fmt(t1[0])} ${fmt(t1[1])}`} stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
            {p.indices && (
              <FaceText face="top" x={at(bu, rows.idx)[0]} y={at(bu, rows.idx)[1]} z={z} size={11} weight={750} fill={ink} anchor="middle" mono>{k}</FaceText>
            )}
            {p.negIndices && k < n && (
              <FaceText face="top" x={at(bu, rows.neg)[0]} y={at(bu, rows.neg)[1]} z={z} size={10.5} weight={650} fill={ink} anchor="middle" mono opacity={0.72}>{k - n}</FaceText>
            )}
          </g>,
        );
      }
    }
    const side = vert ? 'end' : p.labelSide ?? 'front';
    let label = null;
    if (p.label) {
      const look = cellLabelLook(p);
      const common = { face: 'top', z, size: look.mono ? 12.5 : 12, fill: ink, mono: look.mono, upper: !!look.style };
      if (side === 'end')
        label = <FaceText {...common} x={cx - p.size / 2} y={cy + total / 2 + 0.45} weight={750}>{p.label}</FaceText>;
      else if (side === 'left')
        label = <FaceText {...common} x={cx - total / 2 - 0.5} y={cy} weight={750} anchor="end">{p.label}</FaceText>;
      else if (side === 'back')
        label = <FaceText {...common} x={cx - total / 2} y={backLabelV(p, cy)} weight={700}>{p.label}</FaceText>;
      else
        label = <FaceText {...common} x={cx - total / 2} y={rows.label} weight={750}>{p.label}</FaceText>;
    }
    return (
      <g>
        {out}
        {bounds}
        {label}
      </g>
    );
  },
  overlay(p, ctx) {
    const spans = spansOf(p);
    if (!spans.length) return null;
    const [, , z] = xyz(p.at);
    const L = cellLayout(p);
    const zt = z + p.h;
    return (
      <g>
        {spans.map((sp, k) => {
          const e = spanEdges(L, sp);
          if (!e) return null;
          const pal = palOf(sp.color || 'accent', ctx.theme);
          const zb = zt + 0.42 + (sp.level ?? 0) * 0.45;
          const vb = L.cc - p.size / 2 + 0.08;
          const u0 = e[0] + 0.06, u1 = e[1] - 0.06;
          const W = (u, v, zz) => P(...cmap(p, u, v), zz);
          const pts = [W(u0, vb, zt + 0.14), W(u0, vb, zb), W(u1, vb, zb), W(u1, vb, zt + 0.14)];
          const [mx, my] = W((u0 + u1) / 2, vb, zb);
          const [ox, oy] = sp.labelOffset ?? [0, 0];
          const ls = sp.labelSide ?? 'above';
          const lp = ls === 'left' ? { x: pts[1][0] - 6, y: pts[1][1], a: 'end', b: 'central' }
            : ls === 'right' ? { x: pts[2][0] + 6, y: pts[2][1], a: 'start', b: 'central' }
            : { x: mx, y: my - 10, a: 'middle', b: undefined };
          return (
            <g key={k}>
              <path d={pathOf(pts, false)} fill="none" stroke={ctx.stage.halo} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
              <path d={pathOf(pts, false)} fill="none" stroke={pal.deep} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
              {sp.label && (
                <text x={lp.x + ox} y={lp.y + oy} fontSize={12.5} fontWeight={750} fill={pal.deep} textAnchor={lp.a} dominantBaseline={lp.b} fontFamily={MONO}
                  paintOrder="stroke" stroke={ctx.stage.halo} strokeWidth={4} strokeLinejoin="round">
                  {sp.label}
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  },
};
/* ───────────────────────── machine ───────────────────────── */
export const machine = {
  defaults: { w: 3.2, d: 3.2, h: 0.7, color: 'sand', chipColor: 'dark', chipLabel: 'PVM', busy: false, labelSize: 18 },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    return boxBounds(cx, cy, z, p.w, p.d, p.h + 0.35);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const base = p.color;
    const chipPal = palOf(p.chipColor, ctx.theme);
    const cw = p.w * 0.52, cd = p.d * 0.52, ch = 0.24, zt = z + p.h;
    // pins along the two visible edges of the chip
    const pins = [];
    const n = Math.max(4, Math.round(cw / 0.22));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const px = cx - cw / 2 + t * cw;
      const a = P(px, cy + cd / 2, zt + 0.04), b = P(px, cy + cd / 2 + 0.16, zt + 0.02);
      pins.push(<path key={'a' + i} d={`M${fmt(a[0])} ${fmt(a[1])}L${fmt(b[0])} ${fmt(b[1])}`} />);
      const py = cy - cd / 2 + t * cd;
      const c1 = P(cx + cw / 2, py, zt + 0.04), c2 = P(cx + cw / 2 + 0.16, py, zt + 0.02);
      pins.push(<path key={'b' + i} d={`M${fmt(c1[0])} ${fmt(c1[1])}L${fmt(c2[0])} ${fmt(c2[1])}`} />);
    }
    // 1–2 characters or symbols (✓ ⇄ #) stand upright and large: skewed small on the top face they garble
    const cl = String(p.chipLabel ?? '');
    const symbolic = cl.length > 0 && (cl.trim().length <= 2 || /[^\x20-\x7e]/.test(cl) && cl.length <= 3);
    const ringR = Math.min(p.w, p.d) * 0.43;
    const [rx0, ry0] = P(cx, cy, zt);
    const rx = ringR * U * C * Math.SQRT2, ry = ringR * U * S * Math.SQRT2;
    const ledX = cx + p.w / 2 - Math.min(0.45, p.w * 0.12);
    const led = P(ledX, cy + p.d / 2, z + p.h / 2);
    // the front label shrinks to fit between the left edge and the status LED
    const room = (ledX - 0.2 - (cx - p.w / 2 + 0.38)) * U;
    const fs = Math.max(8, Math.min(p.labelSize, p.h * U * 0.66, room / Math.max(1, textWidth(p.label ?? '', 1) * 1.06)));
    return (
      <g>
        <Prism foot={rrect(cx, cy, p.w, p.d, 0.32)} z0={z} z1={zt} pal={base} ctx={ctx} />
        <ellipse cx={rx0} cy={ry0} rx={rx} ry={ry} fill={ctx.stage.glow} opacity={p.busy ? 0.13 : 0.06} />
        {p.busy && (
          <ellipse className="pv-spin" cx={rx0} cy={ry0} rx={rx} ry={ry} fill="none" stroke={ctx.stage.glow} strokeWidth={2.4} strokeDasharray="22 14" strokeLinecap="round" />
        )}
        <g stroke="#cfc6bf" strokeWidth={1.6} strokeLinecap="round">{pins}</g>
        <Block cx={cx} cy={cy} z={zt} w={cw} d={cd} h={ch} r={0.08} pal={chipPal} ctx={ctx} shadow={false} sw={1.2} />
        {symbolic ? (
          <FaceText face="screen" x={cx} y={cy} z={zt + ch} size={Math.min(26, cw * U * 0.42)} weight={800} fill={chipPal.ink} anchor="middle" family={SYMBOL_FONT}>{p.chipLabel}</FaceText>
        ) : (
          <FaceText face="top" x={cx} y={cy} z={zt + ch} size={Math.min(20, cw * U * 0.22, (cw * U * 0.92) / Math.max(1, textWidth(p.chipLabel ?? '', 1) * 1.05))} weight={800} fill={chipPal.ink} anchor="middle" spacing="0.04em" family={SYMBOL_FONT}>{p.chipLabel}</FaceText>
        )}
        <FaceText face="front" x={cx - p.w / 2 + 0.38} y={cy + p.d / 2} z={z + p.h / 2} size={fs} fill={base.ink}>{p.label}</FaceText>
        <circle cx={led[0]} cy={led[1]} r={3.2} fill={p.busy ? '#57c46a' : '#9b958f'} className={p.busy ? 'pv-blink' : undefined} stroke={base.line} strokeWidth={0.8} />
        {p.sub && (
          <FaceText face="top" x={cx - p.w / 2 + 0.3} y={cy + p.d / 2 - 0.32} z={zt} size={11} weight={700} fill={base.ink} upper opacity={0.75}>{p.sub}</FaceText>
        )}
      </g>
    );
  },
};

/* ───────────────────────── disk ───────────────────────── */
export const disk = {
  defaults: { r: 0.75, h: 1.2, platters: 3, color: 'gray' },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    return boxBounds(cx, cy, z, p.r * 2, p.r * 2, p.h);
  },
  screenBox(p) {
    if (!p.label) return null;
    // the floor label in front of the disk
    const [cx, cy, z] = xyz(p.at);
    const hw = textWidth(p.label, 13) * 0.55 / U, ly = cy + p.r + 0.42;
    const pts = [P(cx - hw, ly - 0.2, z), P(cx + hw, ly - 0.2, z), P(cx - hw, ly + 0.2, z), P(cx + hw, ly + 0.2, z)];
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const pal = p.color;
    const rx = p.r * U * C * Math.SQRT2, ry = p.r * U * S * Math.SQRT2;
    const n = Math.max(1, p.platters);
    const ph = p.h / n;
    const parts = [];
    const [sx0, sy0] = P(cx, cy, z);
    for (let i = 0; i < n; i++) {
      const za = z + i * ph, zb = za + ph * 0.86;
      const [, ya] = P(cx, cy, za);
      const [, yb] = P(cx, cy, zb);
      parts.push(
        <g key={i}>
          <path
            d={`M${fmt(sx0 - rx)} ${fmt(yb)}L${fmt(sx0 - rx)} ${fmt(ya)}A${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(sx0 + rx)} ${fmt(ya)}L${fmt(sx0 + rx)} ${fmt(yb)}Z`}
            fill={pal.left}
            stroke={pal.line}
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
          <ellipse cx={sx0} cy={yb} rx={rx} ry={ry} fill={pal.top} stroke={pal.line} strokeWidth={1.3} />
        </g>,
      );
    }
    const [, ytop] = P(cx, cy, z + (n - 1) * ph + ph * 0.86);
    return (
      <g>
        <ellipse cx={sx0 + 6} cy={sy0 + 5} rx={rx * 1.05} ry={ry * 1.05} fill={ctx.stage.shadow} filter="url(#pv-soft)" />
        {parts}
        {p.busy && <ellipse className="pv-spin" cx={sx0} cy={ytop} rx={rx * 0.62} ry={ry * 0.62} fill="none" stroke="#8f8b87" strokeWidth={1.4} strokeDasharray="5 6" />}
        <circle cx={sx0} cy={ytop} r={2.6} fill={pal.line} />
        {p.label && (
          <FaceText face="top" x={cx} y={cy + p.r + 0.42} z={z} size={13} weight={700} fill={ctx.floorInk ? ctx.floorInk(cx, cy + p.r + 0.42, z, p.id) : ctx.stage.floorInk} anchor="middle">{p.label}</FaceText>
        )}
      </g>
    );
  },
};

/* ───────────────────────── zone ───────────────────────── */
export const zone = {
  layer: -2,
  noRing: true,
  defaults: { w: 6, d: 4, r: 0.4, color: 'accent', dashed: true, fill: 0.12 },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    return boxBounds(cx, cy, z, p.w, p.d, 0);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const pal = p.color;
    const d = pathOf(rrect(cx, cy, p.w, p.d, p.r, 6).map((q) => P(q[0], q[1], z)));
    const look = titleLook(p.label, p.labelCase);
    // on the dark stage a pale tint at low opacity reads as a dark smudge: tint with the mid tone
    // instead, a little stronger, and light the outline and the label up to a readable contrast
    const dark = ctx.theme === 'dark';
    const fill = dark ? pal.deep : pal.top;
    const fillOp = dark ? Math.min(0.6, p.fill * 1.5) : p.fill;
    const line = dark ? readableOn(ctx.stage.halo, pal.deep, 3) : pal.deep;
    const ink = dark ? readableOn(mixHex(ctx.stage.halo, pal.deep, fillOp), pal.deep, 4.8) : pal.deep;
    return (
      <g>
        <path d={d} fill={fill} fillOpacity={fillOp} stroke={line} strokeOpacity={dark ? 0.85 : 0.75} strokeWidth={1.6} strokeDasharray={p.dashed ? '7 6' : undefined} strokeLinejoin="round" />
        {p.label && (
          <FaceText face="top" x={cx - p.w / 2 + 0.35} y={cy + p.d / 2 - 0.38} z={z} size={p.fontSize ?? (look.mono ? 13 : 12.5)} weight={750} fill={ink} upper={!!look.style} mono={look.mono}>{p.label}</FaceText>
        )}
      </g>
    );
  },
};

export { MONO };
