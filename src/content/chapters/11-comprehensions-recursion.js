// Chapter 11 — Comprehensions & Recursion
// Adapted from MOOC.fi programming-26, part 11 (CC BY-NC-SA 4.0), rewritten.
//
// Visual vocabulary of the chapter:
//   * a comprehension is a PIPELINE: items leave a source row, pass an `if` gate (diamond),
//     are reshaped by an expression box, and land in a new container;
//   * a recursive call pushes a FRAME on the call stack (same look as "frames-call-stack");
//     the base case is the top frame that does not push another one;
//   * a call tree (`tree`) shows every call of a function that calls itself twice;
//   * a sorted row (`cells`) with a `span` window shows binary search halving its range.

/* ═════════════════════════ shared helpers ═════════════════════════ */

const range = (n) => [...Array(n).keys()];
/** Centre x of cell k in a row of n cells of equal pitch, centred on at[0]. */
const cellX = (at, n, k, pitch) => at[0] + (k - (n - 1) / 2) * pitch;

/**
 * Pipeline animation: one chip per source item travels from its source slot through an optional
 * `if` gate and an optional expression station to the end of the growing result.
 * Returns { chips, tracks, outStates, gateStates, duration }.
 */
function pipeline(o) {
  const {
    n, start, label, mapped, pass = () => true, gate, expr, land, T = 1100, lead = 300,
    color = 'mint', outColor = color, size = 'sm', exprZ = 0.85, dupe = () => false,
  } = o;
  const chips = [];
  const tracks = [];
  const outStates = [[]];
  const gateStates = [];
  let kept = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const t0 = lead + k * T;
    const id = `it${k}`;
    const p0 = start(k);
    const ok = pass(k);
    gateStates.push(ok);
    chips.push({ id, type: 'chip', at: p0, text: label(k), color, size, mono: true, layer: 12, dim: false });
    tracks.push({ target: id, do: 'show', at: t0, dur: 150 });
    if (!ok) {
      const g = [gate[0], gate[1] + 0.9, 0.3];
      tracks.push({ target: id, do: 'move', path: [p0, g, [gate[0] - 1.3, gate[1] + 2.4, 0]], at: t0, dur: 900 });
      tracks.push({ target: id, do: 'set', prop: 'color', value: 'rose', at: t0 + 320 });
      tracks.push({ target: id, do: 'hide', at: t0 + 800, dur: 250 });
      outStates.push(kept.slice());
      continue;
    }
    const isDupe = dupe(k);
    const dest = land(isDupe ? isDupe.index : j, isDupe ? kept.length : j + 1);
    const path = [p0];
    if (gate) path.push([gate[0], gate[1] + 0.9, 0.3]);
    if (expr) path.push([expr[0], expr[1], exprZ]);
    else path.push([(p0[0] + dest[0]) / 2, (p0[1] + dest[1]) / 2, 1.0]);
    path.push(dest);
    tracks.push({ target: id, do: 'move', path, at: t0, dur: 900 });
    const mid = gate && expr ? 640 : 470;
    if (mapped(k) !== label(k)) {
      tracks.push({ target: id, do: 'set', prop: 'text', value: mapped(k), at: t0 + mid });
      if (outColor !== color) tracks.push({ target: id, do: 'set', prop: 'color', value: outColor, at: t0 + mid });
    }
    tracks.push({ target: id, do: 'hide', at: t0 + 900, dur: 200 });
    if (!isDupe) {
      kept = [...kept, mapped(k)];
      j += 1;
    }
    outStates.push(kept.slice());
  }
  return { chips, tracks, outStates, gateStates, T, lead, duration: lead + n * T + 1500 };
}
/** Tracks that keep a container in step with a pipeline: state k+1 appears when chip k lands. */
const fillTracks = (pl, target, prop, toValue) => [
  { target, do: 'steps', prop, values: pl.outStates.map(toValue), at: pl.lead + 900 - pl.T, dur: pl.outStates.length * pl.T },
];

/* ═════════════════════════ 1 · list-comprehensions ═════════════════════════ */

const NUMS = [4, 7, 2, 9, 6];
const L1_SRC = [-3, -3];
const L1_OUT = [3, 3];
const L1_GATE = [-1.9, 1.9];
const L1_EXPR = [1.9, -1.9];
const P1 = 1.0; // cellW 0.9 + gap 0.1

const srcRow = (extra = {}) => ({ id: 'src', type: 'cells', at: L1_SRC, values: NUMS.map(String), cellW: 0.9, color: 'mint', label: 'nums', ...extra });
const outRow = (values, extra = {}) => ({ id: 'out', type: 'cells', at: L1_OUT, values, cellW: 0.9, color: 'mint', label: 'result', ...extra });
const gateL1 = (extra = {}) => ({ id: 'gate', type: 'diamond', at: L1_GATE, text: 'n % 2 == 0', yes: 'keep', no: 'skip', title: 'if', w: 2.4, ...extra });
const exprL1 = (label, extra = {}) => ({ id: 'expr', type: 'box', at: L1_EXPR, w: 2.2, d: 1.2, h: 0.8, color: 'lilac', label, mono: true, title: 'expression', ...extra });
const codeL1 = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [4.2, -6.6], title: 'evens.py', lines, ...extra });

const l1Pipe = ({ gate = false, expr = true, map = (v) => v, keep = () => true, outW = 0.9 } = {}) =>
  pipeline({
    n: NUMS.length,
    start: (k) => [cellX(L1_SRC, NUMS.length, k, P1), L1_SRC[1], 0.32],
    label: (k) => String(NUMS[k]),
    mapped: (k) => String(map(NUMS[k])),
    pass: (k) => keep(NUMS[k]),
    gate: gate ? L1_GATE : null,
    expr: expr ? L1_EXPR : null,
    land: (j, len) => [cellX(L1_OUT, len, j, outW + 0.1), L1_OUT[1], 0.32],
    color: 'mint',
  });

const LOOP_CODE = ['nums = [4, 7, 2, 9, 6]', 'result = []', 'for n in nums:', '    result.append(n * 10)'];
const PIPE_TIMES10 = l1Pipe({ map: (v) => v * 10 });
const PIPE_EVENS = l1Pipe({ gate: true, keep: (v) => v % 2 === 0 });
const PIPE_BOTH = l1Pipe({ gate: true, keep: (v) => v % 2 === 0, map: (v) => v * 10 });
const PIPE_LOOP = l1Pipe({ expr: false, map: (v) => v * 10 });
const PIPE_CHOICE = l1Pipe({ map: (v) => (v % 2 === 0 ? "'even'" : "'odd'"), outW: 1.1 });

