// Marks: tag (a Python name pinned in the scene, with a string to an object), arrow, label, bubble.
import { P, U, C, S, fmt, pathOf, textWidth } from '../iso.js';
import { FaceText, MONO, SYMBOL_FONT } from './common.jsx';
import { pal as palOf, inkOn } from '../palette.js';

const xyz = (at) => [at?.[0] ?? 0, at?.[1] ?? 0, at?.[2] ?? 0];

/* ───────────────────────── tag ───────────────────────── */
const tagBox = (p) => {
  const [x, y, z] = xyz(p.at);
  const [sx, sy] = P(x, y, z);
  const w = textWidth(p.name, 13, p.mono !== false) + (p.note ? textWidth(p.note, 11.5) + 10 : 0) + 34;
  const top = sy - p.lift;
  return { sx, sy, w, top, x0: sx - w / 2, y0: top - 14, x1: sx + w / 2, y1: top + 14 };
};
export const tag = {
  layer: 10,
  defaults: { lift: 56, color: 'accent', mono: true, curve: 0.35 },
  bounds(p) {
    const [x, y, z] = xyz(p.at);
    return [x, y, z, x, y, z];
  },
  screenBox(p) {
    const b = tagBox(p);
    return [b.x0, b.y0, b.x1, b.sy + 4];
  },
  /** Link labels keep clear of the pill (not of the thin stem below it). */
  labelAvoid(p) {
    const b = tagBox(p);
    return [[b.x0, b.y0, b.x1, b.y1]];
  },
  render(p, ctx) {
    const b = tagBox(p);
    const pal = p.color;
    let string = null;
    // `to` may be an id or a sub-part ({ id, cell | line | layer | node | row }); when it
    // changes (between steps or on the timeline) the string glides to the new target.
    const target = p.to ? ctx.glide('tag:' + p.id, ctx.refKey(p.to), ctx.aim(p.to)) : p.toPoint ? xyz(p.toPoint) : null;
    if (target) {
      const [tx, ty] = P(...target);
      const fromRight = tx >= b.sx;
      const ax = fromRight ? b.x1 : b.x0, ay = b.top;
      const ex = tx, ey = ty - 4;
      const mx = (ax + ex) / 2;
      const bend = p.curve * Math.abs(ex - ax);
      string = (
        <g>
          <path
            d={`M${fmt(ax)} ${fmt(ay)} C${fmt(ax + (fromRight ? bend : -bend))} ${fmt(ay)} ${fmt(mx)} ${fmt(ey - 30)} ${fmt(ex)} ${fmt(ey)}`}
            fill="none"
            stroke={pal.deep}
            strokeWidth={1.8}
            strokeLinecap="round"
            markerEnd="url(#pv-arrow-accent)"
            strokeDasharray={p.dashed ? '5 4' : undefined}
          />
          <circle cx={ax} cy={ay} r={3} fill={pal.deep} />
        </g>
      );
    }
    return (
      <g>
        {p.stem !== false && (
          <g>
            <ellipse cx={b.sx} cy={b.sy} rx={4.5} ry={2.4} fill="#8f7465" opacity={0.8} />
            <line x1={b.sx} y1={b.sy} x2={b.sx} y2={b.top + 13} stroke="#8f7465" strokeWidth={1.3} />
          </g>
        )}
        {string}
        <g filter="url(#pv-lift)">
          <rect x={b.x0} y={b.y0} width={b.w} height={28} rx={14} fill={ctx.stage.bubble} stroke={pal.deep} strokeWidth={1.4} />
        </g>
        <circle cx={b.x0 + 14} cy={b.top} r={8} fill={pal.top} stroke={pal.deep} strokeWidth={1} />
        <text x={b.x0 + 27} y={b.top} fontSize={13} fontWeight={700} fill={ctx.stage.ink} dominantBaseline="central" fontFamily={p.mono !== false ? MONO : undefined}>
          {p.name}
          {p.note && (
            <tspan fill={ctx.stage.muted} fontWeight={550} fontSize={11.5} fontFamily="Inter Variable, Inter, sans-serif" dx={8}>
              {p.note}
            </tspan>
          )}
        </text>
      </g>
    );
  },
};

