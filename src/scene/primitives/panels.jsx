// Upright panels and documents: table, code, screen, file, tree.
// Panels stand in the x–z plane and face +y (toward the lower-left of the screen),
// so their text reads along the x axis. Put them toward the back of a scene.
import { P, U, C, rrect, textWidth, fmt, pathOf, hull } from '../iso.js';
import { pal as palOf, inkOn } from '../palette.js';
import { tokenizeLines } from '../../lib/pyhighlight.js';
import { Prism, Block, FaceText, FrontPlane, Billboard, revealOf, growOf, asArray, highlightSet, titleLook, MONO } from './common.jsx';

const xyz = (at) => [at?.[0] ?? 0, at?.[1] ?? 0, at?.[2] ?? 0];

const CODE_COLORS = {
  k: '#c2562e', s: '#3c7440', n: '#a36a12', c: '#9a8f87', f: '#2f6497', d: '#7a4a9c', o: '#6b5d54', p: '#c46c48', x: '#2a221d',
};

/*
 * Upright panels face the viewer: they stand in the vertical plane x − y = const (the same
 * plane the `tree` uses), so text on them is drawn flat — not sheared along an iso face.
 * A panel of width `w` is as wide on screen as w cells (w·U px); its footprint is a thin
 * diagonal strip centred on `at`. Face-local px: x → right, y → down, origin = top-left.
 */
