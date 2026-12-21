// Named colors for scene primitives, in the course's warm tones.
// Every entry has: top (lit top face), left (face toward +y), right (face toward +x),
// line (outline), ink (text painted on it) and deep (a strong variant for accents).

import { mixHex, parseHex } from './iso.js';

const LINE = '#463830';
const INK = '#2a221d';

const LIGHT = {
  sand:   { top: '#f7e8dd', left: '#f0dacb', right: '#e7cbb8', ink: '#6b4a38', deep: '#c98f6c' },
  paper:  { top: '#fffaf5', left: '#f4e9e0', right: '#e9dbcf', ink: INK, deep: '#c9b3a4' },
  accent: { top: '#f3a478', left: '#e98f5d', right: '#d97c4b', ink: '#ffffff', deep: '#c46c48' },
  peach:  { top: '#f8d6c0', left: '#f0c3a5', right: '#e5b090', ink: '#6d2615', deep: '#e0895c' },
  butter: { top: '#f9dea9', left: '#f1cd88', right: '#e5bb6c', ink: '#5a4210', deep: '#d6a23f' },
  mint:   { top: '#d8ebd2', left: '#c0dcb6', right: '#a9cc9d', ink: '#2f5a2c', deep: '#5f9e5a' },
  sky:    { top: '#d3e3f2', left: '#b8d0e8', right: '#a1bedb', ink: '#24486e', deep: '#5f8fbf' },
  lilac:  { top: '#e3e0f5', left: '#cec9ec', right: '#bab3e0', ink: '#3f3478', deep: '#8f86cf' },
  rose:   { top: '#f6cfd5', left: '#ecb5bf', right: '#df9eab', ink: '#7a2433', deep: '#d06a7d' },
  gray:   { top: '#eeebe8', left: '#ddd8d3', right: '#cdc6c0', ink: '#3d3530', deep: '#9a918b' },
  dark:   { top: '#4d4743', left: '#3a3532', right: '#2f2a27', ink: '#fff7f0', deep: '#1c1815' },
};

// Dark theme: the same hues, a touch deeper so they sit calmly on the dark page.
const DARK = Object.fromEntries(
  Object.entries(LIGHT).map(([k, v]) => [
    k,
    k === 'dark'
      ? { ...v, top: '#3a3532', left: '#2c2826', right: '#232020' }
      : {
          ...v,
          top: mixHex(v.top, '#1a1817', 0.1),
          left: mixHex(v.left, '#1a1817', 0.14),
          right: mixHex(v.right, '#1a1817', 0.18),
        },
  ]),
);

for (const t of [LIGHT, DARK]) for (const k of Object.keys(t)) t[k].line = t === DARK ? '#1c1815' : LINE;

export const PALETTE_NAMES = Object.keys(LIGHT);

/** Theme-dependent colors that are not entity fills. */
export const STAGE = {
  light: {
    grid: '#f0dccd', ink: INK, muted: '#7c6f66', floorInk: '#8a6a58', line: LINE,
    link: '#9a7b69', wire: ['#c8693c', '#ee9a66', '#f7c19b'], glow: '#e8743f',
    bubble: '#fffaf6', bubbleLine: '#d8bba8', shadow: 'rgba(120,70,40,0.22)',
    codeBg: '#fffaf5', screenBg: '#2c2622', halo: '#fef4ec', screenInk: '#f2ece6',
  },
  dark: {
    grid: '#2b2724', ink: '#f1ebe6', muted: '#a69d96', floorInk: '#c9b3a4', line: '#1c1815',
    link: '#b8988a', wire: ['#a85a35', '#d6844f', '#f0b48a'], glow: '#ec8a57',
    bubble: '#2a2624', bubbleLine: '#4a403a', shadow: 'rgba(0,0,0,0.45)',
    codeBg: '#fbf4ee', screenBg: '#141211', halo: '#1a1817', screenInk: '#f2ece6',
  },
};

/** Relative luminance (WCAG) of a #hex color. */
export function luminance(hex) {
  const c = parseHex(hex);
  if (!c) return 0.5;
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a, b) => {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};
const DARK_INK = '#2a1d16', LIGHT_INK = '#fff7f0';
/**
 * Ink that reads on `fill`: the preferred ink when it has enough contrast (≥ `min`),
 * otherwise a near-black or near-white ink, whichever contrasts more.
 */
export function inkOn(fill, preferred, min = 4.2) {
  if (preferred && parseHex(preferred) && parseHex(fill) && contrast(fill, preferred) >= min) return preferred;
  return contrast(fill, DARK_INK) >= contrast(fill, LIGHT_INK) ? DARK_INK : LIGHT_INK;
}
/**
 * `color`, lightened (on a dark `bg`) or darkened (on a light one) just enough to reach contrast
 * `min` against `bg` — keeps a palette tone recognisable while making it readable.
 */
export function readableOn(bg, color, min = 4.5) {
  if (!parseHex(bg) || !parseHex(color) || contrast(bg, color) >= min) return color;
  const toward = luminance(bg) < 0.4 ? '#ffffff' : '#000000';
  for (let t = 0.1; t <= 1; t += 0.1) {
    const c = mixHex(color, toward, t);
    if (contrast(bg, c) >= min) return c;
  }
  return toward;
}
/** Muted ink for small floor text painted on a surface of color `fill`. */
export function floorInkOn(fill) {
  return luminance(fill) > 0.35 ? '#6f5444' : '#d9c6b8';
}

/** Resolve a color: a palette name, or a '#hex' string (turned into a palette entry). */
export function pal(name, theme = 'light') {
  const table = theme === 'dark' ? DARK : LIGHT;
  if (name && typeof name === 'object') return name; // already resolved
  if (typeof name === 'string' && name[0] === '#') {
    return {
      top: name, left: mixHex(name, '#000000', 0.08), right: mixHex(name, '#000000', 0.16),
      line: table.sand.line, ink: INK, deep: mixHex(name, '#000000', 0.3),
    };
  }
  return table[name] || table.sand;
}