/* ───────────────────────── arrow ───────────────────────── */
export const arrow = {
  layer: -1,
  noRing: true,
  defaults: { color: 'accent', width: 0.24, head: 0.5, dashed: false },
  bounds(p) {
    if (!Array.isArray(p.from) || !Array.isArray(p.to)) return null; // anchored ends: resolved at render
    const a = xyz(p.from), b = xyz(p.to);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
  },
  render(p, ctx) {
    const end = (r) => (Array.isArray(r) ? xyz(r) : ctx.anchor(r));
    const A = end(p.from), B = end(p.to);
    if (!A || !B) return null;
    const [ax, ay, az] = A;
    const [bx, by] = B;
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const hw = p.width / 2, hl = Math.min(p.head, len * 0.6), hh = p.width * 1.25;
    const at = (s, o) => P(ax + ux * s + nx * o, ay + uy * s + ny * o, az);
    const pal = p.color;
    const mid = P(ax + dx / 2, ay + dy / 2, az);
    if (p.dashed) {
      const tip = at(len, 0);
      return (
        <g>
          <path d={pathOf([at(0, 0), at(len - hl * 0.6, 0)], false)} stroke={pal.deep} strokeWidth={2.2} strokeDasharray="7 6" strokeLinecap="round" className="pv-dash" fill="none" />
          <path d={pathOf([at(len - hl, hh), tip, at(len - hl, -hh)])} fill={pal.deep} />
          {p.label && <text x={mid[0]} y={mid[1] - 10} fontSize={12.5} fontWeight={700} fill={ctx.floorInk ? ctx.floorInk(ax + dx / 2, ay + dy / 2, az, p.id) : ctx.stage.floorInk} textAnchor="middle">{p.label}</text>}
        </g>
      );
    }
    const poly = [at(0, hw), at(len - hl, hw), at(len - hl, hh), at(len, 0), at(len - hl, -hh), at(len - hl, -hw), at(0, -hw)];
    return (
      <g>
        <path d={pathOf(poly)} fill={pal.top} stroke={pal.line} strokeWidth={1.2} strokeLinejoin="round" />
        {p.label && <text x={mid[0]} y={mid[1] - 12} fontSize={12.5} fontWeight={700} fill={ctx.floorInk ? ctx.floorInk(ax + dx / 2, ay + dy / 2, az, p.id) : ctx.stage.floorInk} textAnchor="middle">{p.label}</text>}
      </g>
    );
  },
};

/* ───────────────────────── label ───────────────────────── */
export const label = {
  layer: -1,
  noRing: true,
  defaults: { face: 'top', size: 14, weight: 700, anchor: 'start' },
  bounds(p) {
    const [x, y, z] = xyz(p.at);
    return [x, y, z, x, y, z];
  },
  /** The text's real extent on its face (the camera keeps all of it in view). */
  screenBox(p) {
    const [x, y, z] = xyz(p.at);
    const s = String(p.text ?? '');
    const w = textWidth(p.upper ? s.toUpperCase() : s, p.size, !!p.mono) * (p.upper ? 1.12 : 1.05);
    const x0 = p.anchor === 'middle' ? -w / 2 : p.anchor === 'end' ? -w : 0;
    const h = p.size * 0.62;
    const [ox, oy] = P(x, y, z);
    // local text axes (px) → screen, per face (see faceMatrix)
    const M = { front: [C, S, 0, 1], side: [C, -S, 0, 1], top: [C, S, -C, S], 'top-y': [C, -S, C, S] }[p.face] || [1, 0, 0, 1];
    const pts = [[x0, -h], [x0 + w, -h], [x0, h], [x0 + w, h]].map(([lx, ly]) => [ox + M[0] * lx + M[2] * ly, oy + M[1] * lx + M[3] * ly]);
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  },
  render(p, ctx) {
    const [x, y, z] = xyz(p.at);
    const fill = p.color ? (typeof p.color === 'object' ? p.color.deep : p.color) : p.face === 'screen' ? ctx.stage.ink : ctx.floorInk ? ctx.floorInk(x, y, z, p.id) : ctx.stage.floorInk;
    if (p.face === 'screen') {
      const [sx, sy] = P(x, y, z);
      return (
        <text x={sx} y={sy} fontSize={p.size} fontWeight={p.weight} fill={fill} textAnchor={p.anchor} dominantBaseline="central" fontFamily={p.mono ? MONO : undefined} style={p.upper ? { textTransform: 'uppercase', letterSpacing: '0.08em' } : undefined}>
          {p.text}
        </text>
      );
    }
    return (
      <FaceText face={p.face} x={x} y={y} z={z} size={p.size} weight={p.weight} fill={fill} anchor={p.anchor} upper={p.upper} mono={p.mono}>
        {p.text}
      </FaceText>
    );
  },
};