const listComprehensions = {
  id: 'list-comprehensions',
  title: 'List Comprehensions',
  summary: 'Build a new list from an old one in a single expression: take each item, optionally filter it, transform it, collect the results.',
  minutes: 9,
  learn: [
    'Read [expr for x in xs] as a pipeline',
    'Filter items with a trailing if',
    'Choose values with if … else inside',
    'The loop variable stays inside',
  ],
  steps: [
    /* 1 */
    {
      short: 'The loop',
      kind: 'concept',
      title: 'A loop that builds a list',
      body: [
        'A very common job: walk through a list, compute something from **each item**, and collect the results in a **new list**.',
        'With the tools you already know that takes four lines: an empty list, a `for` loop, and `append` on every round.',
      ],
      blocks: [
        { type: 'code', title: 'times10.py', code: LOOP_CODE.join('\n') + '\nprint(result)', highlight: [2, 3, 4] },
        { type: 'output', text: '[40, 70, 20, 90, 60]' },
      ],
      scene: {
        items: [srcRow(), outRow(PIPE_LOOP.outStates.at(-1)), codeL1(LOOP_CODE, { title: 'times10.py' }), ...PIPE_LOOP.chips],
        focus: ['src', 'out', 'code'],
        timeline: {
          tracks: [
            ...PIPE_LOOP.tracks,
            ...fillTracks(PIPE_LOOP, 'out', 'values', (s) => s),
            { target: 'src', do: 'steps', prop: 'highlight', values: [...range(5), -1], at: 300, dur: 6 * 1100 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [...NUMS.flatMap(() => [3, 4]), 0], at: 300, dur: 11 * 550 },
          ],
          duration: PIPE_LOOP.duration,
        },
      },
    },

    /* 2 */
    {
      short: 'Pipeline',
      kind: 'how',
      title: 'The same list in one line',
      learn: 0,
      body: [
        'A **list comprehension** says the same thing in one expression: `[n * 10 for n in nums]`.',
        'Read it as a **pipeline**. `for n in nums` feeds the items in one by one; the **expression** `n * 10` reshapes each; the square brackets collect the results into a brand-new list. `nums` itself is not changed.',
      ],
      blocks: [
        { type: 'code', title: 'times10.py', code: 'nums = [4, 7, 2, 9, 6]\nresult = [n * 10 for n in nums]\nprint(result)', highlight: 2 },
        { type: 'output', text: '[40, 70, 20, 90, 60]' },
      ],
      scene: {
        items: [srcRow({ label: 'for n in nums' }), outRow(PIPE_TIMES10.outStates.at(-1)), exprL1('n * 10'), codeL1(['result = [n * 10', '          for n in nums]'], { title: 'times10.py', lineNumbers: false }), ...PIPE_TIMES10.chips],
        links: [
          { id: 'l-in', from: 'src', to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-out', from: 'expr', to: 'out', kind: 'flow', arrow: true, z: 0.1 },
        ],
        focus: ['src', 'expr', 'out'],
        timeline: {
          tracks: [
            ...PIPE_TIMES10.tracks,
            ...fillTracks(PIPE_TIMES10, 'out', 'values', (s) => s),
            { target: 'src', do: 'steps', prop: 'highlight', values: [...range(5), -1], at: 300, dur: 6 * 1100 },
            ...range(5).map((k) => ({ target: 'expr', do: 'pulse', at: 300 + k * 1100 + 450 })),
          ],
          duration: PIPE_TIMES10.duration,
        },
      },
    },

    /* 3 */
    {
      short: 'Filter',
      kind: 'how',
      title: 'A trailing if filters the items',
      learn: 1,
      body: [
        'Add `if condition` at the end and the comprehension becomes a **filter**: each item is tested first, and only items for which the condition is `True` go on.',
        'Here the expression is just `n`, so kept items pass through unchanged. The new list is **shorter** than the original.',
      ],
      blocks: [
        { type: 'code', title: 'evens.py', code: 'nums = [4, 7, 2, 9, 6]\nevens = [n for n in nums if n % 2 == 0]\nprint(evens)', highlight: 2 },
        { type: 'output', text: '[4, 2, 6]' },
      ],
      scene: {
        items: [srcRow({ label: 'for n in nums' }), outRow(PIPE_EVENS.outStates.at(-1), { label: 'evens' }), gateL1({ state: true }), exprL1('n'), codeL1(['evens = [n', '         for n in nums', '         if n % 2 == 0]'], { lineNumbers: false, highlight: 3 }), ...PIPE_EVENS.chips],
        links: [
          { id: 'l-in', from: 'src', to: { id: 'gate', side: 'top' }, kind: 'flow', z: 0.1 },
          { id: 'l-gx', from: { id: 'gate', side: 'right' }, to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-out', from: 'expr', to: 'out', kind: 'flow', arrow: true, z: 0.1 },
        ],
        focus: ['gate', 'out'],
        timeline: {
          tracks: [
            ...PIPE_EVENS.tracks,
            ...fillTracks(PIPE_EVENS, 'out', 'values', (s) => s),
            { target: 'gate', do: 'steps', prop: 'state', values: PIPE_EVENS.gateStates, at: 620, dur: 5 * 1100 },
            { target: 'src', do: 'steps', prop: 'highlight', values: [...range(5), -1], at: 300, dur: 6 * 1100 },
          ],
          duration: PIPE_EVENS.duration,
        },
      },
    },

    /* 4 */
    {
      short: 'Both',
      kind: 'example',
      title: 'Filter first, then transform',
      body: [
        'Both parts together: `[n * 10 for n in nums if n % 2 == 0]`. The condition is checked **before** the expression runs, so odd numbers are never multiplied at all.',
        'A useful reading order for long comprehensions: the `for` part, then the `if`, then the expression at the front.',
      ],
      blocks: [
        { type: 'code', title: 'evens.py', code: 'nums = [4, 7, 2, 9, 6]\nbig = [n * 10 for n in nums if n % 2 == 0]\nprint(big)', highlight: 2 },
        { type: 'output', text: '[40, 20, 60]' },
        { type: 'sequence', items: ['take the next `n` from `nums`', 'test `n % 2 == 0`; skip it if False', 'compute `n * 10`, add it to the new list'] },
      ],
      scene: {
        items: [srcRow({ label: 'for n in nums' }), outRow(PIPE_BOTH.outStates.at(-1), { label: 'big' }), gateL1({ state: true }), exprL1('n * 10'), codeL1(['big = [n * 10', '       for n in nums', '       if n % 2 == 0]'], { lineNumbers: false, highlight: 1 }), ...PIPE_BOTH.chips],
        links: [
          { id: 'l-in', from: 'src', to: { id: 'gate', side: 'top' }, kind: 'flow', z: 0.1 },
          { id: 'l-gx', from: { id: 'gate', side: 'right' }, to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-out', from: 'expr', to: 'out', kind: 'flow', arrow: true, z: 0.1 },
        ],
        focus: ['gate', 'expr', 'out'],
        timeline: {
          tracks: [
            ...PIPE_BOTH.tracks,
            ...fillTracks(PIPE_BOTH, 'out', 'values', (s) => s),
            { target: 'gate', do: 'steps', prop: 'state', values: PIPE_BOTH.gateStates, at: 620, dur: 5 * 1100 },
            { target: 'src', do: 'steps', prop: 'highlight', values: [...range(5), -1], at: 300, dur: 6 * 1100 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3, 1], at: 300, dur: 1100 },
          ],
          duration: PIPE_BOTH.duration,
        },
      },
    },

    /* 5 */
    {
      short: 'if … else',
      kind: 'tradeoff',
      title: 'if … else in front chooses, not filters',
      learn: 2,
      body: [
        'An `if … else` **before** `for` is a **conditional expression**: every item goes through, and the condition only picks which value it becomes.',
        'So the result always has the **same length** as the source.',
      ],
      blocks: [
        { type: 'code', title: 'parity.py', code: "nums = [4, 7, 2, 9, 6]\nkinds = ['even' if n % 2 == 0 else 'odd' for n in nums]\nprint(kinds)", highlight: 2 },
        { type: 'output', text: "['even', 'odd', 'even', 'odd', 'even']" },
        { type: 'compare', left: { title: '[x for x in xs if c]', items: ['filter', 'shorter result', 'no else allowed'] }, right: { title: '[a if c else b for x in xs]', items: ['choice', 'same length', 'else required'] } },
      ],
      scene: {
        items: [
          srcRow({ label: 'for n in nums' }),
          outRow(PIPE_CHOICE.outStates.at(-1), { label: 'kinds', cellW: 1.1, color: 'butter' }),
          { id: 'pick', type: 'diamond', at: L1_EXPR, text: 'n % 2 == 0', yes: "'even'", no: "'odd'", w: 2.4, state: true, color: 'lilac', title: 'expression' },
          ...PIPE_CHOICE.chips,
        ],
        links: [
          { id: 'l-in', from: 'src', to: { id: 'pick', side: 'top' }, kind: 'flow', z: 0.1 },
          { id: 'l-out', from: { id: 'pick', side: 'bottom' }, to: 'out', kind: 'flow', arrow: true, z: 0.1 },
        ],
        focus: ['pick', 'out'],
        timeline: {
          tracks: [
            ...PIPE_CHOICE.tracks,
            ...range(5).map((k) => ({ target: `it${k}`, do: 'set', prop: 'color', value: 'butter', at: 300 + k * 1100 + 470 })),
            ...fillTracks(PIPE_CHOICE, 'out', 'values', (s) => s),
            { target: 'pick', do: 'steps', prop: 'state', values: NUMS.map((v) => v % 2 === 0), at: 700, dur: 5 * 1100 },
            { target: 'src', do: 'steps', prop: 'highlight', values: [...range(5), -1], at: 300, dur: 6 * 1100 },
          ],
          duration: PIPE_CHOICE.duration,
        },
      },
    },

    /* 6 */
    {
      short: 'Scope',
      kind: 'depth',
      title: 'The loop variable stays inside',
      learn: 3,
      body: [
        'A comprehension has its own **scope**. Its loop variable is bound there, not in the surrounding code.',
        'So a comprehension cannot overwrite your variables: after it finishes, the outer `n` still holds what it held before. (A plain `for` loop *would* have rebound it.)',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> n = 99', '>>> squares = [n * n for n in range(4)]', '>>> squares', '[0, 1, 4, 9]', '>>> n', '99'] },
      ],
      scene: {
        items: [
          { id: 'glob', type: 'table', at: [-3.2, -2.6], title: 'globals', color: 'sky', rows: [['n', '99'], ['squares', '[0, 1, 4, 9]']], minRows: 2, w: 3.8 },
          { id: 'zone', type: 'zone', at: [3.2, 0.4], w: 5.8, d: 5, color: 'lilac', label: 'own scope' },
          { id: 'inner', type: 'table', at: [4.8, -1.4], title: '[n * n for n in range(4)]', color: 'lilac', rows: [['n', '3']], minRows: 1, w: 5 },
          { id: 'sq', type: 'cells', at: [2.4, 0.9], values: ['0', '1', '4', '9'], cellW: 0.9, color: 'mint', indices: false },
        ],
        links: [{ id: 'l-res', from: 'sq', to: { id: 'glob', row: 1 }, kind: 'dashed', arrow: true }],
        focus: ['glob', 'inner', 'zone', 'sq'],
        timeline: {
          tracks: [
            { target: 'inner', do: 'steps', prop: 'rows', values: [[['n', '0']], [['n', '1']], [['n', '2']], [['n', '3']]], at: 300, dur: 3200 },
            { target: 'sq', do: 'steps', prop: 'values', values: [['0'], ['0', '1'], ['0', '1', '4'], ['0', '1', '4', '9']], at: 300, dur: 3200 },
            { target: 'glob', do: 'steps', prop: 'rows', values: [[['n', '99']], [['n', '99'], ['squares', '[0, 1, 4, 9]']]], at: 0, dur: 7000 },
            { target: 'glob', do: 'steps', prop: 'highlight', values: [-1, 0], at: 3600, dur: 1200 },
            { target: 'glob', do: 'pulse', at: 4300 },
          ],
          duration: 6200,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Source, filter, expression, new list',
      body: [
        'A list comprehension is a loop that builds a list, written as one expression. Use it when each new item is a simple function of an old one; switch back to a normal loop when the logic needs several statements.',
      ],
      blocks: [
        { type: 'formula', text: '[expression for item in iterable if condition]' },
        { type: 'checklist', items: ['Always builds a **new** list; the source is untouched', 'Trailing `if` filters (shorter result)', 'Leading `a if c else b` chooses (same length)', 'The loop variable does not leak out'] },
      ],
      scene: {
        items: [srcRow({ label: 'for n in nums' }), outRow(PIPE_BOTH.outStates.at(-1), { label: 'big' }), gateL1({ state: true }), exprL1('n * 10'), codeL1(['big = [n * 10', '       for n in nums', '       if n % 2 == 0]'], { lineNumbers: false }), ...PIPE_BOTH.chips],
        links: [
          { id: 'l-in', from: 'src', to: { id: 'gate', side: 'top' }, kind: 'flow', z: 0.1 },
          { id: 'l-gx', from: { id: 'gate', side: 'right' }, to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-out', from: 'expr', to: 'out', kind: 'flow', arrow: true, z: 0.1 },
        ],
        timeline: {
          tracks: [
            ...PIPE_BOTH.tracks,
            ...fillTracks(PIPE_BOTH, 'out', 'values', (s) => s),
            { target: 'gate', do: 'steps', prop: 'state', values: PIPE_BOTH.gateStates, at: 620, dur: 5 * 1100 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3, 1, 0], at: 300, dur: 5 * 1100 },
          ],
          duration: PIPE_BOTH.duration,
        },
      },
    },
  ],
};

/* ═════════════════════════ 2 · more-comprehensions ═════════════════════════ */

const WORDS = ['apple', 'fig', 'kiwi', 'pear'];
const L2_SRC = [-3, -3];
const L2_EXPR = [1.9, -1.9];
const L2_GATE = [-1.9, 1.9];
const P2 = 1.3; // cellW 1.2 + gap 0.1
const wordRow = (extra = {}) => ({ id: 'src', type: 'cells', at: L2_SRC, values: WORDS, cellW: 1.2, color: 'butter', label: 'for w in words', ...extra });
const exprL2 = (label, extra = {}) => ({ id: 'expr', type: 'box', at: L2_EXPR, w: 2.6, d: 1.2, h: 0.8, color: 'lilac', label, mono: true, title: 'expression', ...extra });
const DICT_AT = [6.8, -3.2];
const dictTable = (rows, extra = {}) => ({ id: 'dict', type: 'table', at: DICT_AT, title: 'lengths', color: 'lilac', rows, minRows: 4, w: 2.8, ...extra });

const PIPE_DICT = pipeline({
  n: WORDS.length,
  start: (k) => [cellX(L2_SRC, 4, k, P2), L2_SRC[1], 0.32],
  label: (k) => `'${WORDS[k]}'`,
  mapped: (k) => `'${WORDS[k]}': ${WORDS[k].length}`,
  expr: L2_EXPR,
  land: () => [DICT_AT[0], DICT_AT[1] - 0.2, 1.2],
  color: 'butter',
});
const DICT_ROWS = (s) => s.map((t) => t.split(': '));

const SET_AT = [3, 3];
const setRow = (values, extra = {}) => ({ id: 'set', type: 'cells', at: SET_AT, values, cellW: 0.9, color: 'mint', indices: false, label: 'a set', ...extra });
const PIPE_SET = pipeline({
  n: WORDS.length,
  start: (k) => [cellX(L2_SRC, 4, k, P2), L2_SRC[1], 0.32],
  label: (k) => `'${WORDS[k]}'`,
  mapped: (k) => String(WORDS[k].length),
  expr: L2_EXPR,
  land: (j, len) => [cellX(SET_AT, len, j, 1.0), SET_AT[1], 0.32],
  dupe: (k) => (k === 3 ? { index: 2 } : false),
  outColor: 'mint',
  color: 'butter',
});

const SCORES = [['ada', 91], ['bob', 42], ['cy', 67]];
const PAIR = ([n, s]) => `('${n}', ${s})`;
const P3 = 2.2;
const pairRow = (extra = {}) => ({ id: 'src', type: 'cells', at: L2_SRC, values: SCORES.map(PAIR), cellW: 2.1, color: 'butter', label: 'scores.items()', ...extra });
const PIPE_PASS = pipeline({
  n: 3,
  start: (k) => [cellX(L2_SRC, 3, k, P3), L2_SRC[1], 0.32],
  label: (k) => PAIR(SCORES[k]),
  mapped: (k) => `'${SCORES[k][0]}': ${SCORES[k][1]}`,
  pass: (k) => SCORES[k][1] >= 50,
  gate: L2_GATE,
  expr: L2_EXPR,
  land: () => [DICT_AT[0], DICT_AT[1] - 0.2, 1.2],
  color: 'butter',
});

const PEOPLE = [['ada', 36], ['bo', 12], ['cy', 19]];
const PERSON_X = (k) => -5.4 + k * 2.4;
const personBox = (k) => ({ id: `p${k}`, type: 'box', at: [PERSON_X(k), -3], w: 1.6, d: 1.2, h: 0.8, color: 'peach', label: PEOPLE[k][0], sub: `age ${PEOPLE[k][1]}`, title: 'Person' });
const NAMES_AT = [3, 3];
const PIPE_OBJ = pipeline({
  n: 3,
  start: (k) => [PERSON_X(k), -3, 0.8],
  label: () => 'p',
  mapped: (k) => `'${PEOPLE[k][0]}'`,
  pass: (k) => PEOPLE[k][1] >= 18,
  gate: L2_GATE,
  expr: L2_EXPR,
  land: (j, len) => [cellX(NAMES_AT, len, j, 1.1), NAMES_AT[1], 0.32],
  color: 'peach',
  outColor: 'butter',
  T: 1400,
  lead: 600,
});

const GEN_NUMS = [1, 2, 3];
const GEN_SRC = [-3, -2.6];
const GEN_AT = [1.2, 0.4];
const SUM_AT = [5.6, 3.0];

const moreComprehensions = {
  id: 'more-comprehensions',
  title: 'Dict and Set Comprehensions',
  summary: 'The same pipeline can fill a dictionary or a set, read from a dictionary, and pull attributes out of objects.',
  minutes: 8,
  learn: [
    'Build a dict with {key: value for …}',
    'Build a set with {value for …}',
    'Iterate over .items() and over objects',
    'Parentheses make a generator, not a tuple',
  ],
  steps: [
    /* 1 */
    {
      short: 'Dict',
      kind: 'concept',
      title: 'Curly braces and a colon build a dict',
      learn: 0,
      body: [
        'Write the pipeline in **curly braces** with `key: value` at the front, and you get a **dict comprehension**.',
        'Each item produces one key and one value. Here every word becomes a key, and its length the value.',
      ],
      blocks: [
        { type: 'code', title: 'lengths.py', code: "words = ['apple', 'fig', 'kiwi', 'pear']\nlengths = {w: len(w) for w in words}\nprint(lengths)", highlight: 2 },
        { type: 'output', text: "{'apple': 5, 'fig': 3, 'kiwi': 4, 'pear': 4}" },
      ],
      scene: {
        items: [wordRow(), exprL2('w: len(w)'), dictTable(DICT_ROWS(PIPE_DICT.outStates.at(-1))), ...PIPE_DICT.chips],
        links: [
          { id: 'l-in', from: 'src', to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-out', from: 'expr', to: 'dict', kind: 'flow', arrow: true, z: 0.1 },
        ],
        focus: ['expr', 'dict'],
        timeline: {
          tracks: [
            ...PIPE_DICT.tracks,
            ...fillTracks(PIPE_DICT, 'dict', 'rows', DICT_ROWS),
            { target: 'src', do: 'steps', prop: 'highlight', values: [...range(4), -1], at: 300, dur: 5 * 1100 },
          ],
          duration: PIPE_DICT.duration,
        },
      },
    },

    /* 2 */
    {
      short: 'Set',
      kind: 'how',
      title: 'Braces without a colon build a set',
      learn: 1,
      body: [
        'Drop the colon and the braces make a **set comprehension**. A set keeps each value **once**, so the second `4` (from `pear`) adds nothing.',
        'Sets have no order. The shell prints `{3, 4, 5}`, but you must not rely on any order.',
      ],
      blocks: [
        { type: 'code', title: 'sizes.py', code: "words = ['apple', 'fig', 'kiwi', 'pear']\nsizes = {len(w) for w in words}\nprint(sizes)", highlight: 2 },
        { type: 'output', text: '{3, 4, 5}' },
      ],
      scene: {
        items: [wordRow(), exprL2('len(w)'), setRow(PIPE_SET.outStates.at(-1)), ...PIPE_SET.chips],
        links: [
          { id: 'l-in', from: 'src', to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-set', from: 'expr', to: 'set', kind: 'flow', arrow: true, z: 0.1 },
        ],
        focus: ['expr', 'set'],
        timeline: {
          tracks: [
            ...PIPE_SET.tracks,
            ...fillTracks(PIPE_SET, 'set', 'values', (s) => s),
            { target: 'src', do: 'steps', prop: 'highlight', values: [...range(4), -1], at: 300, dur: 5 * 1100 },
            { target: 'set', do: 'set', prop: 'highlight', value: 2, at: 300 + 3 * 1100 + 900 },
            { target: 'set', do: 'pulse', at: 300 + 3 * 1100 + 900 },
          ],
          duration: PIPE_SET.duration,
        },
      },
    },

    /* 3 */
    {
      short: 'From a dict',
      kind: 'example',
      title: 'Reading from a dict with .items()',
      learn: 2,
      body: [
        'The source can be any iterable. `scores.items()` yields `(key, value)` **pairs**, and `for name, s in …` unpacks each pair into two names.',
        'Add a filter, and you get a new dict with only the passing scores. The original dict is left alone.',
      ],
      blocks: [
        { type: 'code', title: 'passed.py', code: "scores = {'ada': 91, 'bob': 42, 'cy': 67}\npassed = {name: s for name, s in scores.items() if s >= 50}\nprint(passed)", highlight: 2 },
        { type: 'output', text: "{'ada': 91, 'cy': 67}" },
      ],
      scene: {
        items: [
          pairRow(),
          { id: 'gate', type: 'diamond', at: L2_GATE, text: 's >= 50', yes: 'keep', no: 'skip', title: 'if', w: 2.2, state: true },
          exprL2('name: s'),
          dictTable(DICT_ROWS(PIPE_PASS.outStates.at(-1)), { title: 'passed', minRows: 3 }),
          ...PIPE_PASS.chips,
        ],
        links: [
          { id: 'l-in', from: 'src', to: { id: 'gate', side: 'top' }, kind: 'flow', z: 0.1 },
          { id: 'l-gx', from: { id: 'gate', side: 'right' }, to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-out', from: 'expr', to: 'dict', kind: 'flow', arrow: true, z: 0.1 },
        ],
        focus: ['gate', 'dict'],
        timeline: {
          tracks: [
            ...PIPE_PASS.tracks,
            ...fillTracks(PIPE_PASS, 'dict', 'rows', DICT_ROWS),
            { target: 'gate', do: 'steps', prop: 'state', values: PIPE_PASS.gateStates, at: 620, dur: 3 * 1100 },
            { target: 'src', do: 'steps', prop: 'highlight', values: [...range(3), -1], at: 300, dur: 4 * 1100 },
          ],
          duration: PIPE_PASS.duration,
        },
      },
    },

    /* 4 */
    {
      short: 'Objects',
      kind: 'example',
      title: 'Pulling attributes out of objects',
      body: [
        'Comprehensions work just as well on a list of **objects**. The condition and the expression can read any **attribute**.',
        'Here each `Person` is tested on `p.age`, and only its `name` string travels on into the new list.',
      ],
      blocks: [
        { type: 'code', title: 'adults.py', code: "class Person:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\npeople = [Person('ada', 36), Person('bo', 12), Person('cy', 19)]\nadults = [p.name for p in people if p.age >= 18]\nprint(adults)", highlight: 7 },
        { type: 'output', text: "['ada', 'cy']" },
      ],
      scene: {
        items: [
          ...range(3).map(personBox),
          { id: 'gate', type: 'diamond', at: L2_GATE, text: 'p.age >= 18', yes: 'keep', no: 'skip', title: 'if', w: 2.4, state: true },
          exprL2('p.name'),
          { id: 'names', type: 'cells', at: NAMES_AT, values: PIPE_OBJ.outStates.at(-1), cellW: 1.0, color: 'butter', label: 'adults' },
          ...PIPE_OBJ.chips,
        ],
        links: [
          { id: 'l-gx', from: { id: 'gate', side: 'right' }, to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-out', from: 'expr', to: 'names', kind: 'flow', arrow: true, z: 0.1 },
        ],
        focus: ['gate', 'expr', 'names'],
        timeline: {
          tracks: [
            ...PIPE_OBJ.tracks,
            ...fillTracks(PIPE_OBJ, 'names', 'values', (s) => s),
            { target: 'gate', do: 'steps', prop: 'state', values: PIPE_OBJ.gateStates, at: 920, dur: 3 * 1400 },
            ...range(3).map((k) => ({ target: `p${k}`, do: 'pulse', at: 600 + k * 1400 })),
          ],
          duration: PIPE_OBJ.duration,
        },
      },
    },

    /* 5 */
    {
      short: 'Generator',
      kind: 'depth',
      title: 'Parentheses give a generator',
      learn: 3,
      body: [
        'There is no tuple comprehension. With **round brackets** you get a **generator expression**: an object that produces its values **one at a time**, only when asked.',
        'Passed straight to a function like `sum()`, it computes `1, 4, 9` on demand. No list of squares is ever built.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> nums = [1, 2, 3]', '>>> (x * x for x in nums)', '<generator object <genexpr> at 0x…>', '>>> sum(x * x for x in nums)', '14'] },
        { type: 'callout', tone: 'tip', text: 'Need a tuple? Write `tuple(x * x for x in nums)`.' },
      ],
      scene: {
        items: [
          { id: 'src', type: 'cells', at: GEN_SRC, values: GEN_NUMS.map(String), cellW: 0.9, color: 'mint', label: 'nums' },
          { id: 'gen', type: 'machine', at: GEN_AT, w: 2.6, d: 2.2, label: 'genexpr', chipLabel: 'x * x', labelSize: 15, busy: true },
          { id: 'sum', type: 'box', at: SUM_AT, w: 1.8, d: 1.4, h: 0.9, color: 'lilac', label: 'sum()', mono: true },
          { id: 'total', type: 'chip', at: [SUM_AT[0], SUM_AT[1] - 0.2, 0.9], text: '14', color: 'mint', size: 'md', title: 'total' },
          ...GEN_NUMS.map((v, k) => ({ id: `g${k}`, type: 'chip', at: [cellX(GEN_SRC, 3, k, 1.0), GEN_SRC[1], 0.32], text: String(v), color: 'mint', size: 'sm', layer: 12, dim: false })),
        ],
        links: [
          { id: 'l-ask', from: 'sum', to: 'gen', kind: 'dashed', label: 'next?' },
          { id: 'l-in', from: 'src', to: 'gen', kind: 'flow', z: 0.1 },
        ],
        focus: ['gen', 'sum', 'total'],
        timeline: {
          tracks: [
            ...GEN_NUMS.flatMap((v, k) => {
              const t0 = 400 + k * 1500;
              return [
                { target: 'l-ask', do: 'pulse', at: t0 },
                { target: `g${k}`, do: 'show', at: t0 + 200, dur: 150 },
                { target: `g${k}`, do: 'move', path: [[cellX(GEN_SRC, 3, k, 1.0), GEN_SRC[1], 0.32], [GEN_AT[0], GEN_AT[1], 0.9], [SUM_AT[0], SUM_AT[1], 0.95]], at: t0 + 200, dur: 1000 },
                { target: `g${k}`, do: 'set', prop: 'text', value: String(v * v), at: t0 + 700 },
                { target: `g${k}`, do: 'hide', at: t0 + 1200, dur: 200 },
              ];
            }),
            { target: 'total', do: 'steps', prop: 'text', values: ['0', '1', '5', '14'], at: 0, dur: 4 * 1500 },
            { target: 'src', do: 'steps', prop: 'highlight', values: [-1, 0, 1, 2, -1], at: 0, dur: 5 * 1500 },
            { target: 'total', do: 'pulse', at: 4 * 1500 },
          ],
          duration: 7400,
        },
      },
    },

    /* 6 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Brackets decide what you build',
      body: [
        'All comprehensions share the same pipeline, `expression for item in iterable if condition`. Only the **brackets** around it decide what gets built.',
      ],
      blocks: [
        { type: 'table', head: ['You write', 'You get'], rows: [['`[x for x in xs]`', 'a list'], ['`{k: v for k, v in pairs}`', 'a dict'], ['`{x for x in xs}`', 'a set (duplicates collapse)'], ['`(x for x in xs)`', 'a generator (lazy)']] },
        { type: 'callout', tone: 'warn', text: '`{}` on its own is an empty **dict**, not an empty set. Use `set()` for that.' },
      ],
      scene: {
        items: [
          wordRow(),
          exprL2('w: len(w)'),
          dictTable(DICT_ROWS(PIPE_DICT.outStates.at(-1))),
          setRow(PIPE_SET.outStates.at(-1)),
          { id: 'names', type: 'cells', at: [-4.6, 1.2], values: ['5', '3', '4', '4'], cellW: 0.9, color: 'mint', label: 'a list' },
        ],
        links: [
          { id: 'l-in', from: 'src', to: 'expr', kind: 'flow', z: 0.1 },
          { id: 'l-out', from: 'expr', to: 'dict', kind: 'flow', arrow: true, z: 0.1 },
          { id: 'l-set', from: 'expr', to: 'set', kind: 'flow', arrow: true, z: 0.1 },
          { id: 'l-list', from: 'expr', to: 'names', kind: 'flow', arrow: true, z: 0.1 },
        ],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'label', values: ['len(w)', 'len(w)', 'w: len(w)'], at: 0, dur: 4500 },
            { target: 'names', do: 'pulse', at: 300 },
            { target: 'set', do: 'pulse', at: 1800 },
            { target: 'dict', do: 'pulse', at: 3300 },
          ],
          duration: 5600,
        },
      },
    },
  ],
};

/* ═════════════════════════ 3 · recursion ═════════════════════════ */

const CD_CODE = [
  'def countdown(n):',
  '    if n == 0:',
  '        print("Liftoff!")',
  '        return',
  '    print(n)',
  '    countdown(n - 1)',
  '',
  'countdown(3)',
];
const MOD = { label: '<module>', color: 'sand' };
const CD = (n) => ({ label: `countdown(n=${n})`, color: n === 0 ? 'mint' : 'peach' });
const recStack = (layers, extra = {}) => ({ id: 'calls', type: 'stack', at: [5.6, 2.0], w: 3.6, d: 1.6, layerH: 0.56, title: 'call stack', layers, minLayers: 5, mono: true, labelSize: 13, ...extra });
const cdCode = (extra = {}) => ({ id: 'code', type: 'code', at: [-1.6, -3.4], title: 'countdown.py', lines: CD_CODE, ...extra });
const cdTerm = (lines, extra = {}) => ({ id: 'term', type: 'screen', at: [12.2, -0.6], w: 3.4, rows: 5, lines, ...extra });

const CD_DOWN = [
  { st: [MOD], hl: 8, out: [] },
  { st: [MOD, CD(3)], hl: 5, out: ['3'] },
  { st: [MOD, CD(3), CD(2)], hl: 5, out: ['3', '2'] },
  { st: [MOD, CD(3), CD(2), CD(1)], hl: 5, out: ['3', '2', '1'] },
  { st: [MOD, CD(3), CD(2), CD(1), CD(0)], hl: 3, out: ['3', '2', '1', 'Liftoff!'] },
];
const CD_FULL = CD_DOWN[4].st;
const CD_UP = [
  { st: CD_FULL, hl: 4 },
  { st: CD_FULL.slice(0, 4), hl: 6 },
  { st: CD_FULL.slice(0, 3), hl: 6 },
  { st: CD_FULL.slice(0, 2), hl: 6 },
  { st: [MOD], hl: 8 },
];
const ALL_OUT = ['3', '2', '1', 'Liftoff!'];

const UP_CODE = ['def count_up(n):', '    if n == 0:', '        return', '    count_up(n - 1)', '    print(n)', '', 'count_up(3)'];
const CU = (n) => ({ label: `count_up(n=${n})`, color: n === 0 ? 'mint' : 'peach' });
const CU_FULL = [MOD, CU(3), CU(2), CU(1), CU(0)];
const CU_RUN = [
  { st: [MOD], hl: 7, out: [] },
  { st: CU_FULL.slice(0, 2), hl: 4, out: [] },
  { st: CU_FULL.slice(0, 3), hl: 4, out: [] },
  { st: CU_FULL.slice(0, 4), hl: 4, out: [] },
  { st: CU_FULL, hl: 3, out: [] },
  { st: CU_FULL.slice(0, 4), hl: 5, out: ['1'] },
  { st: CU_FULL.slice(0, 3), hl: 5, out: ['1', '2'] },
  { st: CU_FULL.slice(0, 2), hl: 5, out: ['1', '2', '3'] },
];

const NEG = (n) => ({ label: `countdown(n=${n})`, color: 'peach' });
const NEG_LAYERS = [
  [MOD],
  [MOD, NEG(-1)],
  [MOD, NEG(-1), NEG(-2)],
  [MOD, NEG(-1), NEG(-2), NEG(-3)],
  [MOD, NEG(-1), NEG(-2), NEG(-3), { label: '⋮', color: 'peach' }],
  [MOD, NEG(-1), NEG(-2), NEG(-3), { label: '⋮', color: 'peach' }, { label: 'countdown(n=…)', color: 'rose' }],
];

const recursion = {
  id: 'recursion',
  title: 'Recursion',
  summary: 'A function may call itself. Each call gets its own frame; a base case stops the chain, and then the frames come off again, one by one.',
  minutes: 9,
  learn: [
    'A recursive function calls itself',
    'Each call has its own frame and its own n',
    'The base case stops the recursion',
    'Code after the call runs on the way back',
  ],
  steps: [
    /* 1 */
    {
      short: 'Self-call',
      kind: 'concept',
      title: 'A function that calls itself',
      learn: 0,
      body: [
        'Inside its body, a function may call **any** function, including **itself**. Such a function is called **recursive**.',
        '`countdown(3)` prints 3 and then calls `countdown(2)`: the same code, with a smaller argument. That call pushes a new frame on the call stack, exactly like any other call.',
      ],
      blocks: [{ type: 'code', title: 'countdown.py', code: CD_CODE.join('\n'), highlight: 6 }],
      scene: {
        items: [cdCode({ highlight: 6 }), recStack(CD_DOWN[2].st), cdTerm(['3'])],
        links: [{ id: 'l-call', from: { id: 'code', line: 6 }, to: { id: 'calls', layer: 2 }, kind: 'flow', arrow: true }],
        focus: ['calls', 'code'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: CD_DOWN.slice(0, 3).map((s) => s.st), at: 0, dur: 3300 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [8, 5, 6], at: 0, dur: 3300 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['3'], ['3']], at: 0, dur: 3300 },
            { target: 'calls', do: 'pulse', at: 2400 },
          ],
          duration: 4800,
        },
      },
    },

    /* 2 */
    {
      short: 'Frames',
      kind: 'how',
      title: 'Every call gets its own n',
      learn: 1,
      body: [
        'Each call runs in its **own frame** with its **own local** `n`. The frame for `countdown(3)` keeps `n = 3` even while `countdown(2)` runs above it with `n = 2`.',
        'Only the **top** frame is running. Every frame below is paused at line 6, waiting for the call it made to come back.',
      ],
      blocks: [{ type: 'sequence', items: ['`countdown(3)` prints 3, calls `countdown(2)`', '`countdown(2)` prints 2, calls `countdown(1)`', '`countdown(1)` prints 1, calls `countdown(0)`'] }],
      scene: {
        items: [cdCode({ highlight: 5 }), recStack(CD_DOWN[3].st, { highlight: 3 }), cdTerm(['3', '2', '1'])],
        focus: ['calls', 'term'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: CD_DOWN.slice(0, 4).map((s) => s.st), at: 0, dur: 4800 },
            { target: 'calls', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3], at: 0, dur: 4800 },
            { target: 'code', do: 'steps', prop: 'highlight', values: CD_DOWN.slice(0, 4).map((s) => s.hl), at: 0, dur: 4800 },
            { target: 'term', do: 'steps', prop: 'lines', values: CD_DOWN.slice(0, 4).map((s) => s.out), at: 0, dur: 4800 },
          ],
          duration: 6200,
        },
      },
    },

    /* 3 */
    {
      short: 'Base case',
      kind: 'how',
      title: 'The base case stops the chain',
      learn: 2,
      body: [
        'Every recursive function needs a **base case**: an input it answers **directly**, without calling itself again.',
        'For `countdown` it is `n == 0`. That call prints `Liftoff!` and returns. It is the **top** of the stack: the deepest the recursion goes.',
      ],
      blocks: [
        { type: 'code', title: 'countdown.py', code: CD_CODE.join('\n'), highlight: [2, 3, 4] },
        { type: 'callout', tone: 'tip', text: 'Each recursive call must move **closer** to the base case. Here `n - 1` does that.' },
      ],
      scene: {
        items: [
          cdCode({ highlight: 3 }),
          recStack(CD_FULL, { highlight: 4 }),
          cdTerm(ALL_OUT),
          { id: 'gate', type: 'diamond', at: [5.6, -5.0], text: 'n == 0', yes: 'True', no: 'False', state: true, w: 2.2 },
        ],
        links: [{ id: 'l-gate', from: { id: 'gate', side: 'bottom' }, to: { id: 'calls', layer: 4 }, kind: 'flow', arrow: true }],
        focus: ['gate', 'calls'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [CD_DOWN[3].st, CD_FULL], at: 0, dur: 2000 },
            { target: 'calls', do: 'steps', prop: 'highlight', values: [3, 4], at: 0, dur: 2000 },
            { target: 'gate', do: 'steps', prop: 'state', values: [false, true], at: 0, dur: 2000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [5, 2, 3], at: 0, dur: 3000 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['3', '2', '1'], ALL_OUT], at: 0, dur: 4000 },
            { target: 'term', do: 'pulse', at: 2100 },
          ],
          duration: 4600,
        },
      },
    },

    /* 4 */
    {
      short: 'Unwind',
      kind: 'how',
      title: 'Then the frames come off',
      body: [
        'When `countdown(0)` returns, its frame is **popped** and control goes back to `countdown(1)`, right after its call on line 6. Nothing is left to do there, so it returns too.',
        'The stack **unwinds** one frame at a time until only `<module>` is left. Recursion always has two phases: **down** to the base case, then **back up**.',
      ],
      blocks: [{ type: 'terminal', title: 'Terminal', lines: ['$ python3 countdown.py', '3', '2', '1', 'Liftoff!'] }],
      scene: {
        items: [cdCode({ highlight: 8 }), recStack([MOD]), cdTerm(ALL_OUT)],
        focus: ['calls'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: CD_UP.map((s) => s.st), at: 0, dur: 5000 },
            { target: 'calls', do: 'steps', prop: 'highlight', values: [4, 3, 2, 1, 0], at: 0, dur: 5000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: CD_UP.map((s) => s.hl), at: 0, dur: 5000 },
          ],
          duration: 6400,
        },
      },
    },

    /* 5 */
    {
      short: 'After',
      kind: 'example',
      title: 'Work after the call runs on the way back',
      learn: 3,
      body: [
        'Move `print(n)` **after** the recursive call. Now each frame first waits for the deeper calls to finish and prints only when control comes back to it.',
        'Nothing is printed on the way down. On the way up the frames print 1, then 2, then 3: the **reverse** order.',
      ],
      blocks: [
        { type: 'code', title: 'count_up.py', code: UP_CODE.join('\n'), highlight: [4, 5] },
        { type: 'output', text: '1  2  3   (one per line)' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [-1.6, -3.4], title: 'count_up.py', lines: UP_CODE, highlight: 7 },
          recStack(CU_FULL.slice(0, 2), { highlight: 1 }),
          cdTerm(['1', '2', '3']),
        ],
        focus: ['calls', 'term'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: CU_RUN.map((s) => s.st), at: 0, dur: 8000 },
            { target: 'calls', do: 'steps', prop: 'highlight', values: CU_RUN.map((s) => s.st.length - 1), at: 0, dur: 8000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: CU_RUN.map((s) => s.hl), at: 0, dur: 8000 },
            { target: 'term', do: 'steps', prop: 'lines', values: CU_RUN.map((s) => s.out), at: 0, dur: 8000 },
          ],
          duration: 9200,
        },
      },
    },

    /* 6 */
    {
      short: 'No base',
      kind: 'problem',
      title: 'A base case you never reach',
      body: [
        'A base case only helps if the calls actually **reach** it. `countdown(-1)` subtracts 1 forever: `n` goes -2, -3, … and never equals 0.',
        'Frames pile up until CPython hits its **recursion limit** (1000 by default) and raises `RecursionError`. The fix: test `n <= 0`, which every negative start also reaches.',
      ],
      blocks: [
        { type: 'terminal', title: 'Terminal (shortened)', lines: ['>>> countdown(-1)', '-1', '-2', '…', 'RecursionError: maximum recursion depth exceeded'] },
      ],
      scene: {
        items: [
          cdCode({ highlight: 2, marks: { 2: 'error' } }),
          recStack(NEG_LAYERS[5], { highlight: 5 }),
          { id: 'depth', type: 'chip', at: [5.6, 5.2, 0.02], text: 'depth 1000', color: 'rose', size: 'md' },
          cdTerm(['-1', '-2', '…', 'RecursionError:', ' maximum depth'], { rows: 5 }),
        ],
        focus: ['calls', 'depth', 'code'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: NEG_LAYERS, at: 0, dur: 4200 },
            { target: 'calls', do: 'steps', prop: 'highlight', values: [-1, 5], at: 0, dur: 8400 },
            { target: 'depth', do: 'count', from: 1, to: 1000, format: 'depth {n}', at: 0, dur: 4200, ease: 'in' },
            { target: 'term', do: 'steps', prop: 'lines', values: [['-1'], ['-1', '-2'], ['-1', '-2', '…'], ['-1', '-2', '…'], ['-1', '-2', '…', 'RecursionError:', ' maximum depth']], at: 0, dur: 5000 },
            { target: 'depth', do: 'blink', times: 2, at: 4300, dur: 600 },
          ],
          duration: 6200,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Down to the base case, back up',
      body: [
        'A recursive function solves a problem by calling itself on a **smaller** version of it. Each call is a frame on the stack; the **base case** answers without recursing; then the frames return in reverse order.',
      ],
      blocks: [
        { type: 'checklist', items: ['Every call pushes a frame with its own locals', 'A base case answers directly', 'Each call must get closer to the base case', 'Code after the recursive call runs while unwinding', 'Too deep: `RecursionError` at about 1000 frames'] },
      ],
      scene: {
        items: [cdCode({ highlight: 6 }), recStack(CD_FULL, { highlight: 4 }), cdTerm(ALL_OUT)],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [...CD_DOWN.map((s) => s.st), ...CD_UP.slice(1).map((s) => s.st)], at: 0, dur: 7200 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [...CD_DOWN.map((s) => s.hl), ...CD_UP.slice(1).map((s) => s.hl)], at: 0, dur: 7200 },
            { target: 'term', do: 'steps', prop: 'lines', values: [...CD_DOWN.map((s) => s.out), ALL_OUT, ALL_OUT, ALL_OUT, ALL_OUT], at: 0, dur: 7200 },
          ],
          duration: 8400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 4 · recursion-return-values ═════════════════════════ */

