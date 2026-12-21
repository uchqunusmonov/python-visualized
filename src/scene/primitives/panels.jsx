// Upright panels and documents: table, code, screen, file, tree.
// Panels stand in the x–z plane and face +y (toward the lower-left of the screen),
// so their text reads along the x axis. Put them toward the back of a scene.
import { P, U, rrect, textWidth, fmt } from '../iso.js';
import { pal as palOf } from '../palette.js';
import { tokenizeLines } from '../../lib/pyhighlight.js';
import { Prism, Block, FaceText, FrontPlane, Billboard, revealOf, growOf, asArray, MONO } from './common.jsx';

const xyz = (at) => [at?.[0] ?? 0, at?.[1] ?? 0, at?.[2] ?? 0];

const CODE_COLORS = {
  k: '#c2562e', s: '#3c7440', n: '#a36a12', c: '#9a8f87', f: '#2f6497', d: '#7a4a9c', o: '#6b5d54', p: '#c46c48', x: '#2a221d',
};

/** Upright slab with a front face at y = cy + depth/2; children are drawn in face-local px. */
function Panel({ cx, cy, z, w, H, depth, pal, ctx, children, foot = true, lift = 0 }) {
  const z0 = z + lift;
  return (
    <g>
      {foot && (
        <Block cx={cx} cy={cy + 0.05} z={z} w={w + 0.3} d={depth + 0.5} h={0.1} r={0.12} pal={palOf('sand', ctx.theme)} ctx={ctx} sw={1.1} />
      )}
      <Prism foot={rrect(cx, cy, w, depth, 0.04, 2)} z0={z0 + (foot ? 0.1 : 0)} z1={z0 + (foot ? 0.1 : 0) + H} pal={pal} ctx={ctx} shadow={!foot} sw={1.3} />
      <FrontPlane x={cx - w / 2} y={cy + depth / 2} z={z0 + (foot ? 0.1 : 0) + H}>
        {children}
      </FrontPlane>
    </g>
  );
}

