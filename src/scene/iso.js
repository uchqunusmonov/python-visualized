// Isometric math shared by every scene primitive.
//
// World coordinates are measured in grid cells:
//   x runs toward the lower-RIGHT of the screen,
//   y runs toward the lower-LEFT of the screen,
//   z runs straight UP.
// One grid cell is U screen units wide before the camera scales the view.

export const U = 40;
export const C = Math.cos(Math.PI / 6); // 0.866
export const S = 0.5;

/** Project a world point to screen [sx, sy]. */
export function P(x, y, z = 0) {
  return [(x - y) * C * U, ((x + y) * S - z) * U];
}

export const fmt = (n) => (Math.round(n * 100) / 100).toString();

export function pts2d(points) {
  return points.map((p) => `${fmt(p[0])},${fmt(p[1])}`).join(' ');
}

export function pathOf(points, close = true) {
  if (!points.length) return '';
  let d = `M${fmt(points[0][0])} ${fmt(points[0][1])}`;
  for (let i = 1; i < points.length; i++) d += `L${fmt(points[i][0])} ${fmt(points[i][1])}`;
  return close ? d + 'Z' : d;
}

/**
 * Rounded rectangle footprint in the floor plane, as world [x, y] points.
 * (cx, cy) is the centre, w along x, d along y, r the corner radius.
 */
export function rrect(cx, cy, w, d, r = 0, seg = 5) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
  r = Math.max(0, Math.min(r, w / 2 - 0.001, d / 2 - 0.001));
  if (r <= 0.001) return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const out = [];
  const corner = (ox, oy, a0) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      out.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]);
    }
  };
  corner(x1 - r, y0 + r, -Math.PI / 2);
  corner(x1 - r, y1 - r, 0);
  corner(x0 + r, y1 - r, Math.PI / 2);
  corner(x0 + r, y0 + r, Math.PI);
  return out;
}

export function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  up.pop();
  lo.pop();
  return lo.concat(up);
}

export function mixHex(a, b, t) {
  const pa = parseHex(a), pb = parseHex(b);
  if (!pa || !pb) return t < 0.5 ? a : b;
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function parseHex(h) {
  if (typeof h !== 'string' || h[0] !== '#') return null;
  if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  if (h.length !== 7) return null;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/**
 * Extrude a convex footprint (world [x,y] points) from z0 to z1.
 * Returns screen-space paths ready to draw: visible side quads (shaded by
 * the direction they face), the top face, and the outer silhouette.
 */
export function prism(foot, z0, z1, pal) {
  let area = 0;
  for (let i = 0; i < foot.length; i++) {
    const a = foot[i], b = foot[(i + 1) % foot.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area > 0 ? 1 : -1;
  const sides = [];
  for (let i = 0; i < foot.length; i++) {
    const a = foot[i], b = foot[(i + 1) % foot.length];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const nx = sign * dy, ny = -sign * dx;
    if (nx + ny <= 1e-6) continue;
    const t = Math.max(0, Math.min(1, nx / (Math.max(0, nx) + Math.max(0, ny) || 1)));
    const fill = mixHex(pal.left, pal.right, t);
    const q = [P(a[0], a[1], z1), P(b[0], b[1], z1), P(b[0], b[1], z0), P(a[0], a[1], z0)];
    sides.push({ d: pathOf(q), fill });
  }
  const topPts = foot.map((p) => P(p[0], p[1], z1));
  const all = topPts.concat(foot.map((p) => P(p[0], p[1], z0)));
  return { sides, top: pathOf(topPts), hull: pathOf(hull(all)) };
}

/**
 * SVG transform that paints text onto a face of the world.
 *   'front' : the face looking toward +y (lower-left on screen); text runs along +x
 *   'side'  : the face looking toward +x (lower-right on screen); text runs along -y
 *   'top'   : the floor / a top face; text runs along +x
 *   'top-y' : the floor / a top face; text runs along -y
 *   'screen': no skew (billboard)
 */
export function faceMatrix(face, x, y, z) {
  const [ox, oy] = P(x, y, z);
  const o = `${fmt(ox)},${fmt(oy)}`;
  switch (face) {
    case 'front': return `matrix(${C},${S},0,1,${o})`;
    case 'side': return `matrix(${C},${-S},0,1,${o})`;
    case 'top': return `matrix(${C},${S},${-C},${S},${o})`;
    case 'top-y': return `matrix(${C},${-S},${C},${S},${o})`;
    default: return `translate(${o})`;
  }
}

/** Rough text width in em units (Inter / monospace) — used for auto sizing. */
export function textWidth(str, size, mono = false) {
  const s = String(str ?? '');
  if (mono) return s.length * size * 0.6;
  let w = 0;
  for (const ch of s) {
    if ('il.,:;|!\'`'.includes(ch)) w += 0.28;
    else if ('mwMW@'.includes(ch)) w += 0.85;
    else if (ch === ' ') w += 0.28;
    else if (ch >= 'A' && ch <= 'Z') w += 0.66;
    else w += 0.55;
  }
  return w * size;
}

export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeOutBack = (t) => {
  const c1 = 1.4, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