const FACT_CODE = ['def factorial(n):', '    if n <= 1:', '        return 1', '    return n * factorial(n - 1)', '', 'print(factorial(4))'];
const FA = (n, sub) => ({ label: `factorial(${n})`, color: n === 1 ? 'mint' : 'peach', ...(sub ? { sub } : {}) });
const factStack = (layers, extra = {}) => ({ id: 'calls', type: 'stack', at: [5.6, 2.0], w: 3.4, d: 1.6, layerH: 0.56, title: 'call stack', layers, minLayers: 5, mono: true, labelSize: 13, ...extra });
const factCode = (extra = {}) => ({ id: 'code', type: 'code', at: [-0.4, -3.0], title: 'factorial.py', lines: FACT_CODE, ...extra });
// A returned value riding on the right of stack layer i.
const retAt = (i) => ({ id: 'calls', layer: i, offset: [1.4, -1.0, 0.25] });

const F_DOWN = [
  [MOD],
  [MOD, FA(4, '4 * ?')],
  [MOD, FA(4, '4 * ?'), FA(3, '3 * ?')],
  [MOD, FA(4, '4 * ?'), FA(3, '3 * ?'), FA(2, '2 * ?')],
  [MOD, FA(4, '4 * ?'), FA(3, '3 * ?'), FA(2, '2 * ?'), FA(1, 'base')],
];
const F_UP = [
  { st: F_DOWN[4], ret: 'returns 1', at: 4 },
  { st: [MOD, FA(4, '4 * ?'), FA(3, '3 * ?'), FA(2, '2 * 1')], ret: 'returns 2', at: 3 },
  { st: [MOD, FA(4, '4 * ?'), FA(3, '3 * 2')], ret: 'returns 6', at: 2 },
  { st: [MOD, FA(4, '4 * 6')], ret: 'returns 24', at: 1 },
];

