// Timeline recipes: plain functions that return ordinary tracks, for chapter files to import.
// No JSX, no React — chapter files stay loadable in Node (the validator imports them).
//
//   import { walk } from '../../scene/recipes.js';
//   timeline: [...walk('probe', [{ id: 'nums', cell: 0 }, { id: 'nums', cell: 3 }], { hits: [false, true] })]

/**
 * A pill (any item, usually an upright `chip`) visiting a list of stops in turn.
 * `stops` are points [x,y,z] or anchors ({ id, cell | row | line | layer | node | edge, offset? }).
 * Options:
 *   at = 0        start time (ms)
 *   hop = 450     travel time between stops
 *   pause = 550   time spent at each stop
 *   hits          array of booleans (or 'hit' | 'miss' | null per stop): colours the pill on arrival
 *   hit = 'mint', miss = 'rose', travel   colours (travel: colour while moving, default: unchanged)
 *   texts         optional array: the pill's text at each stop
 *   show = true   fade the pill in at the start
 * Returns an array of tracks (spread it into `timeline.tracks`). The walk ends at
 * at + stops.length × (hop + pause).
 */
export function walk(target, stops, opts = {}) {
  const { at = 0, hop = 450, pause = 550, hits, hit = 'mint', miss = 'rose', travel, texts, show = true } = opts;
  const tracks = [];
  if (!stops?.length) return tracks;
  if (show) tracks.push({ target, do: 'show', at, dur: 250 });
  let t = at;
  stops.forEach((stop, i) => {
    if (i > 0) {
      tracks.push({ target, do: 'move', path: [stops[i - 1], stop], at: t, dur: hop });
      if (travel) tracks.push({ target, do: 'set', prop: 'color', value: travel, at: t });
      t += hop;
    } else {
      tracks.push({ target, do: 'move', path: [stop], at: t, dur: 1 });
    }
    const h = hits?.[i];
    const c = h === true || h === 'hit' ? hit : h === false || h === 'miss' ? miss : null;
    if (c) tracks.push({ target, do: 'set', prop: 'color', value: c, at: t });
    if (texts?.[i] !== undefined) tracks.push({ target, do: 'set', prop: 'text', value: texts[i], at: t });
    tracks.push({ target, do: 'pulse', at: t, dur: 400 });
    t += pause;
  });
  return tracks;
}
