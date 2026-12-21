// Solid isometric primitives: slab, box, stack, chip, cells, machine, disk, zone.
import { P, U, C, S, rrect, pathOf, textWidth, fmt } from '../iso.js';
import { pal as palOf } from '../palette.js';
import { Prism, Block, FaceText, Billboard, revealOf, growOf, asArray, MONO } from './common.jsx';

const xyz = (at) => [at?.[0] ?? 0, at?.[1] ?? 0, at?.[2] ?? 0];
const boxBounds = (cx, cy, z, w, d, h) => [cx - w / 2, cy - d / 2, z, cx + w / 2, cy + d / 2, z + h];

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
  defaults: { w: 1, d: 1, h: 1, r: 0.1, color: 'peach', labelSize: 15 },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    return boxBounds(cx, cy, z, p.w, p.d, p.h);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const pal = p.color;
    const fs = Math.min(p.labelSize, p.h * U * 0.55, (p.w * U) / Math.max(1, String(p.label ?? '').length) * 1.5);
    return (
      <g>
        <Block cx={cx} cy={cy} z={z} w={p.w} d={p.d} h={p.h} r={p.r} pal={pal} ctx={ctx} />
        <FaceText face="front" x={cx} y={cy + p.d / 2} z={z + p.h / 2} size={fs} fill={pal.ink} anchor="middle" mono={p.mono}>{p.label}</FaceText>
        <FaceText face="side" x={cx + p.w / 2} y={cy} z={z + p.h / 2} size={Math.min(12, fs)} weight={650} fill={pal.ink} anchor="middle" opacity={0.8} mono={p.mono}>{p.sub}</FaceText>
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
export const stack = {
  defaults: { w: 2.6, d: 1.6, layerH: 0.5, gap: 0.08, color: 'peach', layers: [], labelSize: 14 },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const n = Math.max(1, asArray(p.layers).length, p.minLayers || 0);
    return boxBounds(cx, cy, z, p.w, p.d, n * (p.layerH + p.gap));
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const layers = asArray(p.layers);
    const step = p.layerH + p.gap;
    const fs = Math.min(p.labelSize, p.layerH * U * 0.6);
    const drawLayer = (L, i, k, gone) => {
      const lay = typeof L === 'object' && L ? L : { label: L };
      const pal = palOf(lay.color || p.color, ctx.theme);
      const g = gone ? 1 - (layers._e ?? 1) : growOf(layers, i) * revealOf(p.reveal, i);
      if (g <= 0.001) return null;
      const lift = (1 - g) * 1.4;
      const zz = z + i * step + lift;
      return (
        <g key={k} opacity={g}>
          <Block cx={cx} cy={cy} z={zz} w={p.w} d={p.d} h={p.layerH} r={0.1} pal={pal} ctx={ctx} shadow={i === 0} />
          <FaceText face="front" x={cx - p.w / 2 + 0.22} y={cy + p.d / 2} z={zz + p.layerH / 2} size={fs} fill={pal.ink} mono={p.mono}>{lay.label}</FaceText>
          <FaceText face="side" x={cx + p.w / 2} y={cy} z={zz + p.layerH / 2} size={Math.min(12, fs)} weight={650} fill={pal.ink} anchor="middle" mono opacity={0.85}>{lay.sub}</FaceText>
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
    const [cx, cy, z] = xyz(p.at);
    const n = Math.max(1, asArray(p.layers).length, p.minLayers || 0);
    return <Billboard x={cx} y={cy} z={z + n * (p.layerH + p.gap)} dy={-14 - p.d * U * 0.25} ctx={ctx}>{p.title}</Billboard>;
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
export const chip = {
  defaults: { color: 'peach', face: 'top', size: 'md' },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const { w, d, h } = chipSize(p);
    return boxBounds(cx, cy, z, w, d, h);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { fs, w, d, h } = chipSize(p);
    const pal = p.color;
    const mono = p.mono !== false;
    return (
      <g>
        <Block cx={cx} cy={cy} z={z} w={w} d={d} h={h} r={Math.min(0.16, d / 3)} pal={pal} ctx={ctx} sw={1.2} />
        {p.face === 'front' ? (
          <FaceText face="front" x={cx} y={cy + d / 2} z={z + h / 2} size={Math.min(fs, h * U * 0.62)} fill={pal.ink} anchor="middle" mono={mono}>{p.text}</FaceText>
        ) : (
          <FaceText face="top" x={cx} y={cy} z={z + h} size={fs} fill={pal.ink} anchor="middle" mono={mono}>{p.text}</FaceText>
        )}
      </g>
    );
  },
  overlay(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { d, h } = chipSize(p);
    return <Billboard x={cx} y={cy} z={z + h} dy={-10 - d * U * 0.25} size={11.5} ctx={ctx} muted>{p.title}</Billboard>;
  },
};

/* ───────────────────────── cells ───────────────────────── */
const cellLayout = (p) => {
  const vals = asArray(p.values);
  const fs = p.fontSize || 13;
  const widths = vals.map((v) => {
    const s = typeof v === 'object' && v ? v.v ?? v.text ?? '' : v;
    return p.cellW ?? Math.max(p.size, textWidth(s, fs, p.mono !== false) / U + 0.36);
  });
  const total = widths.reduce((a, b) => a + b, 0) + Math.max(0, vals.length - 1) * p.gap;
  return { vals, widths, total, fs };
};
export const cells = {
  defaults: { size: 0.9, gap: 0.1, h: 0.32, color: 'paper', highlightColor: 'accent', indices: true, values: [] },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const { total } = cellLayout(p);
    return [cx - total / 2, cy - p.size / 2 - (p.label ? 0.6 : 0), z, cx + total / 2, cy + p.size / 2 + (p.indices ? 0.6 : 0), z + p.h];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { vals, widths, total, fs } = cellLayout(p);
    const hl = new Set(asArray(p.highlight));
    let x = cx - total / 2;
    const out = [];
    vals.forEach((v, i) => {
      const cell = typeof v === 'object' && v ? v : { v };
      const w = widths[i];
      const mx = x + w / 2;
      x += w + p.gap;
      const g = growOf(vals, i) * revealOf(p.reveal, i);
      if (g <= 0.001) return;
      const pal = palOf(hl.has(i) ? p.highlightColor : cell.color || p.color, ctx.theme);
      const lift = (1 - g) * 0.9;
      out.push(
        <g key={i} opacity={g}>
          <Block cx={mx} cy={cy} z={z + lift} w={w} d={p.size} h={p.h} r={0.1} pal={pal} ctx={ctx} sw={1.2} />
          <FaceText face="top" x={mx} y={cy} z={z + lift + p.h} size={fs} fill={pal.ink} anchor="middle" mono={p.mono !== false}>{cell.v ?? cell.text}</FaceText>
          {p.indices && (
            <FaceText face="top" x={mx} y={cy + p.size / 2 + 0.32} z={z} size={11} weight={700} fill={ctx.stage.floorInk} anchor="middle" mono>
              {cell.index ?? (Array.isArray(p.indices) ? p.indices[i] : i)}
            </FaceText>
          )}
        </g>,
      );
    });
    return (
      <g>
        {p.label && (
          <FaceText face="top" x={cx - total / 2} y={cy - p.size / 2 - 0.32} z={z} size={12} weight={700} fill={ctx.stage.floorInk} upper>{p.label}</FaceText>
        )}
        {out}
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
    const ringR = Math.min(p.w, p.d) * 0.43;
    const [rx0, ry0] = P(cx, cy, zt);
    const rx = ringR * U * C * Math.SQRT2, ry = ringR * U * S * Math.SQRT2;
    const led = P(cx + p.w / 2 - 0.45, cy + p.d / 2, z + p.h / 2);
    const fs = Math.min(p.labelSize, p.h * U * 0.66);
    return (
      <g>
        <Prism foot={rrect(cx, cy, p.w, p.d, 0.32)} z0={z} z1={zt} pal={base} ctx={ctx} />
        <ellipse cx={rx0} cy={ry0} rx={rx} ry={ry} fill={ctx.stage.glow} opacity={p.busy ? 0.13 : 0.06} />
        {p.busy && (
          <ellipse className="pv-spin" cx={rx0} cy={ry0} rx={rx} ry={ry} fill="none" stroke={ctx.stage.glow} strokeWidth={2.4} strokeDasharray="22 14" strokeLinecap="round" />
        )}
        <g stroke="#cfc6bf" strokeWidth={1.6} strokeLinecap="round">{pins}</g>
        <Block cx={cx} cy={cy} z={zt} w={cw} d={cd} h={ch} r={0.08} pal={chipPal} ctx={ctx} shadow={false} sw={1.2} />
        <FaceText face="top" x={cx} y={cy} z={zt + ch} size={Math.min(20, cw * U * 0.22)} weight={800} fill={chipPal.ink} anchor="middle" spacing="0.04em">{p.chipLabel}</FaceText>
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
    return boxBounds(cx, cy, z, p.r * 2, p.r * 2, p.h + (p.label ? 0 : 0));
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
          <FaceText face="top" x={cx} y={cy + p.r + 0.42} z={z} size={13} weight={700} fill={ctx.stage.floorInk} anchor="middle">{p.label}</FaceText>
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
    return (
      <g>
        <path d={d} fill={pal.top} fillOpacity={p.fill} stroke={pal.deep} strokeOpacity={0.75} strokeWidth={1.6} strokeDasharray={p.dashed ? '7 6' : undefined} strokeLinejoin="round" />
        {p.label && (
          <FaceText face="top" x={cx - p.w / 2 + 0.35} y={cy + p.d / 2 - 0.38} z={z} size={12.5} weight={750} fill={pal.deep} upper>{p.label}</FaceText>
        )}
      </g>
    );
  },
};

export { MONO };