// fib call tree: node ids are paths ('r', 'rL', 'rR', 'rLL', …) so they stay stable between steps.
const fibTree = (n, path = 'r') => ({
  id: path,
  label: `fib(${n})`,
  color: n < 2 ? 'mint' : 'lilac',
  ...(n < 2 ? {} : { children: [fibTree(n - 1, path + 'L'), fibTree(n - 2, path + 'R')] }),
});
const treeIds = (t) => [t.id, ...(t.children || []).flatMap(treeIds)];
const findNode = (t, id) => (t.id === id ? t : (t.children || []).map((c) => findNode(c, id)).find(Boolean));
const FIB4 = fibTree(4);
const FIB5 = fibTree(5);
const FIB_CODE = ['def fib(n):', '    if n < 2:', '        return n', '    return fib(n - 1) + fib(n - 2)'];
const fibCode = (extra = {}) => ({ id: 'code', type: 'code', at: [-6.4, -2.6], title: 'fib.py', lines: FIB_CODE, ...extra });
const fibTreeItem = (root, extra = {}) => ({ id: 'tree', type: 'tree', at: [2.6, 0.6], root, title: 'calls', gapX: 1.15, fontSize: 12, ...extra });

const recursionReturnValues = {
  id: 'recursion-return-values',
  title: 'Recursion with Return Values',
  summary: 'A recursive call can hand back a value. Results are combined on the way back up the stack — and a function that calls itself twice can do a surprising amount of repeated work.',
  minutes: 9,
  learn: [
    'Define a problem in terms of a smaller one',
    'Return values travel back up the stack',
    'Two recursive calls make a call tree',
    'Naive Fibonacci repeats work',
  ],
  steps: [
    /* 1 */
    {
      short: 'Smaller',
      kind: 'concept',
      title: 'A problem made of a smaller one',
      learn: 0,
      body: [
        'The **factorial** `4!` is `4 · 3 · 2 · 1 = 24`. Look closer: `4!` is just `4 · 3!`, and `3!` is `3 · 2!`. Each factorial contains a **smaller factorial**.',
        'That is the shape recursion loves: `n! = n · (n − 1)!`, with the base case `1! = 1`. The code says exactly that.',
      ],
      blocks: [
        { type: 'code', title: 'factorial.py', code: FACT_CODE.join('\n'), highlight: [2, 3, 4] },
        { type: 'formula', text: 'n! = n · (n − 1)!      1! = 1' },
      ],
      scene: {
        items: [
          factCode({ highlight: 4 }),
          { id: 'expr', type: 'chip', at: [5.2, 1.6, 0], text: '24', color: 'mint', size: 'lg', title: 'factorial(4)', upright: true, w: 1.5, d: 0.8 },
        ],
        focus: ['expr', 'code'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'text', values: ['factorial(4)', '4 * factorial(3)', '4 * 3 * factorial(2)', '4 * 3 * 2 * factorial(1)', '4 * 3 * 2 * 1', '24'], at: 300, dur: 6000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [6, 4, 4, 4, 3, 6], at: 300, dur: 6000 },
            { target: 'expr', do: 'pulse', at: 5400 },
          ],
          duration: 7400,
        },
      },
    },

    /* 2 */
    {
      short: 'Down',
      kind: 'how',
      title: 'Going down: each frame waits',
      body: [
        '`factorial(4)` cannot finish yet: it needs `factorial(3)` first. So it **pauses** in the middle of `4 * ?` and calls. The same happens at 3 and at 2.',
        'Four frames are on the stack, each holding a **pending** multiplication. `factorial(1)` is the base case: it can answer straight away.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'The `?` is not stored anywhere magic: it is the half-finished expression in that frame, waiting for the call to return.' }],
      scene: {
        items: [factCode({ highlight: 3 }), factStack(F_DOWN[4], { highlight: 4 })],
        links: [{ id: 'l-call', from: { id: 'code', line: 4 }, to: { id: 'calls', layer: -1 }, kind: 'flow', arrow: true }],
        focus: ['calls'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: F_DOWN, at: 0, dur: 5000 },
            { target: 'calls', do: 'steps', prop: 'highlight', values: [-1, -1, -1, -1, 4], at: 0, dur: 5000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [6, 4, 4, 4, 3], at: 0, dur: 5000 },
          ],
          duration: 6200,
        },
      },
    },

    /* 3 */
    {
      short: 'Up',
      kind: 'how',
      title: 'Coming back: values ride up',
      learn: 1,
      body: [
        'The base case **returns** 1. Its frame is popped and the 1 lands in the waiting `2 * ?`, which becomes `2 * 1` and returns 2.',
        'Each return fills the hole one frame lower: 2, then 6, then 24. The answer is assembled **on the way back up**.',
      ],
      blocks: [
        { type: 'sequence', items: ['`factorial(1)` returns 1', '`factorial(2)` returns 2 · 1 = 2', '`factorial(3)` returns 3 · 2 = 6', '`factorial(4)` returns 4 · 6 = 24'] },
        { type: 'output', text: '24' },
      ],
      scene: {
        items: [
          factCode({ highlight: 6 }),
          factStack(F_DOWN[4]), // full stack: the layer anchors below resolve against it; the steps track pops frames
          { id: 'ret', type: 'chip', at: [8, 2.8, 0.6], text: '24', color: 'mint', size: 'md', upright: true, title: 'returns' },
        ],
        focus: ['calls', 'ret'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: F_UP.map((s) => s.st), at: 0, dur: 5600 },
            { target: 'ret', do: 'steps', prop: 'text', values: F_UP.map((s) => s.ret.replace('returns ', '')), at: 0, dur: 5600 },
            ...F_UP.map((s, k) => ({ target: 'ret', do: 'move', path: [retAt(s.at), retAt(s.at - 1)], at: k * 1400 + 700, dur: 600 })),
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4, 4, 4], at: 0, dur: 5600 },
          ],
          duration: 7400,
        },
      },
    },

    /* 4 */
    {
      short: 'Two calls',
      kind: 'concept',
      title: 'Two calls make a tree',
      learn: 2,
      body: [
        'Fibonacci numbers are defined by **two** smaller ones: `fib(n) = fib(n − 1) + fib(n − 2)`, with `fib(0) = 0` and `fib(1) = 1`.',
        'Every call that is not a base case now makes **two** calls. Drawn out, the calls form a **call tree**. The stack at any moment is one path from the root down.',
      ],
      blocks: [
        { type: 'code', title: 'fib.py', code: FIB_CODE.join('\n') + '\n\nprint(fib(4))', highlight: 4 },
        { type: 'output', text: '3' },
      ],
      scene: {
        items: [fibCode({ highlight: 4 }), fibTreeItem(FIB4, { highlight: ['r', 'rL', 'rLL'] })],
        focus: ['tree'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'tween', prop: 'reveal', from: 1, to: 9, at: 300, dur: 3200, ease: 'linear' },
            { target: 'tree', do: 'steps', prop: 'highlight', values: [['r'], ['r', 'rL'], ['r', 'rL', 'rLL'], ['r', 'rL', 'rLL', 'rLLL']], at: 3800, dur: 2400 },
          ],
          duration: 7400,
        },
      },
    },

    /* 5 */
    {
      short: 'Repeats',
      kind: 'problem',
      title: 'Naive Fibonacci repeats itself',
      learn: 3,
      body: [
        'Look at the tree for `fib(5)`: `fib(3)` is computed **twice**, `fib(2)` three times, `fib(1)` five times. Every repeated subtree is work done again from scratch.',
        'The tree roughly doubles with each step of `n`. `fib(5)` makes 15 calls; `fib(30)` makes **2,692,537**.',
      ],
      blocks: [
        { type: 'table', head: ['n', 'calls of fib'], rows: [['5', '15'], ['10', '177'], ['20', '21,891'], ['30', '2,692,537']] },
        { type: 'callout', tone: 'tip', text: 'The fix is to **remember** answers you already have. That is the memoization lesson.' },
      ],
      scene: {
        items: [
          fibCode({ highlight: 4 }),
          fibTreeItem(FIB5, { highlight: 'fib(1)' }),
          { id: 'count', type: 'chip', at: [7.6, 1.6, 0], text: 'fib(1) × 5', color: 'accent', size: 'md', upright: true, w: 1.5, d: 0.8 },
        ],
        focus: ['tree', 'count'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'highlight', values: ['fib(3)', 'fib(2)', 'fib(1)'], at: 300, dur: 5400 },
            { target: 'count', do: 'steps', prop: 'text', values: ['fib(3) × 2', 'fib(2) × 3', 'fib(1) × 5'], at: 300, dur: 5400 },
            { target: 'count', do: 'pulse', at: 300 },
            { target: 'count', do: 'pulse', at: 2100 },
            { target: 'count', do: 'pulse', at: 3900 },
          ],
          duration: 6600,
        },
      },
    },

    /* 6 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Down with questions, up with answers',
      body: [
        'A recursive function with a return value breaks the problem into **smaller calls** on the way down and **combines** their answers on the way up.',
      ],
      blocks: [
        { type: 'checklist', items: ['Base case returns a value directly', 'Other calls wait with a pending expression', 'Each return fills the waiting expression one frame lower', 'Two self-calls per call → a call tree that can grow exponentially'] },
      ],
      scene: {
        items: [factCode({ highlight: 4 }), factStack(F_DOWN[4], { highlight: 4 })],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [...F_DOWN, ...F_UP.slice(1).map((s) => s.st)], at: 0, dur: 7200 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [6, 4, 4, 4, 3, 4, 4, 4, 6], at: 0, dur: 7200 },
          ],
          duration: 8400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 5 · binary-search ═════════════════════════ */