const R2 = Math.SQRT1_2;
/** Half extent along x (and y) of a viewer-facing panel of screen width w cells. */
export const panelHalf = (w) => w / (4 * C);
/** Footprint (world [x,y] points) of a viewer-facing strip: screen width w cells, thickness d cells. */
export function facingFoot(cx, cy, w, d) {
  const u = panelHalf(w), n = (d / 2) * R2;
  return [
    [cx - u - n, cy + u - n], // back-left
    [cx + u - n, cy - u - n], // back-right
    [cx + u + n, cy - u + n], // front-right
    [cx - u + n, cy + u + n], // front-left
  ];
}
/** World bounds of a viewer-facing panel. */
export function panelBounds(cx, cy, z, w, d, H, pad = 0.12) {
  const u = panelHalf(w) + (d / 2) * R2 + pad;
  return [cx - u, cy - u, z, cx + u, cy + u, z + H];
}
/** Exact screen box of a viewer-facing panel (used by the camera instead of its world bounds). */
export function panelScreen(cx, cy, z, w, d, H) {
  const pts = facingFoot(cx, cy, w + 0.3, d + 0.55).flatMap(([x, y]) => [P(x, y, z), P(x, y, z + H)]);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** Screen silhouette (convex polygon) of a viewer-facing panel: its low foot plate and the panel above it. */
export function panelSilhouette(cx, cy, z, w, d, H, foot = true) {
  const pts = [];
  if (foot) for (const [x, y] of facingFoot(cx, cy, w + 0.3, d + 0.55)) pts.push(P(x, y, z), P(x, y, z + 0.1));
  for (const [x, y] of facingFoot(cx, cy, w, d)) pts.push(P(x, y, z), P(x, y, z + H));
  return hull(pts);
}

/** World point on the front face of a viewer-facing panel: fx ∈ [0,1] across, zz = height. */
export function panelPoint(cx, cy, w, d, fx, zz) {
  const u = panelHalf(w), n = (d / 2) * R2;
  const t = -u + fx * 2 * u;
  return [cx + t + n, cy - t + n, zz];
}

/** Focus-ring footprint for a viewer-facing panel. */
const ringOf = (wOf) => (p) => {
  const [cx, cy] = xyz(p.at);
  return facingFoot(cx, cy, wOf(p) + 0.6, (p.depth ?? 0.24) + 0.9);
};
/** Footprint links are clipped to (the panel's foot). */
const polyOf = (wOf) => (p) => {
  const [cx, cy] = xyz(p.at);
  return facingFoot(cx, cy, wOf(p) + 0.3, (p.depth ?? 0.24) + 0.55);
};

/** Upright viewer-facing slab; children are drawn in face-local px (W = w·U wide). */
function Panel({ cx, cy, z, w, H, depth, pal, ctx, children, foot = true, lift = 0 }) {
  const z0 = z + lift + (foot ? 0.1 : 0);
  const [ox, oy] = P(...panelPoint(cx, cy, w, depth, 0, z0 + H));
  return (
    <g>
      {foot && <Prism foot={facingFoot(cx, cy, w + 0.3, depth + 0.55)} z0={z} z1={z + 0.1} pal={palOf('sand', ctx.theme)} ctx={ctx} sw={1.1} />}
      <Prism foot={facingFoot(cx, cy, w, depth)} z0={z0} z1={z0 + H} pal={pal} ctx={ctx} shadow={!foot} sw={1.3} />
      <g transform={`translate(${fmt(ox)},${fmt(oy)})`}>{children}</g>
    </g>
  );
}

/* ───────────────────────── table ───────────────────────── */
const rowKV = (row) => (Array.isArray(row) ? row : [row.k ?? row.key, row.v ?? row.value]);
/** Per-row options: `[k, v, { dim, color }]` or `{ k, v, dim, color }`. */
const rowOpts = (row) => (Array.isArray(row) ? (row[2] && typeof row[2] === 'object' ? row[2] : {}) : row || {});
const tableH = (p) => (p.title ? p.titleH : 0.12) + Math.max(1, asArray(p.rows).length, p.minRows || 0) * p.rowH + 0.24;
const tableGeom = (p) => {
  const rows = asArray(p.rows);
  const keyLen = Math.max(4, ...rows.map((r) => String(rowKV(r)[0] ?? '').length));
  const valLen = Math.max(4, ...rows.map((r) => String(rowKV(r)[1] ?? '').length));
  // with a fixed width, shrink the font so long rows fit instead of spilling off the panel
  const fs = p.w ? Math.max(8.5, Math.min(p.fontSize, (p.w * U - 40) / ((keyLen + valLen) * 0.6))) : p.fontSize;
  const cw = fs * 0.6;
  const keyW = keyLen * cw + 20;
  const w = p.w ?? Math.max(2.6, (keyW + valLen * cw + 18) / U, ((p.title || '').length * 9 + 30) / U);
  return { rows, keyW, w, fs };
};
export const table = {
  defaults: { rowH: 0.46, titleH: 0.52, depth: 0.24, color: 'accent', body: 'paper', rows: [], fontSize: 12.5 },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const { w } = tableGeom(p);
    return panelBounds(cx, cy, z, w, p.depth, tableH(p) + 0.1);
  },
  fitByScreen: true,
  ringFoot: ringOf((p) => tableGeom(p).w),
  footPoly: polyOf((p) => tableGeom(p).w),
  screenBox(p) {
    const [cx, cy, z] = xyz(p.at);
    return panelScreen(cx, cy, z, tableGeom(p).w, p.depth, tableH(p) + 0.1);
  },
  silhouette(p) {
    const [cx, cy, z] = xyz(p.at);
    return panelSilhouette(cx, cy, z, tableGeom(p).w, p.depth, tableH(p) + 0.1);
  },
  anchor(p, ref) {
    const [cx, cy, z] = xyz(p.at);
    const { rows, w } = tableGeom(p);
    const top = z + 0.1 + tableH(p);
    if (ref.row === undefined) {
      // { id, side: 'top' | 'bottom' } → the middle of the panel's top / bottom edge
      if (ref.side === 'top') return panelPoint(cx, cy, w, p.depth, 0.5, top + 0.06);
      if (ref.side === 'bottom') return panelPoint(cx, cy, w, p.depth, 0.5, z + 0.1);
      return null;
    }
    let i = typeof ref.row === 'number' ? ref.row : rows.findIndex((r) => rowKV(r)[0] === ref.row);
    if (i < 0) i += typeof ref.row === 'number' ? rows.length : 1;
    const th = p.title ? p.titleH : 0.12;
    const zz = top - (th + 6 / U + (i + 0.5) * p.rowH);
    // side 'top' / 'bottom': the middle of the row's upper / lower edge
    if (ref.side === 'top') return panelPoint(cx, cy, w, p.depth, 0.5, zz + p.rowH / 2);
    if (ref.side === 'bottom') return panelPoint(cx, cy, w, p.depth, 0.5, zz - p.rowH / 2);
    return panelPoint(cx, cy, w, p.depth, ref.side === 'left' ? 0 : 1, zz);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { rows, keyW, w, fs } = tableGeom(p);
    const head = p.color;
    const body = palOf(p.body, ctx.theme);
    const W = w * U, th = p.title ? p.titleH * U : 0.12 * U, rh = p.rowH * U;
    const tl = titleLook(p.title, p.titleCase);
    const hl = highlightSet(p.highlight);
    const accent = palOf(p.highlightColor || 'accent', ctx.theme);
    const hiInk = p.highlightColor && p.highlightColor !== 'accent' ? inkOn(accent.top, accent.ink) : '#fff';
    return (
      <Panel cx={cx} cy={cy} z={z} w={w} H={tableH(p)} depth={p.depth} pal={body} ctx={ctx}>
        {p.title && (
          <g>
            <rect x={0} y={0} width={W} height={th} fill={head.left} />
            <text x={W / 2} y={th / 2} fill={head.ink === '#ffffff' ? '#fff7f0' : head.ink} fontSize={tl.mono ? 12 : 11} fontWeight={750} letterSpacing={tl.letterSpacing} fontFamily={tl.fontFamily} textAnchor="middle" dominantBaseline="central" style={tl.style}>
              {p.title}
            </text>
          </g>
        )}
        {rows.map((row, i) => {
          const [k, v] = rowKV(row);
          const g = growOf(rows, i) * revealOf(p.reveal, i);
          if (g <= 0.001) return null;
          const y = th + 6 + i * rh;
          const on = hl.has(i) || hl.has(k);
          const o = rowOpts(row);
          const rp = !on && o.color ? palOf(o.color, ctx.theme) : null;
          return (
            <g key={i} opacity={g * (o.dim && !on ? 0.42 : 1)} transform={g < 1 ? `translate(${fmt((1 - g) * -18)},0)` : undefined}>
              {i % 2 === 0 && !on && !rp && <rect x={4} y={y + 1} width={W - 8} height={rh - 2} rx={4} fill={body.right} opacity={0.55} />}
              {rp && <rect x={3} y={y + 1} width={W - 6} height={rh - 2} rx={5} fill={rp.top} />}
              {on && <rect x={3} y={y + 1} width={W - 6} height={rh - 2} rx={5} fill={accent.top} />}
              <text x={11} y={y + rh / 2} fontFamily={MONO} fontSize={fs} fontWeight={700} fill={on ? hiInk : rp ? rp.ink : '#8a5a40'} dominantBaseline="central">
                {k}
              </text>
              <text x={keyW} y={y + rh / 2} fontFamily={MONO} fontSize={fs} fontWeight={600} fill={on ? hiInk : rp ? rp.ink : '#2a221d'} dominantBaseline="central" xmlSpace="preserve">
                {v}
              </text>
            </g>
          );
        })}
      </Panel>
    );
  },
};