/* ───────────────────────── bubble ───────────────────────── */
const bubbleBox = (p, pt) => {
  const [x, y, z] = pt || xyz(p.at);
  const [ax, ay] = P(x, y, z);
  const lines = String(p.text ?? '').split('\n');
  const fs = p.size ?? 15;
  const w = Math.max(...lines.map((l) => textWidth(l, fs))) + 30;
  const h = lines.length * fs * 1.3 + 16;
  const [dx, dy] = p.offset ?? [0, -80];
  const cx = ax + dx, cy = ay + dy;
  return { ax, ay, cx, cy, w, h, lines, fs, x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
};
export const bubble = {
  layer: 20,
  defaults: { tone: 'light' },
  bounds(p) {
    if (!p.at) return null;
    const [x, y, z] = xyz(p.at);
    return [x, y, z, x, y, z];
  },
  screenBox(p) {
    if (p.to || !p.at) return null; // anchored with `to`: measured by anchoredBox (the camera needs the anchor)
    const b = bubbleBox(p);
    return [Math.min(b.x0, b.ax), Math.min(b.y0, b.ay), Math.max(b.x1, b.ax), Math.max(b.y1, b.ay)];
  },
  /** Screen box of a bubble whose leader points at `to` (`anchor` resolves references). */
  anchoredBox(p, anchor) {
    const pt = p.to ? anchor(p.to) : null;
    if (!pt) return null;
    const b = bubbleBox(p, pt);
    return [Math.min(b.x0, b.ax), Math.min(b.y0, b.ay), Math.max(b.x1, b.ax), Math.max(b.y1, b.ay)];
  },
  render(p, ctx) {
    const b = bubbleBox(p, p.to ? ctx.glide('bubble:' + p.id, ctx.refKey(p.to), ctx.aim(p.to)) : null);
    const accent = p.tone === 'accent';
    const dark = p.tone === 'dark';
    // 'dark' on the dark stage: a raised charcoal plate with a light rim (the light-theme fill
    // would sink into the floor)
    const night = ctx.theme === 'dark';
    const fill = accent ? '#cf7b57' : dark ? (night ? '#4a3f3a' : '#2d2522') : ctx.stage.bubble;
    const stroke = accent ? '#b9643f' : dark ? (night ? '#b8a294' : '#2d2522') : ctx.stage.bubbleLine;
    const ink = accent || dark ? '#fff8f2' : ctx.stage.ink;
    // leader leaves from the bubble edge nearest the anchor
    const lx = Math.max(b.x0 + 14, Math.min(b.x1 - 14, b.ax));
    const ly = b.ay > b.cy ? b.y1 : b.y0;
    return (
      <g>
        <line x1={lx} y1={ly} x2={b.ax} y2={b.ay} stroke={accent ? '#b9643f' : '#8f7465'} strokeWidth={1.5} />
        <circle cx={b.ax} cy={b.ay} r={3.6} fill={accent ? '#b9643f' : '#8f7465'} />
        <g filter="url(#pv-lift)">
          <rect x={b.x0} y={b.y0} width={b.w} height={b.h} rx={Math.min(18, b.h / 2)} fill={fill} stroke={stroke} strokeWidth={dark && night ? 1.8 : 1.6} />
        </g>
        {b.lines.map((l, i) => (
          <text key={i} x={b.cx} y={b.y0 + 8 + b.fs * 0.65 + i * b.fs * 1.3} fontSize={b.fs} fontWeight={600} fill={ink} textAnchor="middle" dominantBaseline="central">
            {l}
          </text>
        ))}
      </g>
    );
  },
};

/* ───────────────────────── caption ─────────────────────────
   Upright text facing the viewer, without a tile: one-line results such as `72 == 72 → found`.
   `plate` adds a backing plate (true → the bubble colors, or a palette name). */
const captionBox = (p) => {
  const [x, y, z] = xyz(p.at);
  const [ax, ay] = P(x, y, z);
  const [dx, dy] = p.offset ?? [0, 0];
  const mono = p.mono !== false;
  const tw = textWidth(p.text, p.size, mono) * (mono ? 1 : 1.04);
  const padX = p.plate ? 12 : 2, h = p.size * 1.3 + (p.plate ? 10 : 2);
  const cx = ax + dx + (p.anchor === 'start' ? tw / 2 : p.anchor === 'end' ? -tw / 2 : 0), cy = ay + dy;
  return { cx, cy, tw, h, x0: cx - tw / 2 - padX, y0: cy - h / 2, x1: cx + tw / 2 + padX, y1: cy + h / 2, mono };
};
export const caption = {
  layer: 12,
  noRing: true,
  defaults: { size: 15, weight: 750, anchor: 'middle' },
  bounds(p) {
    const [x, y, z] = xyz(p.at);
    return [x, y, z, x, y, z];
  },
  screenBox(p) {
    const b = captionBox(p);
    return [b.x0, b.y0, b.x1, b.y1];
  },
  render(p, ctx) {
    const b = captionBox(p);
    const plate = p.plate ? (p.plate === true ? null : palOf(p.plate, ctx.theme)) : undefined;
    const fill = plate ? plate.top : ctx.stage.bubble;
    const textColor = p.color && typeof p.color === 'object' ? p.color : null;
    let ink = textColor ? textColor.deep : ctx.stage.ink;
    if (plate) ink = textColor ? inkOn(plate.top, textColor.deep, 3) : inkOn(plate.top, plate.ink);
    return (
      <g>
        {p.plate && (
          <g filter="url(#pv-lift)">
            <rect x={b.x0} y={b.y0} width={b.x1 - b.x0} height={b.h} rx={Math.min(10, b.h / 2)} fill={fill} stroke={plate ? plate.deep : ctx.stage.bubbleLine} strokeWidth={1.3} />
          </g>
        )}
        <text x={b.cx} y={b.cy + 0.5} fontSize={p.size} fontWeight={p.weight} fill={ink} textAnchor="middle" dominantBaseline="central"
          fontFamily={b.mono ? MONO : SYMBOL_FONT} xmlSpace="preserve"
          paintOrder={p.plate ? undefined : 'stroke'} stroke={p.plate ? undefined : ctx.stage.halo} strokeWidth={p.plate ? undefined : 4} strokeLinejoin="round">
          {String(p.text ?? '')}
        </text>
      </g>
    );
  },
};