const ITEMS = [2, 5, 8, 12, 16, 23, 38, 41, 56, 62, 72, 77, 81, 90, 94, 99];
const BS_AT = [0, 0];
const BS_P = 0.9; // cellW 0.8 + gap 0.1
/** Trace of iterative binary search: one entry per comparison. */
function bsTrace(target) {
  const out = [];
  let lo = 0;
  let hi = ITEMS.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const v = ITEMS[mid];
    const cmp = v === target ? '==' : v < target ? '<' : '>';
    out.push({ lo, hi, mid, v, cmp });
    if (cmp === '==') break;
    if (cmp === '<') lo = mid + 1;
    else hi = mid - 1;
  }
  return { steps: out, lo, hi };
}
const TR72 = bsTrace(72).steps;
// "then" column of the trace tables: the concrete update, e.g. `lo = 8`.
const thenCell = (s) => (s.cmp === '<' ? `\`lo = ${s.mid + 1}\`` : `\`hi = ${s.mid - 1}\``);
const TR40 = bsTrace(40);
const bsRow = (extra = {}) => ({ id: 'items', type: 'cells', at: BS_AT, values: ITEMS.map(String), cellW: 0.8, gap: 0.1, color: 'mint', fontSize: 12, label: 'items (sorted)', ...extra });
const win = (s, color = 'accent') => ({ from: s.lo, to: s.hi + 1, label: `lo=${s.lo}  hi=${s.hi}`, color });
/** Cells dimmed outside lo..hi. */
const dimOutside = (lo, hi) => ITEMS.map((v, i) => (i < lo || i > hi ? { v: String(v), dim: true } : String(v)));
const cmpText = (s, t) => (s.cmp === '==' ? `${s.v} == ${t}  found` : s.cmp === '<' ? `${s.v} < ${t}  go right` : `${s.v} > ${t}  go left`);
const BS_ITER = [
  'def binary_search(items, target):',
  '    lo, hi = 0, len(items) - 1',
  '    while lo <= hi:',
  '        mid = (lo + hi) // 2',
  '        if items[mid] == target:',
  '            return mid',
  '        elif items[mid] < target:',
  '            lo = mid + 1',
  '        else:',
  '            hi = mid - 1',
  '    return -1',
];
const BS_REC = [
  'def search(items, target, lo, hi):',
  '    if lo > hi:',
  '        return -1',
  '    mid = (lo + hi) // 2',
  '    if items[mid] == target:',
  '        return mid',
  '    if items[mid] < target:',
  '        return search(items, target, mid + 1, hi)',
  '    return search(items, target, lo, mid - 1)',
];
const BS_TIME = 1300;
const bsTracks = (tr, target, { at = 300, T = BS_TIME } = {}) => [
  { target: 'items', do: 'steps', prop: 'span', values: tr.map((s) => win(s)), at, dur: tr.length * T },
  { target: 'items', do: 'steps', prop: 'values', values: tr.map((s) => dimOutside(s.lo, s.hi)), at, dur: tr.length * T },
  { target: 'items', do: 'steps', prop: 'highlight', values: tr.map((s) => s.mid), at, dur: tr.length * T },
  { target: 'cmp', do: 'steps', prop: 'text', values: tr.map((s) => cmpText(s, target)), at, dur: tr.length * T },
];
const cmpChip = (text, extra = {}) => ({ id: 'cmp', type: 'chip', at: [2.4, 3.6, 0], text, color: 'paper', size: 'md', title: 'items[mid] vs target', upright: true, w: 1.5, d: 0.8, ...extra });
const midTag = (cell) => ({ id: 'n-mid', type: 'tag', at: [-3.4, 3.4], name: 'mid', to: { id: 'items', cell }, color: 'sky' });
const BARS = [16, 8, 4, 2, 1];