/* ───────────────────────── code ───────────────────────── */
const codeLines = (p) => (p.lines ? asArray(p.lines) : String(p.code ?? '').replace(/\n$/, '').split('\n'));
const codeGeom = (p) => {
  const lines = codeLines(p);
  const gutter = (p.lineNumbers ? 30 : 12) + (p.breakpoints ? 12 : 0);
  const maxLen = Math.max(8, ...lines.map((l) => l.length), (p.title || '').length + 6);
  const extra = gutter + 22 + (p.marks ? 16 : 0);
  const w = p.w ?? Math.max(3, (maxLen * p.fontSize * 0.6 + extra) / U);
  const codeLen = Math.max(1, ...lines.map((l) => l.length));
  const fs = p.w ? Math.max(8.5, Math.min(p.fontSize, (p.w * U - extra) / (codeLen * 0.6))) : p.fontSize;
  const H = p.titleH + lines.length * p.lineH + 0.24;
  return { lines, gutter, w, H, fs };
};
export const code = {
  defaults: { title: 'hello.py', fontSize: 12.5, lineH: 0.5, titleH: 0.5, depth: 0.24, lineNumbers: true, color: 'paper' },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const { w, H } = codeGeom(p);
    return panelBounds(cx, cy, z, w, p.depth, H + 0.1);
  },
  fitByScreen: true,
  ringFoot: ringOf((p) => codeGeom(p).w),
  footPoly: polyOf((p) => codeGeom(p).w),
  screenBox(p) {
    const [cx, cy, z] = xyz(p.at);
    const { w, H } = codeGeom(p);
    return panelScreen(cx, cy, z, w, p.depth, H + 0.1);
  },
  silhouette(p) {
    const [cx, cy, z] = xyz(p.at);
    const { w, H } = codeGeom(p);
    return panelSilhouette(cx, cy, z, w, p.depth, H + 0.1);
  },
  anchor(p, ref) {
    if (ref.line === undefined) return null;
    const [cx, cy, z] = xyz(p.at);
    const { lines, w, H } = codeGeom(p);
    const n = Math.max(1, Math.min(lines.length, ref.line < 0 ? lines.length + 1 + ref.line : ref.line));
    const zz = z + 0.1 + H - (p.titleH + 6 / U + (n - 0.5) * p.lineH);
    return panelPoint(cx, cy, w, p.depth, ref.side === 'left' ? 0 : 1, zz);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { lines, gutter, w, H, fs } = codeGeom(p);
    const toks = tokenizeLines(lines.join('\n'));
    const W = w * U, th = p.titleH * U, lh = p.lineH * U;
    const hl = highlightSet(p.highlight);
    const bps = new Set(asArray(p.breakpoints));
    const marks = p.marks || {};
    const accent = palOf('accent', ctx.theme);
    const MARK = {
      run: { pal: palOf('mint', ctx.theme), sym: '✓' },
      next: { pal: accent, sym: '›' },
      error: { pal: palOf('rose', ctx.theme), sym: '✕' },
    };
    return (
      <Panel cx={cx} cy={cy} z={z} w={w} H={H} depth={p.depth} pal={p.color} ctx={ctx}>
        <rect x={0} y={0} width={W} height={th} fill="#3a3330" />
        {['#e8806a', '#e9b44c', '#8fc37a'].map((c, i) => (
          <circle key={c} cx={12 + i * 12} cy={th / 2} r={3.6} fill={c} />
        ))}
        <text x={W / 2 + 14} y={th / 2} fontFamily={MONO} fontSize={11.5} fontWeight={600} fill="#f3e9e1" textAnchor="middle" dominantBaseline="central">
          {p.title}
        </text>
        {toks.map((line, i) => {
          const g = growOf(lines, i) * revealOf(p.reveal, i);
          if (g <= 0.001) return null;
          const y = th + 6 + i * lh;
          const on = hl.has(i + 1);
          const mk = MARK[marks[i + 1]];
          return (
            <g key={i} opacity={g}>
              {mk && marks[i + 1] !== 'next' && <rect x={3} y={y + 1} width={W - 6} height={lh - 2} rx={4} fill={mk.pal.top} opacity={0.85} />}
              {mk && marks[i + 1] === 'next' && (
                <rect x={3.5} y={y + 1.5} width={W - 7} height={lh - 3} rx={4} fill="none" stroke={accent.deep} strokeWidth={1.4} strokeDasharray="4 3" />
              )}
              {mk && (
                <text x={W - 10} y={y + lh / 2} fontSize={13} fontWeight={800} fill={mk.pal.deep} textAnchor="end" dominantBaseline="central">{mk.sym}</text>
              )}
              {on && <rect x={3} y={y + 1} width={W - 6} height={lh - 2} rx={4} fill={accent.top} opacity={0.5} />}
              {on && <path d={`M5 ${fmt(y + lh / 2 - 5)}l7 5-7 5z`} fill={accent.deep} />}
              {bps.has(i + 1) && <circle cx={p.lineNumbers ? 10 : 8} cy={y + lh / 2} r={4.6} fill="#d9534f" stroke="#a8322e" strokeWidth={1} />}
              {p.lineNumbers && (
                <text x={gutter - 9} y={y + lh / 2} fontFamily={MONO} fontSize={Math.min(fs, p.fontSize - 1.5)} fill={on ? accent.deep : '#b3a69c'} fontWeight={on ? 750 : 500} textAnchor="end" dominantBaseline="central">
                  {i + 1}
                </text>
              )}
              <text x={gutter} y={y + lh / 2} fontFamily={MONO} fontSize={fs} dominantBaseline="central" xmlSpace="preserve" fontWeight={on ? 650 : 500}>
                {line.map((t, j) => (
                  <tspan key={j} fill={CODE_COLORS[t.t] || CODE_COLORS.x} fontStyle={t.t === 'c' ? 'italic' : undefined}>
                    {t.v}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
      </Panel>
    );
  },
};

/* ───────────────────────── screen ───────────────────────── */
const screenGeom = (p) => {
  const lines = asArray(p.lines);
  const rows = p.rows ?? Math.max(4, lines.length + 1);
  const H = rows * p.lineH + 0.78;
  // without `wrap`, long lines shrink the font to fit the screen width (like code / table panels);
  // a line being typed counts at its full length (`_typingFull`, set by the type track), so the
  // font is settled before the typing starts instead of shrinking as it goes
  const typed = p._typingFull ?? p.typing;
  const longest = Math.max(1, ...lines.map((l) => String(l).length), typed !== undefined && typed !== null ? String(typed).length : 0);
  const fs = p.wrap ? p.fontSize : Math.max(8, Math.min(p.fontSize, (p.w * U - 30) / (longest * 0.6)));
  return { lines, rows, H, fs };
};
/**
 * Break a line into pieces of at most `max` characters at spaces (a word longer than a whole row
 * is cut where it must). Leading indentation stays on the first piece.
 */
export function wrapWords(s, max) {
  const out = [];
  let rest = s;
  while (rest.length > max) {
    const lead = rest.length - rest.trimStart().length;
    let cut = rest.lastIndexOf(' ', max);
    if (cut <= lead) {
      out.push(rest.slice(0, max));
      rest = rest.slice(max);
      continue;
    }
    out.push(rest.slice(0, cut));
    rest = rest.slice(cut + 1);
  }
  out.push(rest);
  return out;
}
/** Display rows of a screen: wrapped (if `wrap`), then scrolled so the last `rows` show. */
const screenRows = (p, lines, rows, fs = p.fontSize) => {
  const all = p.typing !== undefined && p.typing !== null ? [...lines, String(p.typing)] : lines;
  const max = Math.max(4, Math.floor((p.w * U - 28) / (fs * 0.6)));
  const out = [];
  all.forEach((ln, i) => {
    const s = String(ln);
    const typing = i >= lines.length;
    if (!p.wrap || s.length <= max) return out.push({ s, i, typing, first: true });
    wrapWords(s, max).forEach((part, k) => out.push({ s: part, i, typing, first: k === 0 }));
  });
  return out.length > rows ? out.slice(out.length - rows) : out;
};
export const screen = {
  defaults: { w: 4.2, lineH: 0.5, fontSize: 12, depth: 0.3, color: 'gray', title: 'Terminal', caret: true },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const { H } = screenGeom(p);
    return panelBounds(cx, cy, z, p.w, p.depth, 0.55 + H);
  },
  fitByScreen: true,
  ringFoot: ringOf((p) => p.w),
  footPoly: polyOf((p) => p.w),
  screenBox(p) {
    const [cx, cy, z] = xyz(p.at);
    const { H } = screenGeom(p);
    const b = panelScreen(cx, cy - 0.06, z + 0.55, p.w, p.depth, H);
    const [, fy] = P(cx, cy + 0.6, z);
    return [b[0], b[1], b[2], Math.max(b[3], fy)];
  },
  silhouette(p) {
    const [cx, cy, z] = xyz(p.at);
    const { H } = screenGeom(p);
    return hull([...panelSilhouette(cx, cy - 0.06, z + 0.55, p.w, p.depth, H, false), P(cx - 0.75, cy + 0.6, z), P(cx + 0.75, cy + 0.6, z)]);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { lines, H } = screenGeom(p);
    const W = p.w * U, lh = p.lineH * U;
    const stand = palOf('gray', ctx.theme);
    const { rows, fs } = screenGeom(p);
    const shown = screenRows(p, lines, rows, fs);
    const hl = highlightSet(p.highlight);
    const tl = titleLook(p.title, p.titleCase);
    const top0 = 0.5 * U + 12;
    const lastY = top0 + (shown.length - 1) * lh;
    const last = shown.length ? shown[shown.length - 1].s : '';
    const caretX = 14 + last.length * fs * 0.6 + 2;
    return (
      <g>
        <Block cx={cx} cy={cy + 0.1} z={z} w={1.5} d={1} h={0.1} r={0.14} pal={stand} ctx={ctx} />
        <Block cx={cx} cy={cy} z={z + 0.1} w={0.32} d={0.22} h={0.5} r={0.04} pal={stand} ctx={ctx} shadow={false} />
        <Panel cx={cx} cy={cy - 0.06} z={z + 0.55} w={p.w} H={H} depth={p.depth} pal={p.color} ctx={ctx} foot={false}>
          <rect x={6} y={6} width={W - 12} height={H * U - 12} rx={5} fill={ctx.stage.screenBg} />
          <text x={W - 14} y={17} fontSize={tl.mono ? 10 : 9} fontWeight={700} letterSpacing={tl.mono ? '0.02em' : '0.12em'} fontFamily={tl.fontFamily} fill="#8f8680" textAnchor="end" dominantBaseline="central" style={tl.style}>
            {p.title}
          </text>
          {shown.map(({ s, i, typing, first }, r) => {
            const src = String(typing ? p.typing : lines[i]);
            const m = first ? /^(\$ |>>> |\.\.\. )/.exec(s) : null;
            const isErr = /^(Traceback|\w+Error\b|\s+File ")/.test(src);
            const g = !typing ? growOf(lines, i) * revealOf(p.reveal, i) : 1;
            if (g <= 0.001) return null;
            const on = !typing && hl.has(i + 1);
            return (
              <g key={r}>
              {on && <rect x={9} y={top0 + r * lh - lh / 2 + 1} width={W - 18} height={lh - 2} rx={3} fill="#f3a478" opacity={0.22 * g} />}
              <text x={14} y={top0 + r * lh} fontFamily={MONO} fontSize={fs} fontWeight={600} fill={isErr ? '#ffb3a7' : ctx.stage.screenInk} dominantBaseline="central" xmlSpace="preserve" opacity={g}>
                {m ? (
                  <>
                    <tspan fill="#f3a478">{m[1]}</tspan>
                    {s.slice(m[1].length)}
                  </>
                ) : (
                  s
                )}
              </text>
              </g>
            );
          })}
          {p.caret && <rect className="pv-blink" x={caretX} y={lastY - 7} width={7} height={14} fill="#f3a478" opacity={0.9} />}
        </Panel>
      </g>
    );
  },
};

/* ───────────────────────── file ───────────────────────── */
/** Floor-label ink: `labelColor` (palette name → its deep tone, or #hex), else contrast-aware. */
function labelInk(p, ctx, x, y, z) {
  if (p.labelColor) return typeof p.labelColor === 'string' && p.labelColor[0] === '#' ? p.labelColor : palOf(p.labelColor, ctx.theme).deep;
  return ctx.floorInk ? ctx.floorInk(x, y, z, p.id) : ctx.stage.floorInk;
}
/**
 * The floor name of a file: 13px, unless another file stands beside it in the same row (same y and
 * z, closer than the name is long) — then it shrinks (down to 10.5px) and, if still too long, ends
 * in an ellipsis, so neighbouring names never run into each other.
 */
function fileLabel(p, ctx, s) {
  const str = String(s ?? '');
  const [cx, cy, z] = xyz(p.at);
  let room = Infinity;
  for (const [id, f] of ctx.lookup || []) {
    if (id === p.id || f.it.type !== 'file' || (f.props._out ?? 1) < 0.5) continue;
    const [x, y, zz] = xyz(f.props.at);
    if (Math.abs(y - cy) < 0.6 && Math.abs(zz - z) < 0.06) room = Math.min(room, Math.abs(x - cx));
  }
  const full = textWidth(str, 13, true);
  const avail = (room - 0.16) * U;
  if (!isFinite(room) || full <= avail) return { text: str, size: 13 };
  const size = Math.max(10.5, (13 * avail) / full);
  const fit = Math.max(3, Math.floor(avail / (size * 0.6)));
  return { text: str.length > fit ? str.slice(0, fit - 1) + '…' : str, size };
}
export const file = {
  defaults: { w: 1.35, h: 1.75, depth: 0.08, color: 'paper' },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    return [cx - p.w / 2, cy - 0.2, z, cx + p.w / 2, cy + 0.9, z + p.h];
  },
  /** Link labels keep clear of the page itself and of its floor name (not of the empty floor around). */
  labelAvoid(p) {
    const [cx, cy, z] = xyz(p.at);
    const box = (pts) => {
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    };
    const page = box([P(cx - p.w / 2, cy, z), P(cx + p.w / 2, cy, z), P(cx - p.w / 2, cy, z + p.h), P(cx + p.w / 2, cy, z + p.h)]);
    const name = box([P(cx - p.w / 2, cy + 0.4, z), P(cx + p.w / 2, cy + 0.7, z)]);
    return [page, name];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const pal = p.color;
    const name = p.name ?? 'hello.py';
    const kind = p.kind ?? (name.split('.').pop() || 'txt');
    const badgePal = palOf(kind === 'py' ? 'sky' : kind === 'pyc' ? 'lilac' : 'gray', ctx.theme);
    const W = p.w * U, Hh = p.h * U, f = 15;
    const bars = [0.72, 0.5, 0.82, 0.38, 0.64, 0.56];
    const binary = ['01001100', '10110010', '00101101', '11010011', '01100101', '10011010'];
    const text = p.text ? asArray(p.text) : null;
    const lab = fileLabel(p, ctx, p.label ?? name);
    return (
      <g>
        <Prism foot={rrect(cx, cy, p.w, p.depth, 0, 1)} z0={z} z1={z + p.h} pal={pal} ctx={ctx} sw={1.3} />
        <FrontPlane x={cx - p.w / 2} y={cy + p.depth / 2} z={z + p.h}>
          <path d={`M${W - f} 0 L${W} ${f} L${W - f} ${f} Z`} fill={pal.right} stroke={pal.line} strokeWidth={1.1} strokeLinejoin="round" />
          {text
            ? text.slice(0, 7).map((t, i) => (
                <text key={i} x={8} y={16 + i * 11} fontFamily={MONO} fontSize={7.6} fontWeight={600} fill="#6b5d54" xmlSpace="preserve">
                  {t}
                </text>
              ))
            : kind === 'pyc'
              ? binary.map((b, i) => (
                  <text key={i} x={9} y={17 + i * 11} fontFamily={MONO} fontSize={8.4} fontWeight={700} fill={badgePal.ink} opacity={0.75}>
                    {b}
                  </text>
                ))
              : bars.map((b, i) => (
                  <rect key={i} x={9 + (i % 3 === 2 ? 8 : 0)} y={12 + i * 10} width={(W - 26) * b} height={4} rx={2} fill={i % 2 ? '#d9c6b8' : '#e5a27f'} />
                ))}
          <rect x={8} y={Hh - 24} width={kind.length * 8 + 12} height={16} rx={4} fill={badgePal.left} stroke={pal.line} strokeWidth={0.9} />
          <text x={8 + (kind.length * 8 + 12) / 2} y={Hh - 16} fontSize={9.5} fontWeight={800} fill={badgePal.ink} textAnchor="middle" dominantBaseline="central" letterSpacing="0.06em">
            {kind.toUpperCase()}
          </text>
        </FrontPlane>
        <FaceText face="top" x={cx} y={cy + 0.55} z={z} size={lab.size} weight={700} fill={labelInk(p, ctx, cx, cy + 0.55, z)} anchor="middle" mono>
          {lab.text}
        </FaceText>
      </g>
    );
  },
};

/* ───────────────────────── tree ─────────────────────────
   The tree stands in the plane that faces the viewer (world direction x = -y),
   so it reads like a normal top-down diagram. Nodes are keycaps. */
function layoutTree(root) {
  const nodes = [];
  const edges = [];
  let leaf = 0;
  let maxLevel = 0;
  const walk = (n, level, parent, path = '') => {
    const node = { ...n, level, parent, path, children: undefined };
    nodes.push(node);
    maxLevel = Math.max(maxLevel, level);
    const kids = asArray(n.children);
    if (!kids.length) node.pos = leaf++;
    else {
      const ps = kids.map((k, j) => walk(k, level + 1, node, path === '' ? String(j) : `${path}.${j}`).pos);
      node.pos = (ps[0] + ps[ps.length - 1]) / 2;
    }
    if (parent) edges.push([parent, node]);
    return node;
  };
  if (root) walk(root, 0, null);
  const bfs = nodes.slice().sort((a, b) => a.level - b.level || a.pos - b.pos);
  bfs.forEach((n, i) => (n.order = i));
  return { nodes, edges, leaves: Math.max(1, leaf), maxLevel };
}
const treeGeom = (p) => {
  const t = layoutTree(p.root);
  const [cx, cy, z] = xyz(p.at);
  for (const n of t.nodes) n.w = textWidth(n.label, p.fontSize, true) + 24;
  // leaves get packed left→right by their widths (min distance gapX cells); parents centre over children
  const leaves = t.nodes.filter((n) => !t.nodes.some((m) => m.parent === n)).sort((a, b) => a.pos - b.pos);
  let x = 0;
  leaves.forEach((n, i) => {
    if (i > 0) x += Math.max(p.gapX * U, (leaves[i - 1].w + n.w) / 2 + 14);
    n.px = x;
  });
  const byLevel = t.nodes.slice().sort((a, b) => b.level - a.level);
  for (const n of byLevel) {
    const kids = t.nodes.filter((m) => m.parent === n);
    if (kids.length) n.px = (Math.min(...kids.map((k) => k.px)) + Math.max(...kids.map((k) => k.px))) / 2;
  }
  const mid = x / 2;
  for (const n of t.nodes) {
    const u = (n.px - mid) / (2 * 0.8660254 * U);
    const zz = z + 0.35 + (t.maxLevel - n.level) * p.gapZ;
    n.world = [cx + u, cy - u, zz];
    [n.sx, n.sy] = P(cx + u, cy - u, zz);
  }
  const top = z + 0.35 + t.maxLevel * p.gapZ;
  return { ...t, top };
};
const KEY_H = 24, KEY_T = 5;
export const tree = {
  defaults: { gapX: 1.2, gapZ: 1.15, color: 'paper', highlightColor: 'accent', fontSize: 12.5 },
  noRing: true,
  anchor(p, ref) {
    if (ref.node === undefined) return null;
    const g = treeGeom(p);
    const key = String(ref.node);
    const n = g.nodes.find((m) => m.id === ref.node) || g.nodes.find((m) => m.path === key || (key === 'root' && m.level === 0)) || g.nodes.find((m) => m.label === ref.node);
    if (!n) return null;
    // top edge of the keycap (KEY_H/2 px above its centre)
    return [n.world[0], n.world[1], n.world[2] + KEY_H / 2 / U];
  },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const g = treeGeom(p);
    return [cx - 0.3, cy - 0.3, z, cx + 0.3, cy + 0.3, g.top + 0.4];
  },
  /** A link to the tree as a whole ends at the edge of its node nearest the other end, not on the floor. */
  linkTarget(p, toward) {
    const g = treeGeom(p);
    if (!g.nodes.length) return xyz(p.at);
    const [tx, ty] = P(...toward);
    const vis = g.nodes.filter((n) => revealOf(p.reveal, n.order) > 0.5);
    const pool = vis.length ? vis : g.nodes;
    const n = pool.reduce((m, q) => (Math.hypot(q.sx - tx, q.sy - ty) < Math.hypot(m.sx - tx, m.sy - ty) ? q : m), pool[0]);
    const dx = tx - n.sx, dy = ty - (n.sy + KEY_T / 2);
    const [x, y, zz] = n.world;
    if (Math.abs(dy) / (KEY_H / 2 + KEY_T + 6) >= Math.abs(dx) / (n.w / 2 + 6)) {
      return dy < 0 ? [x, y, zz + (KEY_H / 2 + 3) / U] : [x, y, zz - (KEY_H / 2 + KEY_T + 3) / U];
    }
    const u = ((n.w / 2 + 4) / (2 * C * U)) * Math.sign(dx);
    return [x + u, y - u, zz - KEY_T / 2 / U];
  },
  screenBox(p) {
    const g = treeGeom(p);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of g.nodes) {
      x0 = Math.min(x0, n.sx - n.w / 2); x1 = Math.max(x1, n.sx + n.w / 2);
      y0 = Math.min(y0, n.sy - KEY_H / 2 - (p.title ? 26 : 0)); y1 = Math.max(y1, n.sy + KEY_H / 2 + KEY_T);
    }
    const [, fy] = P(...xyz(p.at));
    return [x0, y0, x1, Math.max(y1, fy + 10)];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const g = treeGeom(p);
    const hl = highlightSet(p.highlight);
    const vis = (n) => revealOf(p.reveal, n.order);
    const [fx, fy] = P(cx, cy, z);
    const xs = g.nodes.map((n) => n.sx);
    const half = (Math.max(...xs) - Math.min(...xs)) / 2 + 40;
    return (
      <g>
        <ellipse cx={fx} cy={fy} rx={half * 0.75} ry={half * 0.14} fill={ctx.stage.shadow} filter="url(#pv-soft)" opacity={0.7} />
        {g.edges.map(([a, b], i) => {
          const o = Math.min(vis(a), vis(b)) * (b.dim ? 0.38 : 1);
          if (o <= 0.001) return null;
          const ay = a.sy + KEY_H / 2 + KEY_T, by = b.sy - KEY_H / 2;
          const my = (ay + by) / 2;
          return (
            <path key={i} opacity={o} d={`M${fmt(a.sx)} ${fmt(ay)}C${fmt(a.sx)} ${fmt(my)} ${fmt(b.sx)} ${fmt(my)} ${fmt(b.sx)} ${fmt(by)}`} fill="none" stroke={ctx.stage.link} strokeWidth={1.7} strokeLinecap="round" />
          );
        })}
        {g.nodes.map((n, i) => {
          const o = vis(n);
          if (o <= 0.001) return null;
          const on = hl.has(n.id) || hl.has(n.label);
          const pal = palOf(on ? p.highlightColor : n.color || p.color, ctx.theme);
          const lift = (1 - o) * 10;
          const x = n.sx - n.w / 2, y = n.sy - KEY_H / 2 - lift;
          const faint = n.dim && !on ? 0.38 : 1;
          return (
            <g key={i} opacity={o * faint}>
              {on && <rect x={x - 5} y={y - 5} width={n.w + 10} height={KEY_H + KEY_T + 10} rx={12} fill="none" stroke={ctx.stage.glow} strokeWidth={2.2} className="pv-ring" />}
              <rect x={x} y={y + KEY_T} width={n.w} height={KEY_H} rx={8} fill={pal.right} stroke={pal.line} strokeWidth={1.3} />
              <rect x={x} y={y} width={n.w} height={KEY_H} rx={8} fill={pal.top} stroke={pal.line} strokeWidth={1.3} />
              <text x={n.sx} y={y + KEY_H / 2 + 0.5} fontFamily={MONO} fontSize={p.fontSize} fontWeight={on ? 800 : 700} fill={pal.ink} textAnchor="middle" dominantBaseline="central">
                {n.label}
              </text>
            </g>
          );
        })}
      </g>
    );
  },
  overlay(p, ctx) {
    if (!p.title) return null;
    const g = treeGeom(p);
    const root = g.nodes[0];
    if (!root) return null;
    const tl = titleLook(p.title, p.titleCase);
    return (
      <text x={root.sx} y={root.sy - KEY_H / 2 - 14} fontSize={tl.mono ? 12.5 : 12} fontWeight={750} fill={ctx.stage.muted} textAnchor="middle" letterSpacing={tl.mono ? '0.02em' : '0.08em'} fontFamily={tl.fontFamily} style={tl.style}
        paintOrder="stroke" stroke={ctx.stage.halo} strokeWidth={4} strokeLinejoin="round">
        {p.title}
      </text>
    );
  },
};

/* ───────────────────────── grid ─────────────────────────
   A multi-column table on an upright panel: a head row and data rows (trace tables). */
const gridGeom = (p) => {
  const rows = asArray(p.rows).map((r) => asArray(r));
  const head = asArray(p.head);
  const ncol = Math.max(head.length, ...rows.map((r) => r.length), 1);
  const cw = p.fontSize * 0.6;
  const colPx = Array.from({ length: ncol }, (_, c) => {
    if (p.colW?.[c]) return p.colW[c] * U;
    const len = Math.max(2, String(head[c] ?? '').length * 1.05, ...rows.map((r) => String(r[c] ?? '').length));
    return len * cw + 22;
  });
  const inner = colPx.reduce((a, b) => a + b, 0) + 8;
  const w = p.w ?? Math.max(2.4, inner / U, ((p.title || '').length * 9 + 30) / U);
  // stretch columns to fill a wider panel
  const k = (w * U - 8) / (inner - 8);
  const cols = colPx.map((c) => c * k);
  const titleH = p.title ? p.titleH : 0.1;
  const H = titleH + (head.length ? p.headH : 0) + Math.max(1, rows.length, p.minRows || 0) * p.rowH + 0.16;
  return { rows, head, cols, w, H, titleH };
};
export const grid = {
  defaults: { rowH: 0.46, headH: 0.46, titleH: 0.5, depth: 0.24, color: 'accent', body: 'paper', rows: [], fontSize: 12.5 },
  fitByScreen: true,
  ringFoot: ringOf((p) => gridGeom(p).w),
  footPoly: polyOf((p) => gridGeom(p).w),
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const g = gridGeom(p);
    return panelBounds(cx, cy, z, g.w, p.depth, g.H + 0.1);
  },
  screenBox(p) {
    const [cx, cy, z] = xyz(p.at);
    const g = gridGeom(p);
    return panelScreen(cx, cy, z, g.w, p.depth, g.H + 0.1);
  },
  silhouette(p) {
    const [cx, cy, z] = xyz(p.at);
    const g = gridGeom(p);
    return panelSilhouette(cx, cy, z, g.w, p.depth, g.H + 0.1);
  },
  anchor(p, ref) {
    if (ref.row === undefined && ref.col === undefined) return null;
    const [cx, cy, z] = xyz(p.at);
    const g = gridGeom(p);
    const n = g.rows.length;
    const r = ref.row === undefined ? -1 : ref.row < 0 ? n + ref.row : ref.row;
    const topPx = (g.titleH + (g.head.length ? p.headH : 0)) * U + 4;
    const yPx = r < 0 ? (g.titleH + p.headH / 2) * U : topPx + (r + 0.5) * p.rowH * U;
    let fx = ref.side === 'left' ? 0 : 1;
    if (ref.col !== undefined) {
      const c = Math.max(0, Math.min(g.cols.length - 1, ref.col));
      fx = (4 + g.cols.slice(0, c).reduce((a, b) => a + b, 0) + g.cols[c] / 2) / (g.w * U);
    }
    return panelPoint(cx, cy, g.w, p.depth, fx, z + 0.1 + g.H - yPx / U);
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const g = gridGeom(p);
    const headPal = p.color;
    const body = palOf(p.body, ctx.theme);
    const accent = palOf('accent', ctx.theme);
    const W = g.w * U, th = g.titleH * U, hh = g.head.length ? p.headH * U : 0, rh = p.rowH * U;
    const tl = titleLook(p.title, p.titleCase);
    const hl = highlightSet(p.highlight);
    const marks = asArray(p.mark).filter(Array.isArray);
    const hlCols = new Set(asArray(p.highlightCol));
    const xs = [];
    let x = 4;
    for (const c of g.cols) { xs.push(x); x += c; }
    const top = th + hh + 4;
    return (
      <Panel cx={cx} cy={cy} z={z} w={g.w} H={g.H} depth={p.depth} pal={body} ctx={ctx}>
        {p.title && (
          <g>
            <rect x={0} y={0} width={W} height={th} fill={headPal.left} />
            <text x={W / 2} y={th / 2} fill={headPal.ink === '#ffffff' ? '#fff7f0' : headPal.ink} fontSize={tl.mono ? 12 : 11} fontWeight={750} letterSpacing={tl.letterSpacing} fontFamily={tl.fontFamily} textAnchor="middle" dominantBaseline="central" style={tl.style}>
              {p.title}
            </text>
          </g>
        )}
        {hlCols.size > 0 && [...hlCols].map((c) => xs[c] !== undefined && (
          <rect key={'hc' + c} x={xs[c] + 1} y={th + 2} width={g.cols[c] - 2} height={g.H * U - th - 6} rx={4} fill={accent.top} opacity={0.18} />
        ))}
        {g.head.length > 0 && (
          <g>
            <line x1={4} x2={W - 4} y1={th + hh} y2={th + hh} stroke={body.deep} strokeWidth={1.2} />
            {g.head.map((h, c) => (
              <text key={c} x={xs[c] + g.cols[c] / 2} y={th + hh / 2 + 1} fontSize={11} fontWeight={800} fill="#8a5a40" textAnchor="middle" dominantBaseline="central" letterSpacing="0.04em">
                {h}
              </text>
            ))}
          </g>
        )}
        {g.rows.map((row, i) => {
          const o = growOf(g.rows, i) * revealOf(p.reveal, i);
          if (o <= 0.001) return null;
          const y = top + i * rh;
          const on = hl.has(i);
          return (
            <g key={i} opacity={o} transform={o < 1 ? `translate(0,${fmt((1 - o) * -8)})` : undefined}>
              {i % 2 === 1 && !on && <rect x={4} y={y + 1} width={W - 8} height={rh - 2} rx={4} fill={body.right} opacity={0.55} />}
              {on && <rect x={3} y={y + 1} width={W - 6} height={rh - 2} rx={5} fill={accent.top} />}
              {row.map((v, c) => {
                const mk = marks.some(([r, cc]) => r === i && cc === c);
                return (
                  <g key={c}>
                    {mk && <rect x={xs[c] + 2} y={y + 2} width={g.cols[c] - 4} height={rh - 4} rx={4} fill="none" stroke={accent.deep} strokeWidth={1.8} />}
                    <text x={xs[c] + g.cols[c] / 2} y={y + rh / 2} fontFamily={MONO} fontSize={p.fontSize} fontWeight={mk || on ? 750 : 600} fill={on ? '#fff' : '#2a221d'} textAnchor="middle" dominantBaseline="central" xmlSpace="preserve">
                      {v}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </Panel>
    );
  },
};

/* ───────────────────────── diamond ─────────────────────────
   A decision gate (if / while): a flowchart diamond floating above its floor shadow,
   facing the viewer. `yes` / `no` labels sit at its right / left corners. */
const pillW = (text) => textWidth(text, 11.5, true) + 16;
const diamondGeom = (p) => {
  const [cx, cy, z] = xyz(p.at);
  const zc = z + p.h;
  const [sx, sy] = P(cx, cy, zc);
  const A = Math.max((p.w * U) / 2, textWidth(p.text, p.fontSize, true) / 2 + 36);
  const B = Math.max(26, A * 0.48);
  return { cx, cy, z, zc, sx, sy, A, B };
};
export const diamond = {
  defaults: { w: 2.6, h: 0.75, color: 'butter', fontSize: 13.5 },
  noRing: true,
  bounds(p) {
    const g = diamondGeom(p);
    return [g.cx - 0.3, g.cy - 0.3, g.z, g.cx + 0.3, g.cy + 0.3, g.zc + g.B / U];
  },
  screenBox(p) {
    const g = diamondGeom(p);
    const lab = (s) => (s ? pillW(s) + 6 : 0);
    const tw = p.title ? textWidth(p.title, 13) / 2 + 4 : 0;
    return [Math.min(g.sx - g.A - lab(p.no), g.sx - tw), g.sy - g.B - 4 - (p.title ? 26 : 0), Math.max(g.sx + g.A + lab(p.yes), g.sx + tw), Math.max(g.sy + g.B + 8, P(g.cx, g.cy, g.z)[1] + 8)];
  },
  /** What link labels keep clear of: the yes / no pills. */
  labelAvoid(p) {
    const g = diamondGeom(p);
    const out = [];
    if (p.yes) out.push([g.sx + g.A + 6, g.sy - 10, g.sx + g.A + 6 + pillW(p.yes), g.sy + 10]);
    if (p.no) out.push([g.sx - g.A - 6 - pillW(p.no), g.sy - 10, g.sx - g.A - 6, g.sy + 10]);
    return out;
  },
  anchor(p, ref) {
    const g = diamondGeom(p);
    // left / right attach outside the yes / no pills, so links don't run underneath them
    const side = (text) => (g.A + (text ? 6 + pillW(text) + 3 : 0)) / (2 * C * U);
    switch (ref.side) {
      case 'left': { const k = side(p.no); return [g.cx - k, g.cy + k, g.zc]; }
      case 'right': { const k = side(p.yes); return [g.cx + k, g.cy - k, g.zc]; }
      case 'top': return [g.cx, g.cy, g.zc + g.B / U];
      case 'bottom': return [g.cx, g.cy, g.zc - g.B / U];
      default: return null;
    }
  },
  render(p, ctx) {
    const g = diamondGeom(p);
    const pal = p.color;
    const accent = palOf('accent', ctx.theme);
    const T = 6;
    const dia = (dy) => `M${fmt(g.sx)} ${fmt(g.sy - g.B + dy)}L${fmt(g.sx + g.A)} ${fmt(g.sy + dy)}L${fmt(g.sx)} ${fmt(g.sy + g.B + dy)}L${fmt(g.sx - g.A)} ${fmt(g.sy + dy)}Z`;
    const [fx, fy] = P(g.cx, g.cy, g.z);
    const pill = (text, side, lit) => {
      if (!text) return null;
      const w = pillW(text);
      const x = side > 0 ? g.sx + g.A + 6 : g.sx - g.A - 6 - w;
      const lp = lit ? accent : palOf('paper', ctx.theme);
      return (
        <g opacity={p.state === undefined || p.state === null || lit ? 1 : 0.6}>
          <rect x={x} y={g.sy - 10} width={w} height={20} rx={10} fill={lp.top} stroke={lit ? accent.deep : lp.deep} strokeWidth={1.2} />
          <text x={x + w / 2} y={g.sy} fontSize={11.5} fontWeight={750} fill={lit ? '#fff' : lp.ink} textAnchor="middle" dominantBaseline="central" fontFamily={MONO}>{text}</text>
        </g>
      );
    };
    const decided = p.state === true || p.state === false;
    return (
      <g>
        <ellipse cx={fx} cy={fy} rx={g.A * 0.6} ry={g.A * 0.15} fill={ctx.stage.shadow} filter="url(#pv-soft)" opacity={0.75} />
        <line x1={fx} y1={fy} x2={g.sx} y2={g.sy + g.B + T} stroke={ctx.stage.link} strokeWidth={1.2} strokeDasharray="2 4" opacity={0.6} />
        <path d={dia(T)} fill={pal.right} stroke={pal.line} strokeWidth={1.3} strokeLinejoin="round" />
        <path d={dia(0)} fill={pal.top} stroke={decided ? accent.deep : pal.line} strokeWidth={decided ? 2.2 : 1.3} strokeLinejoin="round" />
        <text x={g.sx} y={g.sy + 0.5} fontFamily={MONO} fontSize={p.fontSize} fontWeight={750} fill={pal.ink} textAnchor="middle" dominantBaseline="central">
          {p.text}
        </text>
        {pill(p.yes, 1, p.state === true)}
        {pill(p.no, -1, p.state === false)}
      </g>
    );
  },
  overlay(p, ctx) {
    if (!p.title) return null;
    const g = diamondGeom(p);
    return (
      <text x={g.sx} y={g.sy - g.B - 12} fontSize={13} fontWeight={750} fill={ctx.stage.ink} textAnchor="middle"
        paintOrder="stroke" stroke={ctx.stage.halo} strokeWidth={4} strokeLinejoin="round">
        {p.title}
      </text>
    );
  },
};
