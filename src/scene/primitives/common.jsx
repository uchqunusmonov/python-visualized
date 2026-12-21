import { P, prism, pathOf, faceMatrix, rrect } from '../iso.js';
export const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
/** Sans text that may hold symbols (✓ ⇄ →): system fonts with symbol fallbacks (Inter's web subset lacks them). */
export const SYMBOL_FONT = '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", "Apple Symbols", "Segoe UI Symbol", "Noto Sans Symbols 2", "DejaVu Sans", sans-serif';

/** An extruded convex footprint with shaded sides, outline and an optional soft shadow. */
export function Prism({ foot, z0, z1, pal, ctx, shadow = true, sw = 1.4, topFill, opacity }) {
  const pr = prism(foot, z0, z1, pal);
  return (
    <g opacity={opacity}>
      {shadow && z0 < 0.05 && (
        <path
          d={pathOf(foot.map((p) => P(p[0] + 0.14, p[1] + 0.14, z0)))}
          fill={ctx.stage.shadow}
          filter="url(#pv-soft)"
        />
      )}
      {pr.sides.map((s, i) => (
        <path key={i} d={s.d} fill={s.fill} stroke={s.fill} strokeWidth={0.7} strokeLinejoin="round" />
      ))}
      <path d={pr.top} fill={topFill || pal.top} stroke={pal.line} strokeWidth={sw} strokeLinejoin="round" />
      <path d={pr.hull} fill="none" stroke={pal.line} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
}

/** Rounded-rect block: centre (cx, cy), base z, size w × d × h. */
export function Block({ cx, cy, z = 0, w, d, h, r = 0.1, pal, ctx, shadow, sw, opacity, topFill }) {
  return (
    <Prism foot={rrect(cx, cy, w, d, r)} z0={z} z1={z + h} pal={pal} ctx={ctx} shadow={shadow} sw={sw} opacity={opacity} topFill={topFill} />
  );
}

/** Text painted on a face. face: 'front' | 'side' | 'top' | 'top-y' | 'screen'. */
export function FaceText({ face = 'front', x, y, z, children, size = 14, weight = 700, fill, anchor = 'start', mono, upper, spacing, opacity, italic, family }) {
  if (children === undefined || children === null || children === '') return null;
  return (
    <text
      transform={faceMatrix(face, x, y, z)}
      fontSize={size}
      fontWeight={weight}
      fill={fill}
      textAnchor={anchor}
      dominantBaseline="central"
      opacity={opacity}
      fontStyle={italic ? 'italic' : undefined}
      fontFamily={mono ? MONO : family}
      letterSpacing={spacing ?? (upper ? '0.06em' : undefined)}
      style={upper ? { textTransform: 'uppercase' } : undefined}
    >
      {String(children)}
    </text>
  );
}

/** A screen-aligned label floating above a world point. */
export function Billboard({ x, y, z, dy = -14, children, size = 13, weight = 750, fill, mono, ctx, muted }) {
  if (!children && children !== 0) return null;
  const [sx, sy] = P(x, y, z);
  const ink = fill || (muted ? ctx?.stage.muted : ctx?.stage.ink);
  return (
    <text x={sx} y={sy + dy} fontSize={size} fontWeight={weight} fill={ink} textAnchor="middle" fontFamily={mono ? MONO : undefined}
      paintOrder="stroke" stroke={ctx?.stage.halo} strokeWidth={4} strokeLinejoin="round">
      {String(children)}
    </text>
  );
}

/** Group whose local units lie in the front face plane y = yf: local x → world +x, local y → world -z (down). */
export function FrontPlane({ x, y, z, children, opacity }) {
  return (
    <g transform={faceMatrix('front', x, y, z)} opacity={opacity}>
      {children}
    </g>
  );
}

/** Value of `reveal`-style visibility for item i: 1 = shown, 0 = hidden, fractional fades. */
export function revealOf(reveal, i) {
  if (reveal === undefined || reveal === null) return 1;
  return Math.max(0, Math.min(1, reveal - i));
}

/** Entry factor for array item i when the array grew during a step change (see engine interp). */
export function growOf(arr, i) {
  if (!arr || arr._from === undefined || i < arr._from) return 1;
  return arr._e ?? 1;
}

export const asArray = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);

/**
 * The set of highlighted indices / keys. Everywhere in the scene API, `-1`, `null`, `[]` (and any
 * negative number) mean "nothing highlighted" — negatives never count from the end.
 */
export const highlightSet = (v) => new Set(asArray(v).filter((x) => !(typeof x === 'number' && x < 0)));

/**
 * How a panel title is lettered. Plain words ("call stack", "globals") get the small-caps look
 * (uppercase + letter-spacing); anything code-like (`greet()`, `x = 1`, `sum_squares`, digits…)
 * is kept exactly as written, in monospace. `titleCase: 'upper' | 'none'` overrides the guess.
 */
export function titleLook(title, titleCase) {
  const s = String(title ?? '');
  // words, optionally with a parenthesised aside: "grammar (simplified)" — but not "greet()"
  const plain = /^[\p{L}][\p{L}\s'’,:·&-]*(\s\([\p{L}\s]+\))?$/u.test(s);
  const upper = titleCase === 'upper' || (titleCase !== 'none' && plain);
  return upper
    ? { style: { textTransform: 'uppercase' }, letterSpacing: '0.14em', mono: false }
    : { style: undefined, letterSpacing: '0.02em', mono: !plain, fontFamily: !plain ? MONO : undefined };
}