const binarySearch = {
  id: 'binary-search',
  title: 'Binary Search',
  summary: 'In a sorted list, one comparison with the middle item rules out half of the remaining candidates. Repeat, and even a million items take only 20 looks.',
  minutes: 10,
  learn: [
    'Why linear search is slow',
    'Halve the range with one comparison',
    'log2(n) steps instead of n',
    'Iterative and recursive versions',
  ],
  steps: [
    /* 1 */
    {
      short: 'Linear',
      kind: 'concept',
      title: 'Looking at every item',
      learn: 0,
      body: [
        'The simple way to find a value is **linear search**: look at index 0, then 1, then 2, … until you find it. That is what `in` and `.index()` do on a list.',
        'Finding 72 here takes **11** looks. In a list of a million items, an unlucky search takes a million.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> items.index(72)', '10'] }],
      scene: {
        items: [
          bsRow({ highlight: 10 }),
          { id: 'n-i', type: 'tag', at: [-3.4, 3.4], name: 'i', to: { id: 'items', cell: 10 }, color: 'sky' },
          { id: 'cnt', type: 'chip', at: [2.4, 3.6, 0], text: 'looks: 11', color: 'paper', size: 'md', upright: true, w: 1.5, d: 0.8 },
        ],
        focus: ['items', 'cnt'],
        timeline: {
          tracks: [
            { target: 'n-i', do: 'steps', prop: 'to', values: range(11).map((c) => ({ id: 'items', cell: c })), at: 200, dur: 11 * 380 },
            { target: 'items', do: 'steps', prop: 'highlight', values: range(11), at: 200, dur: 11 * 380 },
            { target: 'cnt', do: 'steps', prop: 'text', values: range(11).map((c) => `looks: ${c + 1}`), at: 200, dur: 11 * 380 },
            { target: 'cnt', do: 'pulse', at: 200 + 11 * 380 },
          ],
          duration: 200 + 11 * 380 + 1600,
        },
      },
    },

    /* 2 */
    {
      short: 'Middle',
      kind: 'how',
      title: 'One look rules out half',
      learn: 1,
      body: [
        'Because the list is **sorted**, comparing the target with the **middle** item tells you which half it must be in.',
        'Looking for 72: the middle item is 41. Since `41 < 72`, and everything left of 41 is even smaller, the whole left half is ruled out with a **single comparison**.',
      ],
      blocks: [{ type: 'formula', text: 'mid = (lo + hi) // 2' }],
      scene: {
        items: [
          bsRow({ span: win(TR72[1]), values: dimOutside(TR72[1].lo, TR72[1].hi), highlight: 7 }),
          midTag(7),
          cmpChip(cmpText(TR72[0], 72)),
        ],
        focus: ['items', 'cmp'],
        timeline: {
          tracks: [
            { target: 'items', do: 'steps', prop: 'span', values: [win(TR72[0]), win(TR72[0]), win(TR72[1])], at: 300, dur: 3600 },
            { target: 'items', do: 'steps', prop: 'values', values: [ITEMS.map(String), ITEMS.map(String), dimOutside(8, 15)], at: 300, dur: 3600 },
            { target: 'items', do: 'steps', prop: 'highlight', values: [-1, 7, 7], at: 300, dur: 3600 },
            { target: 'cmp', do: 'steps', prop: 'text', values: ['?', '41 < 72', cmpText(TR72[0], 72)], at: 300, dur: 3600 },
            { target: 'n-mid', do: 'show', at: 1500 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 */
    {
      short: 'Halving',
      kind: 'example',
      title: 'Halve, halve, halve: found',
      body: [
        'Repeat on the half that is left. The window shrinks 16 → 8 → 3 → 1 and 72 is found at index 10 after **4** comparisons instead of 11.',
        'The names `lo` and `hi` mark the window; `mid` is its middle. Each comparison moves `lo` up past `mid` or `hi` down below it.',
      ],
      blocks: [
        { type: 'table', head: ['lo', 'hi', 'mid', 'items[mid]', 'then'], rows: TR72.map((s) => [String(s.lo), String(s.hi), String(s.mid), String(s.v), s.cmp === '==' ? 'found' : thenCell(s)]) },
      ],
      scene: {
        items: [
          bsRow({ span: win(TR72[3], 'mint'), values: dimOutside(10, 10), highlight: 10 }),
          { ...midTag(10), to: { id: 'items', cell: 10 } },
          cmpChip(cmpText(TR72[3], 72), { color: 'mint' }),
        ],
        focus: ['items', 'cmp'],
        timeline: {
          tracks: [
            ...bsTracks(TR72, 72),
            { target: 'n-mid', do: 'steps', prop: 'to', values: TR72.map((s) => ({ id: 'items', cell: s.mid })), at: 300, dur: 4 * BS_TIME },
            { target: 'cmp', do: 'steps', prop: 'color', values: ['paper', 'paper', 'paper', 'mint'], at: 300, dur: 4 * BS_TIME },
            { target: 'cmp', do: 'pulse', at: 300 + 3 * BS_TIME },
          ],
          duration: 300 + 4 * BS_TIME + 1500,
        },
      },
    },

    /* 4 */
    {
      short: 'log2',
      kind: 'tradeoff',
      title: 'Halving beats counting',
      learn: 2,
      body: [
        'Every comparison **halves** the window. A list of `n` items can be halved only about **log2(n)** times before one item is left.',
        'So doubling the list adds just **one** step. A million sorted items need at most 20 comparisons; a billion need 30. The price: the list must be **sorted** first.',
      ],
      blocks: [
        { type: 'table', head: ['items n', 'linear (worst)', 'binary (worst)'], rows: [['16', '16', '5'], ['1,000', '1,000', '10'], ['1,000,000', '1,000,000', '20'], ['1,000,000,000', '1,000,000,000', '30']] },
      ],
      scene: {
        items: [
          ...BARS.map((size, k) => ({ id: `bar${k}`, type: 'box', at: [-3 + size * 0.25, -1.6 + k * 1.1], w: size * 0.5, d: 0.8, h: 0.5, color: k === 4 ? 'accent' : 'mint', title: k === 0 ? '16 items' : String(size) })),
          { id: 'cnt', type: 'chip', at: [3.8, 3.2, 0], text: '1,000,000 → 20 steps', color: 'paper', size: 'md', upright: true, w: 1.5, d: 0.8 },
        ],
        focus: ['bar4', 'cnt'],
        timeline: {
          tracks: [
            ...BARS.map((_, k) => ({ target: `bar${k}`, do: 'show', at: 200 + k * 700 })),
            { target: 'cnt', do: 'steps', prop: 'text', values: ['16 → 4 halvings', '1,000 → 10 steps', '1,000,000 → 20 steps'], at: 3800, dur: 3000 },
          ],
          duration: 8000,
        },
      },
    },

    /* 5 */
    {
      short: 'Loop',
      kind: 'how',
      title: 'Binary search with a loop',
      learn: 3,
      body: [
        'The iterative version keeps `lo` and `hi` in two variables and loops **while the window is not empty**, `lo <= hi`.',
        'Each round computes `mid`, returns it on a match, or moves one end past `mid`. If the window empties, the target is not there and the function returns `-1`.',
      ],
      blocks: [{ type: 'code', title: 'bsearch.py', code: BS_ITER.join('\n'), highlight: [3, 4] }],
      scene: {
        items: [
          bsRow({ at: [0, 1.6], span: win(TR72[3], 'mint'), values: dimOutside(10, 10), highlight: 10 }),
          { id: 'code', type: 'code', at: [0.6, -3.6], title: 'bsearch.py', lines: BS_ITER, highlight: 6, fontSize: 12 },
          { id: 'n-lo', type: 'tag', at: [-5.6, 4.6], name: 'lo', to: { id: 'items', cell: 10 }, color: 'sky' },
          { id: 'n-hi', type: 'tag', at: [6.2, 4.6], name: 'hi', to: { id: 'items', cell: 10 }, color: 'sky' },
        ],
        focus: ['code', 'items'],
        timeline: {
          tracks: [
            { target: 'items', do: 'steps', prop: 'span', values: TR72.map((s) => win(s)), at: 300, dur: 4 * 1600 },
            { target: 'items', do: 'steps', prop: 'values', values: TR72.map((s) => dimOutside(s.lo, s.hi)), at: 300, dur: 4 * 1600 },
            { target: 'items', do: 'steps', prop: 'highlight', values: TR72.map((s) => s.mid), at: 300, dur: 4 * 1600 },
            { target: 'n-lo', do: 'steps', prop: 'to', values: TR72.map((s) => ({ id: 'items', cell: s.lo })), at: 300, dur: 4 * 1600 },
            { target: 'n-hi', do: 'steps', prop: 'to', values: TR72.map((s) => ({ id: 'items', cell: s.hi })), at: 300, dur: 4 * 1600 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [4, 8, 4, 10, 4, 8, 4, 6], at: 300, dur: 4 * 1600 },
          ],
          duration: 300 + 4 * 1600 + 1400,
        },
      },
    },

    /* 6 */
    {
      short: 'Recursive',
      kind: 'how',
      title: 'Binary search that calls itself',
      body: [
        'Binary search is naturally recursive: searching a window means comparing with its middle and then **searching a half-window** with the same function.',
        'Each call pushes a frame with its own `lo` and `hi`. The base cases are a match and an **empty window** (`lo > hi`). The found index is returned up through every frame.',
      ],
      blocks: [{ type: 'code', title: 'bsearch_rec.py', code: BS_REC.join('\n'), highlight: [2, 5, 8, 9] }],
      scene: {
        items: [
          bsRow({ at: [-1, 3.2], span: win(TR72[3], 'mint'), values: dimOutside(10, 10), highlight: 10 }),
          factStack([MOD, ...TR72.map((s) => ({ label: `search(lo=${s.lo}, hi=${s.hi})`, color: s.cmp === '==' ? 'mint' : 'peach' }))], { id: 'calls', at: [6.6, -1.4], w: 4.2, highlight: 4 }),
        ],
        focus: ['calls', 'items'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: range(5).map((k) => [MOD, ...TR72.slice(0, k).map((s) => ({ label: `search(lo=${s.lo}, hi=${s.hi})`, color: s.cmp === '==' ? 'mint' : 'peach' }))]), at: 0, dur: 5 * 1100 },
            { target: 'items', do: 'steps', prop: 'span', values: [win(TR72[0]), ...TR72.map((s) => win(s))], at: 0, dur: 5 * 1100 },
            { target: 'items', do: 'steps', prop: 'values', values: [ITEMS.map(String), ...TR72.map((s) => dimOutside(s.lo, s.hi))], at: 0, dur: 5 * 1100 },
            { target: 'items', do: 'steps', prop: 'highlight', values: [-1, ...TR72.map((s) => s.mid)], at: 0, dur: 5 * 1100 },
            { target: 'calls', do: 'steps', prop: 'highlight', values: [-1, -1, -1, -1, 4], at: 0, dur: 5 * 1100 },
          ],
          duration: 5 * 1100 + 1600,
        },
      },
    },

    /* 7 */
    {
      short: 'Not found',
      kind: 'problem',
      title: 'When the window empties',
      body: [
        'Search for 40, which is not in the list. After 4 comparisons `lo` is 7 and `hi` is 6: the window is **empty**, so the answer is `-1`.',
        'On an **unsorted** list binary search does not crash. It silently gives **wrong answers**.',
      ],
      blocks: [
        { type: 'table', head: ['lo', 'hi', 'mid', 'items[mid]', 'then'], rows: [...TR40.steps.map((s) => [String(s.lo), String(s.hi), String(s.mid), String(s.v), thenCell(s)]), [String(TR40.lo), String(TR40.hi), '', 'empty', '`-1`']] },
      ],
      scene: {
        items: [
          bsRow({ values: dimOutside(99, -1), highlight: [] }),
          midTag(6),
          cmpChip('lo > hi  →  -1', { color: 'rose' }),
        ],
        focus: ['items', 'cmp'],
        timeline: {
          tracks: [
            ...bsTracks(TR40.steps, 40),
            { target: 'n-mid', do: 'steps', prop: 'to', values: TR40.steps.map((s) => ({ id: 'items', cell: s.mid })), at: 300, dur: 4 * BS_TIME },
            { target: 'items', do: 'set', prop: 'span', value: [], at: 300 + 4 * BS_TIME },
            { target: 'items', do: 'set', prop: 'values', value: dimOutside(99, -1), at: 300 + 4 * BS_TIME },
            { target: 'items', do: 'set', prop: 'highlight', value: [], at: 300 + 4 * BS_TIME },
            { target: 'cmp', do: 'set', prop: 'text', value: 'lo > hi  →  -1', at: 300 + 4 * BS_TIME },
            { target: 'cmp', do: 'steps', prop: 'color', values: ['paper', 'paper', 'paper', 'paper', 'rose'], at: 300, dur: 5 * BS_TIME },
          ],
          duration: 300 + 5 * BS_TIME + 1400,
        },
      },
    },

    /* 8 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Sorted data, halved each time',
      body: [
        'Binary search finds a value in a **sorted** list by comparing with the middle and discarding half the window each time: about **log2(n)** comparisons.',
      ],
      blocks: [
        { type: 'checklist', items: ['Only works on sorted data', 'Window `lo..hi`, middle `mid = (lo + hi) // 2`', 'Doubling the data adds one step', 'Loop while `lo <= hi`; empty window → not found', 'Recursive version: one frame per halving'] },
        { type: 'callout', tone: 'tip', text: 'The standard library has it ready: `bisect.bisect_left(items, 72)` returns 10.' },
      ],
      scene: {
        items: [bsRow({ span: win(TR72[3], 'mint'), values: dimOutside(10, 10), highlight: 10 }), midTag(10), cmpChip(cmpText(TR72[3], 72), { color: 'mint' })],
        timeline: {
          tracks: [
            ...bsTracks(TR72, 72),
            { target: 'n-mid', do: 'steps', prop: 'to', values: TR72.map((s) => ({ id: 'items', cell: s.mid })), at: 300, dur: 4 * BS_TIME },
          ],
          duration: 300 + 4 * BS_TIME + 1500,
        },
      },
    },
  ],
};

/* ═════════════════════════ 6 · recursive-trees ═════════════════════════ */

// The sorted binary tree used throughout:      8
//                                           3     10
//                                          1 6   9  14
const TN = (v, kids, extra = {}) => ({ id: `n${v}`, label: String(v), color: 'peach', ...(kids ? { children: kids } : {}), ...extra });
const BST = TN(8, [TN(3, [TN(1), TN(6)]), TN(10, [TN(9), TN(14)])]);
const mapTree = (t, fn) => fn({ ...t, ...(t.children ? { children: t.children.map((c) => mapTree(c, fn)) } : {}) });
const recolor = (fn) => mapTree(BST, (n) => ({ ...n, ...fn(n) }));
const subtreeIds = (t) => [t.id, ...(t.children || []).flatMap(subtreeIds)];
const NODE_CODE = [
  'class Node:',
  '    def __init__(self, value, left=None, right=None):',
  '        self.value = value',
  '        self.left = left',
  '        self.right = right',
  '',
  'root = Node(8, Node(3, Node(1), Node(6)),',
  '              Node(10, Node(9), Node(14)))',
];
const treeAt = [3.4, 0.8];
const bstItem = (root = BST, extra = {}) => ({ id: 'tree', type: 'tree', at: treeAt, root, title: 'binary tree', gapX: 1.5, gapZ: 1.3, fontSize: 14, ...extra });
const nodeCode = (extra = {}) => ({ id: 'code', type: 'code', at: [-5.2, -2.6], title: 'tree.py', lines: NODE_CODE, fontSize: 11.5, ...extra });

const POST = ['n1', 'n6', 'n3', 'n9', 'n14', 'n10', 'n8'];
const SUM_ROWS = [['1', '1'], ['6', '6'], ['3', '3 + 1 + 6 = 10'], ['9', '9'], ['14', '14'], ['10', '10 + 9 + 14 = 33'], ['8', '8 + 10 + 33 = 51']];
const SUM_CODE = ['def total(node):', '    if node is None:', '        return 0', '    return (node.value', '            + total(node.left)', '            + total(node.right))'];
const IN_ORDER = ['n1', 'n3', 'n6', 'n8', 'n9', 'n10', 'n14'];
const IN_CODE = ['def show(node):', '    if node is None:', '        return', '    show(node.left)', '    print(node.value)', '    show(node.right)'];

const SIDE_COLORS = (pivot) => {
  const p = findNode(BST, pivot);
  const left = new Set(subtreeIds(p.children[0]));
  const right = new Set(subtreeIds(p.children[1]));
  return recolor((n) => ({ color: n.id === pivot ? 'accent' : left.has(n.id) ? 'sky' : right.has(n.id) ? 'mint' : 'peach', dim: !(n.id === pivot || left.has(n.id) || right.has(n.id)) }));
};
const FIND_STATES = [
  recolor(() => ({})),
  recolor((n) => ({ dim: ['n3', 'n1', 'n6'].includes(n.id) })),
  recolor((n) => ({ dim: ['n3', 'n1', 'n6', 'n14'].includes(n.id) })),
  recolor((n) => ({ dim: ['n3', 'n1', 'n6', 'n14'].includes(n.id), color: n.id === 'n9' ? 'mint' : n.color })),
];
const FIND_BUBBLES = ['9 > 8 → go right', '9 < 10 → go left', '9 == 9 → found', '9 == 9 → found'];
const FIND_NODES = ['n8', 'n10', 'n9', 'n9'];
const NONE = (id) => ({ id, label: 'None', color: 'gray', dim: true });
const withLeaf6 = (right) => mapTree(BST, (n) => (n.id === 'n6' ? { ...n, children: [NONE('n6L'), right] } : n));
const INS_BEFORE = withLeaf6(NONE('n6R'));
const INS_AFTER = withLeaf6({ id: 'n7', label: '7', color: 'accent' });
const INS_CODE = [
  'def insert(node, value):',
  '    if value < node.value:',
  '        if node.left is None:',
  '            node.left = Node(value)',
  '        else:',
  '            insert(node.left, value)',
  '    else:',
  '        if node.right is None:',
  '            node.right = Node(value)',
  '        else:',
  '            insert(node.right, value)',
];

const recursiveTrees = {
  id: 'recursive-trees',
  title: 'Recursive Data: Trees',
  summary: 'A binary tree is made of nodes whose children are smaller trees. Recursive functions follow that shape naturally: to sum, print or search a tree, handle one node and recurse into its subtrees.',
  minutes: 11,
  learn: [
    'A node holds a value and two subtrees',
    'Recursive functions mirror the tree',
    'In a sorted tree, left < node < right',
    'Find and insert walk a single path',
  ],
  steps: [
    /* 1 */
    {
      short: 'Nodes',
      kind: 'concept',
      title: 'A tree is a node plus two trees',
      learn: 0,
      body: [
        'A **binary tree** is built from **nodes**. Each node holds a value and two children, `left` and `right`. Each child is either another node or `None`.',
        'So every child is itself the root of a smaller tree, a **subtree**. The data is recursive, which is why recursive code fits it so well.',
      ],
      blocks: [{ type: 'code', title: 'tree.py', code: NODE_CODE.join('\n'), highlight: [3, 4, 5] }],
      scene: {
        items: [bstItem(BST, { highlight: subtreeIds(BST.children[0]) })],
        focus: ['tree'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'highlight', values: [['n8'], subtreeIds(BST.children[0]), subtreeIds(BST.children[1]), ['n6']], at: 300, dur: 6000 },
          ],
          duration: 7000,
        },
      },
    },

    /* 2 */
    {
      short: 'Build',
      kind: 'how',
      title: 'Nested Node calls build it',
      body: [
        'Calling `Node(...)` inside the arguments of another `Node(...)` builds the tree from the **inside out**: leaves are created first and handed to their parents.',
        'In the end a single name, `root`, refers to the top node. Every other node is reached by following `left` and `right` references.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'Leaves are nodes whose `left` and `right` are both `None`.' }],
      scene: {
        items: [
          nodeCode({ highlight: [7, 8] }),
          bstItem(),
          { id: 'n-root', type: 'tag', at: [-0.6, 0.6], name: 'root', to: { id: 'tree', node: 'n8' }, color: 'sky' },
        ],
        focus: ['tree', 'code'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'tween', prop: 'reveal', from: 0, to: 7, at: 300, dur: 3200, ease: 'linear' },
            { target: 'n-root', do: 'show', at: 3700 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 */
    {
      short: 'Sum',
      kind: 'example',
      title: 'Summing a tree recursively',
      learn: 1,
      body: [
        'The sum of a tree is the node’s value plus the sum of its left subtree plus the sum of its right subtree. An empty tree (`None`) sums to **0**: the base case.',
        'The answers are finished **bottom-up**: a node can only report its total once both children have reported theirs.',
      ],
      blocks: [
        { type: 'code', title: 'tree.py', code: SUM_CODE.join('\n') + '\n\nprint(total(root))', highlight: [2, 3], runnable: false },
        { type: 'output', text: '51' },
      ],
      scene: {
        items: [
          bstItem(BST, { highlight: 'n8' }),
          { id: 'ret', type: 'table', at: [10.2, -0.4], title: 'total(node) returns', color: 'lilac', rows: SUM_ROWS, minRows: 7, w: 4.3, highlight: 6 },
        ],
        focus: ['tree', 'ret'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'highlight', values: POST, at: 300, dur: 7 * 800 },
            { target: 'ret', do: 'tween', prop: 'reveal', from: 0, to: 7, at: 300, dur: 7 * 800, ease: 'linear' },
            { target: 'ret', do: 'steps', prop: 'highlight', values: range(7), at: 300, dur: 7 * 800 },
          ],
          duration: 300 + 7 * 800 + 1500,
        },
      },
    },

    /* 4 */
    {
      short: 'Traverse',
      kind: 'example',
      title: 'Left, node, right',
      body: [
        'To print every value: print the left subtree, then the node, then the right subtree. This order is called **in-order traversal**.',
        'The three lines of the function do exactly that, and the recursion takes care of every level below. The output comes out **sorted**: a hint about how this tree was built.',
      ],
      blocks: [
        { type: 'code', title: 'tree.py', code: IN_CODE.join('\n'), highlight: [4, 5, 6], runnable: false },
        { type: 'output', text: '1 3 6 8 9 10 14   (one per line)' },
      ],
      scene: {
        items: [
          bstItem(BST, { highlight: 'n14' }),
          { id: 'term', type: 'screen', at: [10.2, -0.4], w: 3.2, rows: 7, lines: ['1', '3', '6', '8', '9', '10', '14'] },
        ],
        focus: ['tree', 'term'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'highlight', values: IN_ORDER, at: 300, dur: 7 * 700 },
            { target: 'term', do: 'steps', prop: 'lines', values: range(7).map((k) => ['1', '3', '6', '8', '9', '10', '14'].slice(0, k + 1)), at: 300, dur: 7 * 700 },
          ],
          duration: 300 + 7 * 700 + 1500,
        },
      },
    },

    /* 5 */
    {
      short: 'Sorted',
      kind: 'concept',
      title: 'A sorted tree: smaller left, larger right',
      learn: 2,
      body: [
        'Our tree has a special property: for **every** node, all values in its left subtree are **smaller** and all values in its right subtree are **larger**. It is a **sorted binary tree** (a binary search tree).',
        'That is why in-order traversal printed the values in order.',
      ],
      blocks: [{ type: 'compare', left: { title: 'left of 8', items: ['1, 3, 6', 'all < 8'] }, right: { title: 'right of 8', items: ['9, 10, 14', 'all > 8'] } }],
      scene: {
        items: [bstItem(SIDE_COLORS('n8'))],
        focus: ['tree'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'root', values: [SIDE_COLORS('n8'), SIDE_COLORS('n3'), SIDE_COLORS('n10'), SIDE_COLORS('n8')], at: 300, dur: 6400 },
          ],
          duration: 7200,
        },
      },
    },

    /* 6 */
    {
      short: 'Find',
      kind: 'how',
      title: 'Finding a value takes one path',
      learn: 3,
      body: [
        'To find 9, compare with the root: 9 > 8, so 9 can only be on the **right**. The whole left subtree is ruled out at once, just like half the window in binary search.',
        'Each step goes one level down, so the work is the tree’s **height**, not its size.',
      ],
      blocks: [{ type: 'code', title: 'tree.py', code: 'def find(node, value):\n    if node is None:\n        return False\n    if value == node.value:\n        return True\n    if value < node.value:\n        return find(node.left, value)\n    return find(node.right, value)', highlight: [6, 7, 8], runnable: false }],
      scene: {
        items: [
          bstItem(FIND_STATES[3], { highlight: 'n9' }),
          { id: 'b', type: 'bubble', at: [3.4, 0.8, 1.6], to: { id: 'tree', node: 'n9' }, text: FIND_BUBBLES[3], tone: 'accent', offset: [-150, 60], size: 13 },
        ],
        focus: ['tree'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'root', values: FIND_STATES, at: 300, dur: 4 * 1300 },
            { target: 'tree', do: 'steps', prop: 'highlight', values: FIND_NODES, at: 300, dur: 4 * 1300 },
            { target: 'b', do: 'steps', prop: 'to', values: FIND_NODES.map((node) => ({ id: 'tree', node })), at: 300, dur: 4 * 1300 },
            { target: 'b', do: 'steps', prop: 'text', values: FIND_BUBBLES, at: 300, dur: 4 * 1300 },
          ],
          duration: 300 + 4 * 1300 + 1000,
        },
      },
    },

    /* 7 */
    {
      short: 'Insert',
      kind: 'how',
      title: 'Inserting walks down to a None',
      body: [
        'To insert 7, walk down as if searching for it: 7 < 8 go left, 7 > 3 go right, 7 > 6 go right. The right child of 6 is `None`: that empty spot is where 7 belongs.',
        'A new `Node(7)` replaces that `None`, and the tree is still sorted.',
      ],
      blocks: [{ type: 'code', title: 'tree.py', code: INS_CODE.join('\n'), highlight: [8, 9], runnable: false }],
      scene: {
        items: [bstItem(INS_AFTER, { highlight: 'n7' })],
        focus: ['tree'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'root', values: [INS_BEFORE, INS_BEFORE, INS_BEFORE, INS_BEFORE, INS_AFTER], at: 300, dur: 5 * 1000 },
            { target: 'tree', do: 'steps', prop: 'highlight', values: ['n8', 'n3', 'n6', 'n6R', 'n7'], at: 300, dur: 5 * 1000 },
          ],
          duration: 300 + 5 * 1000 + 1400,
        },
      },
    },

    /* 8 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Code shaped like the data',
      body: [
        'A tree is a node plus subtrees, so tree functions are a **base case for `None`** plus a recursive call per subtree. In a **sorted** tree, search and insert follow a single path down.',
      ],
      blocks: [
        { type: 'checklist', items: ['Node = value + left + right', '`None` is the empty tree: the base case', 'Sum, height, traversal visit both subtrees', 'Sorted tree: left < node < right', 'Find and insert visit one node per level'] },
      ],
      scene: {
        items: [bstItem(INS_AFTER)],
        timeline: {
          tracks: [{ target: 'tree', do: 'steps', prop: 'highlight', values: [...IN_ORDER.slice(0, 3), 'n7', ...IN_ORDER.slice(3), []], at: 300, dur: 9 * 600 }],
          duration: 300 + 9 * 600 + 1200,
        },
      },
    },
  ],
};

/* ═════════════════════════ 7 · memoization ═════════════════════════ */