/* ───────────────────────── table ───────────────────────── */
const rowKV = (row) => (Array.isArray(row) ? row : [row.k ?? row.key, row.v ?? row.value]);
const tableH = (p) => (p.title ? p.titleH : 0.12) + Math.max(1, asArray(p.rows).length, p.minRows || 0) * p.rowH + 0.14;
const tableGeom = (p) => {
  const rows = asArray(p.rows);
  const cw = p.fontSize * 0.6;
  const keyLen = Math.max(4, ...rows.map((r) => String(rowKV(r)[0] ?? '').length));
  const valLen = Math.max(4, ...rows.map((r) => String(rowKV(r)[1] ?? '').length));
  const keyW = keyLen * cw + 20;
  const w = p.w ?? Math.max(2.6, (keyW + valLen * cw + 18) / U, ((p.title || '').length * 9 + 30) / U);
  return { rows, keyW, w };
};
export const table = {
  defaults: { rowH: 0.46, titleH: 0.52, depth: 0.24, color: 'accent', body: 'paper', rows: [], fontSize: 12.5 },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const { w } = tableGeom(p);
    return [cx - w / 2 - 0.15, cy - p.depth / 2 - 0.25, z, cx + w / 2 + 0.15, cy + p.depth / 2 + 0.25, z + tableH(p) + 0.1];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { rows, keyW, w } = tableGeom(p);
    const head = p.color;
    const body = palOf(p.body, ctx.theme);
    const W = w * U, th = p.title ? p.titleH * U : 0.12 * U, rh = p.rowH * U;
    const hl = new Set(asArray(p.highlight));
    const accent = palOf('accent', ctx.theme);
    return (
      <Panel cx={cx} cy={cy} z={z} w={w} H={tableH(p)} depth={p.depth} pal={body} ctx={ctx}>
        {p.title && (
          <g>
            <rect x={0} y={0} width={W} height={th} fill={head.left} />
            <text x={W / 2} y={th / 2} fill={head.ink === '#ffffff' ? '#fff7f0' : head.ink} fontSize={11} fontWeight={750} letterSpacing="0.14em" textAnchor="middle" dominantBaseline="central" style={{ textTransform: 'uppercase' }}>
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
          return (
            <g key={i} opacity={g} transform={g < 1 ? `translate(${fmt((1 - g) * -18)},0)` : undefined}>
              {i % 2 === 0 && !on && <rect x={4} y={y + 1} width={W - 8} height={rh - 2} rx={4} fill={body.right} opacity={0.55} />}
              {on && <rect x={3} y={y + 1} width={W - 6} height={rh - 2} rx={5} fill={accent.top} />}
              <text x={11} y={y + rh / 2} fontFamily={MONO} fontSize={p.fontSize} fontWeight={700} fill={on ? '#fff' : '#8a5a40'} dominantBaseline="central">
                {k}
              </text>
              <text x={keyW} y={y + rh / 2} fontFamily={MONO} fontSize={p.fontSize} fontWeight={600} fill={on ? '#fff' : '#2a221d'} dominantBaseline="central" xmlSpace="preserve">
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
  const gutter = p.lineNumbers ? 30 : 12;
  const maxLen = Math.max(8, ...lines.map((l) => l.length), (p.title || '').length + 6);
  const w = p.w ?? Math.max(3, (maxLen * p.fontSize * 0.6 + gutter + 22) / U);
  const H = p.titleH + lines.length * p.lineH + 0.24;
  return { lines, gutter, w, H };
};
export const code = {
  defaults: { title: 'hello.py', fontSize: 12.5, lineH: 0.5, titleH: 0.5, depth: 0.24, lineNumbers: true, color: 'paper' },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const { w, H } = codeGeom(p);
    return [cx - w / 2 - 0.15, cy - p.depth / 2 - 0.25, z, cx + w / 2 + 0.15, cy + p.depth / 2 + 0.25, z + H + 0.1];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { lines, gutter, w, H } = codeGeom(p);
    const toks = tokenizeLines(lines.join('\n'));
    const W = w * U, th = p.titleH * U, lh = p.lineH * U;
    const hl = new Set(asArray(p.highlight));
    const accent = palOf('accent', ctx.theme);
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
          return (
            <g key={i} opacity={g}>
              {on && <rect x={3} y={y + 1} width={W - 6} height={lh - 2} rx={4} fill={accent.top} opacity={0.5} />}
              {on && <path d={`M5 ${fmt(y + lh / 2 - 5)}l7 5-7 5z`} fill={accent.deep} />}
              {p.lineNumbers && (
                <text x={gutter - 9} y={y + lh / 2} fontFamily={MONO} fontSize={p.fontSize - 1.5} fill={on ? accent.deep : '#b3a69c'} fontWeight={on ? 750 : 500} textAnchor="end" dominantBaseline="central">
                  {i + 1}
                </text>
              )}
              <text x={gutter} y={y + lh / 2} fontFamily={MONO} fontSize={p.fontSize} dominantBaseline="central" xmlSpace="preserve" fontWeight={on ? 650 : 500}>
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
  return { lines, rows, H };
};
export const screen = {
  defaults: { w: 4.2, lineH: 0.5, fontSize: 12, depth: 0.3, color: 'gray', title: 'Terminal', caret: true },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const { H } = screenGeom(p);
    return [cx - p.w / 2, cy - 0.6, z, cx + p.w / 2, cy + 0.6, z + 0.55 + H];
  },
  render(p, ctx) {
    const [cx, cy, z] = xyz(p.at);
    const { lines, H } = screenGeom(p);
    const W = p.w * U, lh = p.lineH * U;
    const stand = palOf('gray', ctx.theme);
    const all = p.typing !== undefined && p.typing !== null ? [...lines, String(p.typing)] : lines;
    const top0 = 0.5 * U + 12;
    const lastY = top0 + (all.length - 1) * lh;
    const last = all.length ? all[all.length - 1] : '';
    const caretX = 14 + last.length * p.fontSize * 0.6 + 2;
    return (
      <g>
        <Block cx={cx} cy={cy + 0.1} z={z} w={1.5} d={1} h={0.1} r={0.14} pal={stand} ctx={ctx} />
        <Block cx={cx} cy={cy} z={z + 0.1} w={0.32} d={0.22} h={0.5} r={0.04} pal={stand} ctx={ctx} shadow={false} />
        <Panel cx={cx} cy={cy - 0.06} z={z + 0.55} w={p.w} H={H} depth={p.depth} pal={p.color} ctx={ctx} foot={false}>
          <rect x={6} y={6} width={W - 12} height={H * U - 12} rx={5} fill={ctx.stage.screenBg} />
          <text x={W - 14} y={17} fontSize={9} fontWeight={700} letterSpacing="0.12em" fill="#8f8680" textAnchor="end" dominantBaseline="central" style={{ textTransform: 'uppercase' }}>
            {p.title}
          </text>
          {all.map((ln, i) => {
            const s = String(ln);
            const m = /^(\$ |>>> |\.\.\. )/.exec(s);
            const isErr = /^(Traceback|\w+Error\b|\s+File ")/.test(s);
            const g = i < lines.length ? growOf(lines, i) * revealOf(p.reveal, i) : 1;
            if (g <= 0.001) return null;
            return (
              <text key={i} x={14} y={top0 + i * lh} fontFamily={MONO} fontSize={p.fontSize} fontWeight={600} fill={isErr ? '#ffb3a7' : ctx.stage.screenInk} dominantBaseline="central" xmlSpace="preserve" opacity={g}>
                {m ? (
                  <>
                    <tspan fill="#f3a478">{m[1]}</tspan>
                    {s.slice(m[1].length)}
                  </>
                ) : (
                  s
                )}
              </text>
            );
          })}
          {p.caret && <rect className="pv-blink" x={caretX} y={lastY - 7} width={7} height={14} fill="#f3a478" opacity={0.9} />}
        </Panel>
      </g>
    );
  },
};

/* ───────────────────────── file ───────────────────────── */
export const file = {
  defaults: { w: 1.35, h: 1.75, depth: 0.08, color: 'paper' },
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    return [cx - p.w / 2, cy - 0.2, z, cx + p.w / 2, cy + 0.9, z + p.h];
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
        <FaceText face="top" x={cx} y={cy + 0.55} z={z} size={13} weight={700} fill={ctx.stage.floorInk} anchor="middle" mono>
          {p.label ?? name}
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
  const walk = (n, level, parent) => {
    const node = { ...n, level, parent, children: undefined };
    nodes.push(node);
    maxLevel = Math.max(maxLevel, level);
    const kids = asArray(n.children);
    if (!kids.length) node.pos = leaf++;
    else {
      const ps = kids.map((k) => walk(k, level + 1, node).pos);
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
    [n.sx, n.sy] = P(cx + u, cy - u, zz);
  }
  const top = z + 0.35 + t.maxLevel * p.gapZ;
  return { ...t, top };
};
const KEY_H = 24, KEY_T = 5;
export const tree = {
  defaults: { gapX: 1.2, gapZ: 1.15, color: 'paper', highlightColor: 'accent', fontSize: 12.5 },
  noRing: true,
  bounds(p) {
    const [cx, cy, z] = xyz(p.at);
    const g = treeGeom(p);
    return [cx - 0.3, cy - 0.3, z, cx + 0.3, cy + 0.3, g.top + 0.4];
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
    const hl = new Set(asArray(p.highlight));
    const vis = (n) => revealOf(p.reveal, n.order);
    const [fx, fy] = P(cx, cy, z);
    const xs = g.nodes.map((n) => n.sx);
    const half = (Math.max(...xs) - Math.min(...xs)) / 2 + 40;
    return (
      <g>
        <ellipse cx={fx} cy={fy} rx={half * 0.75} ry={half * 0.14} fill={ctx.stage.shadow} filter="url(#pv-soft)" opacity={0.7} />
        {g.edges.map(([a, b], i) => {
          const o = Math.min(vis(a), vis(b));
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
          return (
            <g key={i} opacity={o}>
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
    return (
      <text x={root.sx} y={root.sy - KEY_H / 2 - 14} fontSize={12} fontWeight={750} fill={ctx.stage.muted} textAnchor="middle" letterSpacing="0.08em" style={{ textTransform: 'uppercase' }}>
        {p.title}
      </text>
    );
  },
};