// The memoized call tree: a call whose n is already in the memo returns at once (no children).
function memoTree(n, path, memo) {
  if (memo.has(n)) return { id: path, label: `fib(${n})`, color: 'mint' };
  const left = memoTree(n - 1, path + 'L', memo);
  const right = memoTree(n - 2, path + 'R', memo);
  memo.add(n);
  return { id: path, label: `fib(${n})`, color: 'lilac', children: [left, right] };
}
const MEMO5 = memoTree(5, 'r', new Set([0, 1]));
// Events of the memoized fib(5): visit a call (highlight it) or store a result in the memo.
const MEMO_ROWS0 = [['0', '0'], ['1', '1']];
const MEMO_EVENTS = [
  { node: 'r' }, { node: 'rL' }, { node: 'rLL' }, { node: 'rLLL' }, { node: 'rLLLL' }, { node: 'rLLLR' },
  { node: 'rLLL', row: ['2', '1'] }, { node: 'rLLR' }, { node: 'rLL', row: ['3', '2'] }, { node: 'rLR' },
  { node: 'rL', row: ['4', '3'] }, { node: 'rR' }, { node: 'r', row: ['5', '5'] },
];
const memoRowsAt = (k) => [...MEMO_ROWS0, ...MEMO_EVENTS.slice(0, k + 1).filter((e) => e.row).map((e) => e.row)];
const MEMO_CODE = [
  'memo = {0: 0, 1: 1}',
  '',
  'def fib(n):',
  '    if n in memo:',
  '        return memo[n]',
  '    memo[n] = fib(n - 1) + fib(n - 2)',
  '    return memo[n]',
];
const memoTable = (rows, extra = {}) => ({ id: 'memo', type: 'table', at: [10.4, -0.6], title: 'memo', color: 'sky', rows, minRows: 6, w: 2.4, ...extra });
// Nodes of the naive fib(5) tree whose work the memo will skip (repeated subtrees).
const REPEATED = [...subtreeIds(findNode(FIB5, 'rR')), ...subtreeIds(findNode(FIB5, 'rLR')), 'rLLR'];
const memoTreeItem = (root, extra = {}) => ({ id: 'tree', type: 'tree', at: [2.6, 0.6], root, title: 'calls', gapX: 1.15, fontSize: 12, ...extra });
const CACHE_CODE = ['from functools import cache', '', '@cache', 'def fib(n):', '    if n < 2:', '        return n', '    return fib(n - 1) + fib(n - 2)', '', 'print(fib(100))'];

// fib(n) call counts: naive 2·fib(n+1) − 1, memoized 2n − 1; bar heights grow with the naive count.
// Calls made by naive fib(n): 2·fib(n + 1) − 1.
const naiveCalls = (n) => { let a = 0, b = 1; for (let i = 0; i < n + 1; i++) [a, b] = [b, a + b]; return 2 * a - 1; };
const LEG = 144;
const GROW = [[5, '15', '9', 0.12, 0.1], [10, '177', '19', 0.3, 0.12], [15, '1,973', '29', 0.6, 0.14], [20, '21,891', '39', 1.1, 0.16], [25, '242,785', '49', 1.9, 0.18], [30, '2,692,537', '59', 3.2, 0.2]];

const memoization = {
  id: 'memoization',
  title: 'Memoization',
  summary: 'Store each answer the first time you compute it, and look it up next time. For recursive Fibonacci this turns millions of calls into a few dozen.',
  minutes: 9,
  learn: [
    'Cache results in a dict',
    'A cache hit cuts off a whole subtree',
    'From exponential to linear calls',
    'functools.cache does it for you',
  ],
  steps: [
    /* 1 */
    {
      short: 'Waste',
      kind: 'concept',
      title: 'Same question, asked again',
      body: [
        'In the naive `fib(5)` tree, the whole `fib(3)` subtree is computed twice and `fib(2)` three times. The answers never change: `fib(3)` is always 2.',
        'The idea of **memoization**: the first time you compute an answer, **write it down**. Next time the same question comes, look it up instead of recomputing.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'The name comes from *memo*: a note to remember something by.' }],
      scene: {
        items: [memoTreeItem(FIB5, { highlight: REPEATED }), memoTable(MEMO_ROWS0)],
        focus: ['tree'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'highlight', values: [[], subtreeIds(findNode(FIB5, 'rR')), REPEATED], at: 300, dur: 4200 },
            { target: 'memo', do: 'pulse', at: 4600 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 */
    {
      short: 'Memo dict',
      kind: 'how',
      title: 'A dict remembers the answers',
      learn: 0,
      body: [
        'Keep a **dict** from `n` to `fib(n)`. Start it with the base cases. Before computing, the function checks the dict: if `n` is a key, it returns the stored value at once (a **cache hit**).',
        'Otherwise it computes the answer the usual way, **stores** it, then returns it (a **miss**).',
      ],
      blocks: [{ type: 'code', title: 'fib_memo.py', code: MEMO_CODE.join('\n') + '\n\nprint(fib(5))', highlight: [4, 5, 6] }],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [-1.2, -2.4], title: 'fib_memo.py', lines: MEMO_CODE, highlight: 4 },
          { id: 'gate', type: 'diamond', at: [4.6, 1.6], text: 'n in memo', yes: 'hit', no: 'miss', state: true, w: 2.4 },
          memoTable([...MEMO_ROWS0, ['2', '1'], ['3', '2']], { highlight: 3 }),
          { id: 'q', type: 'chip', at: [4.6, 4.2, 0], text: 'fib(3)', color: 'lilac', size: 'md', upright: true, w: 1.5, d: 0.8 },
        ],
        links: [
          { id: 'l-hit', from: { id: 'gate', side: 'right' }, to: 'memo', kind: 'flow', arrow: true, label: 'return memo[n]' },
          { id: 'l-q', from: 'q', to: { id: 'gate', side: 'bottom' }, kind: 'flow', arrow: true },
        ],
        focus: ['gate', 'memo'],
        timeline: {
          tracks: [
            { target: 'q', do: 'steps', prop: 'text', values: ['fib(4)', 'fib(4)', 'fib(3)'], at: 300, dur: 4800 },
            { target: 'gate', do: 'steps', prop: 'state', values: [false, false, true], at: 300, dur: 4800 },
            { target: 'memo', do: 'steps', prop: 'rows', values: [[...MEMO_ROWS0, ['2', '1'], ['3', '2']], [...MEMO_ROWS0, ['2', '1'], ['3', '2'], ['4', '3']], [...MEMO_ROWS0, ['2', '1'], ['3', '2'], ['4', '3']]], at: 300, dur: 4800 },
            { target: 'memo', do: 'steps', prop: 'highlight', values: [-1, 4, 3], at: 300, dur: 4800 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [4, 6, 5], at: 300, dur: 4800 },
          ],
          duration: 6400,
        },
      },
    },

    /* 3 */
    {
      short: 'Pruned',
      kind: 'example',
      title: 'Hits cut whole subtrees off',
      learn: 1,
      body: [
        'Run the memoized `fib(5)`. The first branch goes all the way down and fills the memo on the way back: 2, 3, 4. Every later call for an `n` it has seen is a **hit** and returns at once, with **no children**.',
        'The two repeated subtrees are gone. **9** calls instead of 15.',
      ],
      blocks: [{ type: 'number', value: '9', caption: 'calls of fib for fib(5) with memo (15 without).' }],
      scene: {
        items: [memoTreeItem(MEMO5, { highlight: 'r' }), memoTable(memoRowsAt(MEMO_EVENTS.length - 1), { highlight: 5 })],
        focus: ['tree', 'memo'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'root', values: [FIB5, MEMO5], at: 200, dur: 1600 },
            { target: 'tree', do: 'steps', prop: 'highlight', values: MEMO_EVENTS.map((e) => e.node), at: 1100, dur: MEMO_EVENTS.length * 450 },
            { target: 'memo', do: 'steps', prop: 'rows', values: MEMO_EVENTS.map((_, k) => memoRowsAt(k)), at: 1100, dur: MEMO_EVENTS.length * 450 },
            { target: 'memo', do: 'steps', prop: 'highlight', values: MEMO_EVENTS.map((e, k) => (e.row ? memoRowsAt(k).length - 1 : -1)), at: 1100, dur: MEMO_EVENTS.length * 450 },
          ],
          duration: 1100 + MEMO_EVENTS.length * 450 + 1400,
        },
      },
    },

    /* 4 */
    {
      short: 'Linear',
      kind: 'tradeoff',
      title: 'Exponential becomes linear',
      learn: 2,
      body: [
        'With the memo, each `n` is computed **once**, and each computation makes two calls. That is `2n − 1` calls in total: **linear** in `n`, instead of roughly doubling with every step.',
        'The price is memory: one dict entry per `n`. Here that trade is overwhelmingly worth it.',
      ],
      blocks: [
        { type: 'table', head: ['n', 'naive calls', 'memoized calls'], rows: [['5', '15', '9'], ['20', '21,891', '39'], ['30', '2,692,537', '59']] },
      ],
      scene: {
        items: [
          { id: 'naive', type: 'box', at: [0, 0], w: 1.4, d: 1.4, h: 3.2, color: 'rose', title: 'naive: 2,692,537 calls' },
          { id: 'memo', type: 'box', at: [3.2, -0.2], w: 1.4, d: 1.4, h: 0.2, color: 'mint', title: 'memo: 59 calls' },
          { id: 'n', type: 'chip', at: [1.6, 2.6, 0], text: 'fib(30)', color: 'lilac', size: 'md', upright: true, w: 1.5, d: 0.8 },
        ],
        focus: ['naive', 'memo', 'n'],
        timeline: {
          tracks: [
            // n goes 5 → 30 in 25 legs of LEG ms; during each leg the chip shows the n being reached and
            // both totals count up to that n's exact call count.
            { target: 'n', do: 'steps', prop: 'text', values: range(26).map((k) => `fib(${5 + k})`), at: 300 - LEG, dur: 26 * LEG },
            ...range(25).map((k) => ({ target: 'naive', do: 'count', prop: 'title', from: naiveCalls(5 + k), to: naiveCalls(6 + k), format: 'naive: {n:,} calls', at: 300 + k * LEG, dur: LEG, ease: 'linear' })),
            { target: 'memo', do: 'count', prop: 'title', from: 9, to: 59, format: 'memo: {n} calls', at: 300, dur: 25 * LEG, ease: 'linear' },
            ...GROW.slice(1).flatMap((g, k) => [
              { target: 'naive', do: 'tween', prop: 'h', from: GROW[k][3], to: g[3], at: 300 + k * 5 * LEG, dur: 5 * LEG, ease: 'linear' },
              { target: 'memo', do: 'tween', prop: 'h', from: GROW[k][4], to: g[4], at: 300 + k * 5 * LEG, dur: 5 * LEG, ease: 'linear' },
            ]),
            { target: 'memo', do: 'pulse', at: 4000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 */
    {
      short: '@cache',
      kind: 'how',
      title: 'functools.cache does it for you',
      learn: 3,
      body: [
        'The standard library writes the memo for you. Put the **decorator** `@cache` above the function: it wraps the function with a dict keyed by the arguments.',
        'The plain recursive code stays unchanged, and `fib(100)` answers instantly.',
      ],
      blocks: [
        { type: 'code', title: 'fib_cache.py', code: CACHE_CODE.join('\n'), highlight: [1, 3] },
        { type: 'output', text: '354224848179261915075' },
      ],
      scene: {
        items: [
          { id: 'wrap', type: 'zone', at: [5.2, 1.6], w: 5.2, d: 3.6, color: 'sky', label: '@cache' },
          { id: 'memo', type: 'table', at: [3.9, 0.2], title: 'cache', color: 'sky', rows: [['(28,)', '317811'], ['(29,)', '514229']], minRows: 2, w: 2.6 },
          { id: 'fn', type: 'box', at: [6.6, 2.2], w: 1.8, d: 1.4, h: 0.9, color: 'lilac', label: 'fib', mono: true, title: 'original' },
          { id: 'q', type: 'chip', at: [2.6, 4.6, 0], text: 'fib(29)', color: 'lilac', size: 'md', upright: true, w: 1.5, d: 0.8 },
        ],
        links: [{ id: 'l-q', from: 'q', to: 'memo', kind: 'flow', arrow: true }],
        focus: ['wrap', 'memo', 'fn', 'q'],
        timeline: {
          tracks: [
            { target: 'q', do: 'steps', prop: 'text', values: ['fib(30)', 'fib(29)'], at: 300, dur: 4400 },
            { target: 'fn', do: 'pulse', at: 900 },
            { target: 'memo', do: 'steps', prop: 'rows', values: [[['(28,)', '317811'], ['(29,)', '514229']], [['(28,)', '317811'], ['(29,)', '514229'], ['(30,)', '832040']], [['(28,)', '317811'], ['(29,)', '514229'], ['(30,)', '832040']]], at: 300, dur: 4400 },
            { target: 'memo', do: 'steps', prop: 'highlight', values: [-1, 2, 1], at: 300, dur: 4400 },
          ],
          duration: 6000,
        },
      },
    },

    /* 6 */
    {
      short: 'Limits',
      kind: 'problem',
      title: 'Only for pure functions',
      body: [
        'A cache assumes the **same arguments always give the same result**. Never cache a function that reads input, the clock, random numbers or changing global data: it would return stale answers.',
        'The arguments also become dict keys, so they must be **hashable**. Passing a list raises `TypeError`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> from functools import cache', '>>> @cache', '... def total(xs):', '...     return sum(xs)', '...', '>>> total([1, 2])', "TypeError: unhashable type: 'list'"] },
        { type: 'callout', tone: 'tip', text: 'Pass a tuple instead: `total((1, 2))` works and is cached.' },
      ],
      scene: {
        items: [
          { id: 'wrap', type: 'zone', at: [5.2, 1.6], w: 5.2, d: 3.6, color: 'sky', label: '@cache' },
          { id: 'memo', type: 'table', at: [3.9, 0.2], title: 'cache', color: 'sky', rows: [['((1, 2),)', '3']], minRows: 2, w: 2.6 },
          { id: 'fn', type: 'box', at: [6.6, 2.2], w: 1.8, d: 1.4, h: 0.9, color: 'lilac', label: 'total', mono: true, title: 'original' },
          { id: 'q', type: 'chip', at: [2.6, 4.6, 0], text: 'total([1, 2])', color: 'rose', size: 'md', upright: true, w: 1.5, d: 0.8 },
          { id: 'err', type: 'bubble', at: [2.6, 4.6, 0.3], to: 'q', text: 'unhashable: list', tone: 'dark', offset: [-70, 50], size: 13 },
        ],
        links: [{ id: 'l-q', from: 'q', to: 'memo', kind: 'flow', arrow: true }],
        focus: ['q', 'memo'],
        timeline: {
          tracks: [
            { target: 'q', do: 'steps', prop: 'text', values: ['total((1, 2))', 'total([1, 2])'], at: 300, dur: 4400 },
            { target: 'q', do: 'steps', prop: 'color', values: ['mint', 'rose'], at: 300, dur: 4400 },
            { target: 'memo', do: 'steps', prop: 'highlight', values: [0, -1], at: 300, dur: 4400 },
            { target: 'err', do: 'show', at: 2600 },
            { target: 'q', do: 'blink', times: 2, at: 2600, dur: 600 },
          ],
          duration: 5600,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Compute once, look up after',
      body: [
        'Memoization trades a little memory for a lot of time: every answer is computed **once** and looked up afterwards. For recursion with overlapping subproblems, like Fibonacci, it turns exponential work into linear work.',
      ],
      blocks: [
        { type: 'checklist', items: ['Check the memo first; store after computing', 'A hit cuts off a whole subtree of calls', '`fib(30)`: 2,692,537 calls → 59', '`@functools.cache` adds a memo in one line', 'Only for pure functions with hashable arguments'] },
      ],
      scene: {
        items: [memoTreeItem(MEMO5), memoTable(memoRowsAt(MEMO_EVENTS.length - 1))],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'root', values: [FIB5, MEMO5], at: 300, dur: 3600 },
            { target: 'memo', do: 'pulse', at: 2300 },
          ],
          duration: 5200,
        },
      },
    },
  ],
};

export default {
  id: 'comprehensions-recursion',
  number: 11,
  title: 'Comprehensions & Recursion',
  icon: 'repeat',
  summary: 'List and dict comprehensions, and functions that call themselves.',
  source: 'MOOC.fi part 11',
  lessons: [listComprehensions, moreComprehensions, recursion, recursionReturnValues, binarySearch, recursiveTrees, memoization],
};
