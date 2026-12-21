// Chapter 02 — Conditionals & Loops
// Adapted from MOOC.fi programming-26, part 2 (CC BY-NC-SA 4.0). Rewritten; see docs/AUTHORING.md.

/* ═════════════════════════ shared helpers ═════════════════════════ */

const TRUE_C = 'mint';
const FALSE_C = 'rose';

/** Tree node shorthand. */
const N = (id, label, color, children) => (children ? { id, label, color, children } : { id, label, color });
const B = (v) => (v ? 'True' : 'False');

/** Turn a list of [time, value] events into `steps` tracks (one per event; latest started wins). */
function events(target, prop, list) {
  return list.map(([at, v]) => ({ target, do: 'steps', prop, values: [v], at, dur: 10 }));
}

/** Color changes over time. (`steps` does not resolve palette names, so colors use short tweens.)
 *  values are spread evenly over dur, like a `steps` track. */
function paint(target, values, at, dur, fade = 220) {
  const n = values.length;
  const out = [];
  for (let i = 1; i < n; i++) {
    if (values[i] === values[i - 1]) continue;
    out.push({ target, do: 'tween', prop: 'color', from: values[i - 1], to: values[i], at: at + (i * dur) / n, dur: fade });
  }
  return out;
}

/* ───────── flowchart geometry ─────────
 * Flowcharts are laid out in SCREEN cells (X → right, Y ↓ down, 1 cell = 40 px before the camera
 * scales) and converted to iso floor coordinates, so diamonds, blocks and arrows line up on screen. */
const C30 = 0.8660254;
const SC = (X, Y, z = 0) => {
  const u = X / C30;
  const v = 2 * Y;
  return [(u + v) / 2, (v - u) / 2, z];
};
const DZ = 0.4; // float height of a diamond's centre = row height of a one-row block
const PILL = 1.4; // room for the True / False pill beside a diamond corner
const diaFs = (text) => (text.length > 22 ? 12 : 13.5);
const diaA = (text) => Math.max(1.3, (text.length * diaFs(text) * 0.6) / 80 + 0.9); // half width (cells)
const diaB = (text) => Math.max(0.65, diaA(text) * 0.48); // half height (cells)
const blockW = (text, title = '') => Math.max(2.4, ...[text].flat().map((x) => (x.length * 7.5 + 30) / 40), (title.length * 9 + 30) / 40);
const gate = (id, X, Y, text, extra = {}) => ({ id, type: 'diamond', at: SC(X, Y), h: DZ, text, fontSize: diaFs(text), yes: 'True', no: 'False', ...extra });
const block = (id, X, Y, text, title, color = 'peach', extra = {}) => ({ id, type: 'grid', at: SC(X, Y), title, color, rows: [text].flat().map((x) => [x]), ...extra });
const editorW = (lines) => (Math.max(...lines.map((l) => l.length)) * 7.5 + 52) / 40;
const flow = (id, from, to, extra = {}) => ({ id, from, to, arrow: true, ...extra });
// an expression tree's caption, in code case, under the tree (tree titles are drawn in capitals)
const caption = (at, text, z = null) => ({ id: 'expr-cap', type: 'label', at: z === null ? [at[0] + 0.9, at[1] + 0.9, 0] : [at[0], at[1], z], text, mono: true, size: 14, anchor: 'middle', face: 'screen' });
const fadeOut = (ids, at) => ids.map((id) => ({ target: id, do: 'tween', prop: 'opacity', from: 1, to: 0.3, at, dur: 500 }));

/**
 * A flowchart of one if / elif / else statement: diamonds stacked down the left, each branch's block
 * to the right of its diamond, every block joining the "after" block below.
 * A value token visits the diamonds in order and takes exactly one branch.
 *
 * gates: [{ kw, cond, out, res, line, outLine, condSteps }]
 *   res: true / false for gates that get checked (ignored for `else`)
 * taken: index of the branch that runs, or -1 if none (falls through)
 */
function decision({
  gates, taken, value, valueTitle, code, codeTitle = 'program.py', afterLine, afterText = '# rest of the program', firstLine = 1,
  extra = [], focus, pace = 1,
}) {
  const n = gates.length;
  const A = gates.map((g) => (g.kw === 'else' ? 0.6 : diaA(g.cond)));
  const B = gates.map((g) => (g.kw === 'else' ? 0.6 : diaB(g.cond)));
  const Y = [0];
  for (let i = 1; i < n; i++) Y.push(Y[i - 1] + B[i - 1] + B[i] + 1.5);
  const XL = A.map((a) => -(a + PILL)); // left pill end (False exit)
  const titles = gates.map((g) => `${g.kw} block`);
  const BW = gates.map((g, i) => blockW(g.out, titles[i]));
  const maxBW = Math.max(...BW);
  const OX = Math.max(...A) + PILL + 1.0 + maxBW / 2;
  const RX = OX + maxBW / 2 + 0.8;
  const YA = Y[n - 1] + B[n - 1] + 1.8; // the "after" row
  const AW = blockW(afterText, 'after the if');

  const items = [];
  const links = [];
  gates.forEach((g, i) => {
    if (g.kw === 'else') items.push({ id: `g${i}`, type: 'label', at: SC(0, Y[i], DZ + 0.42), text: 'else', mono: true, size: 14, anchor: 'middle', face: 'screen' });
    else items.push(gate(`g${i}`, 0, Y[i], g.cond));
    items.push(block(`b${i}`, OX, Y[i], g.out, titles[i], g.kw === 'else' ? 'peach' : 'butter'));
    links.push(flow(`lb${i}`, { id: `b${i}`, row: 0 }, { id: 'after', row: 0 }, { via: [SC(RX, Y[i], DZ), SC(RX, YA, DZ)], arrow: false }));
    if (g.kw === 'else') return;
    links.push(flow(`ly${i}`, SC(A[i] + PILL, Y[i], DZ), { id: `b${i}`, row: 0, side: 'left' }, {}));
    if (i < n - 1 && gates[i + 1].kw === 'else') {
      links.push(flow(`ln${i}`, SC(XL[i], Y[i], DZ), { id: `b${i + 1}`, row: 0, side: 'left' }, { via: [SC(XL[i], Y[i + 1], DZ)] }));
    } else if (i < n - 1) {
      const ym = Y[i + 1] - B[i + 1] - 0.55;
      links.push(flow(`ln${i}`, SC(XL[i], Y[i], DZ), { id: `g${i + 1}`, side: 'top' }, { via: [SC(XL[i], ym, DZ), SC(0, ym, DZ)] }));
    } else {
      links.push(flow(`ln${i}`, SC(XL[i], Y[i], DZ), { id: 'after', row: 0, side: 'left' }, { via: [SC(XL[i], YA, DZ)], label: 'nothing matched' }));
    }
  });
  items.push(block('after', OX, YA, afterText, 'after the if', 'sand'));
  const top = (i) => SC(0, Y[i] - B[i] - 0.5, DZ);
  items.push({ id: 'tok', type: 'chip', at: SC(0, -B[0] - 1.6, DZ), text: value, color: 'sky', size: 'lg', title: valueTitle });
  if (code) {
    const ew = editorW(code);
    const H = 0.5 + code.length * 0.5 + 0.34;
    items.push({ id: 'editor', type: 'code', at: SC(RX + 1.2 + ew / 2, -B[0] - 1.4 + H), title: codeTitle, lines: code, highlight: 0 });
  }
  items.push(...extra);

  const tracks = [{ target: 'tok', do: 'show', at: 100 }];
  const hl = [[0, firstLine]];
  let t = 400 * pace;
  let pos = SC(0, -B[0] - 1.6, DZ);
  const lastChecked = taken >= 0 ? taken : n - 1;
  for (let i = 0; i <= lastChecked; i++) {
    const g = gates[i];
    if (g.kw === 'else') break;
    const path = i === 0 ? [pos, top(0)] : [pos, SC(XL[i - 1], Y[i - 1], DZ), SC(XL[i - 1], Y[i] - B[i] - 0.55, DZ), top(i)];
    tracks.push({ target: 'tok', do: 'move', path, at: t, dur: (i === 0 ? 650 : 1100) * pace });
    pos = top(i);
    t += (i === 0 ? 650 : 1100) * pace;
    hl.push([t, g.line]);
    tracks.push({ target: `g${i}`, do: 'pulse', at: t });
    if (g.condSteps) {
      tracks.push({ target: `g${i}`, do: 'steps', prop: 'text', values: g.condSteps, at: t, dur: 1200 * pace });
      t += 1200 * pace;
    } else t += 500 * pace;
    tracks.push({ target: `g${i}`, do: 'set', prop: 'state', value: !!g.res, at: t });
    t += 600 * pace;
    if (i === taken) break;
  }
  const bl = (i) => SC(OX - BW[i] / 2 - 0.55, Y[i], DZ);
  if (taken >= 0) {
    for (let j = 0; j < n; j++) if (j !== taken) tracks.push(...fadeOut([`b${j}`], t));
    for (let j = taken + 1; j < n; j++) tracks.push(...fadeOut([`g${j}`], t));
    const path = gates[taken].kw === 'else'
      ? [pos, SC(XL[taken - 1], Y[taken - 1], DZ), SC(XL[taken - 1], Y[taken], DZ), bl(taken)]
      : [pos, SC(A[taken] + PILL, Y[taken], DZ), bl(taken)];
    tracks.push({ target: 'tok', do: 'move', path, at: t, dur: 900 * pace });
    t += 900 * pace;
    tracks.push({ target: `b${taken}`, do: 'set', prop: 'highlight', value: 0, at: t });
    tracks.push({ target: `b${taken}`, do: 'pulse', at: t });
    hl.push([t, gates[taken].outLine]);
    t += 900 * pace;
    const y = Y[taken];
    tracks.push({ target: 'tok', do: 'move', path: [bl(taken), SC(OX, y, DZ + 1.6), SC(RX, y, DZ), SC(RX, YA, DZ), SC(OX + AW / 2 + 1.8, YA, DZ)], at: t, dur: 1300 * pace });
    t += 1300 * pace;
  } else {
    tracks.push(...fadeOut(gates.map((_, j) => `b${j}`), t));
    tracks.push({ target: 'tok', do: 'move', path: [pos, SC(XL[n - 1], Y[n - 1], DZ), SC(XL[n - 1], YA, DZ), SC(OX - AW / 2 - 1.8, YA, DZ)], at: t, dur: 1400 * pace });
    t += 1400 * pace;
  }
  hl.push([t, afterLine]);
  tracks.push({ target: 'after', do: 'set', prop: 'highlight', value: 0, at: t });
  tracks.push({ target: 'after', do: 'pulse', at: t });
  if (code) tracks.push(...events('editor', 'highlight', hl));
  t += 400;

  const checked = gates.map((_, i) => `g${i}`).slice(0, lastChecked + 1);
  return {
    items,
    links,
    focus: focus || ['tok', ...checked, ...(taken >= 0 ? [`b${taken}`] : []), 'after', ...(code ? ['editor'] : [])],
    timeline: { duration: t + 1600, tracks },
  };
}

/* ═════════════════════════ 1. Programming terminology ═════════════════════════ */

const ANNA = ['name = "Anna"', 'if name == "Anna":', '    print("Hi!")', '    number = 2', 'print("done")'];
const annaEditor = (extra = {}) => ({ id: 'editor', type: 'code', at: [3.4, -3.2], title: 'hello.py', lines: ANNA, highlight: 0, ...extra });

// statement blocks shown as solid pieces
const stmtItems = (zoneOpacity = 0) => [
  { id: 's1', type: 'box', at: [-1.2, 2.4], w: 1.8, d: 1.3, h: 0.6, color: 'peach', label: 'assign', labelSize: 13 },
  { id: 's2', type: 'slab', at: [3.2, 2.4], w: 4.6, d: 2.6, h: 0.3, color: 'lilac', label: 'if statement', labelSize: 13 },
  { id: 's2a', type: 'box', at: [2.3, 2.7, 0.3], w: 1.7, d: 1.1, h: 0.5, color: 'peach', label: 'print', labelSize: 13 },
  { id: 's2b', type: 'box', at: [4.3, 2.7, 0.3], w: 1.7, d: 1.1, h: 0.5, color: 'peach', label: 'assign', labelSize: 13 },
  { id: 's3', type: 'box', at: [7.8, 2.4], w: 1.8, d: 1.3, h: 0.6, color: 'peach', label: 'print', labelSize: 13 },
  { id: 'blk', type: 'zone', at: [3.3, 2.7], w: 4.4, d: 1.7, color: 'accent', label: 'block', opacity: zoneOpacity },
];

const EXPR_T0 = N('plus', '+', 'gray', [
  N('mul', '*', 'gray', [N('three', '3', 'mint'), N('x1', 'x', 'sky')]),
  N('pow', '**', 'gray', [N('x2', 'x', 'sky'), N('two', '2', 'mint')]),
]);
const EXPR_T1 = N('plus', '+', 'gray', [
  N('mul', '*', 'gray', [N('three', '3', 'mint'), N('x1', '2', 'mint')]),
  N('pow', '**', 'gray', [N('x2', '2', 'mint'), N('two', '2', 'mint')]),
]);
const EXPR_T2 = N('plus', '+', 'gray', [N('mul', '6', 'mint'), N('pow', '**', 'gray', [N('x2', '2', 'mint'), N('two', '2', 'mint')])]);
const EXPR_T3 = N('plus', '+', 'gray', [N('mul', '6', 'mint'), N('pow', '4', 'mint')]);
const EXPR_T4 = N('plus', '10', 'accent');

const TYPES = [
  ['2 + 4 + 3', '9', 'int', 'mint'],
  ['"abc" + "de"', "'abcde'", 'str', 'butter'],
  ['11 / 2', '5.5', 'float', 'mint'],
  ['2 * 5 > 9', 'True', 'bool', 'mint'],
];

const terminology = {
  id: 'terminology',
  title: 'Programming terminology',
  summary: 'The handful of words programmers use every day — statement, block, expression, function, type, syntax and bug — each pinned to a picture of what Python actually does.',
  minutes: 8,
  learn: [
    'Statements do things; blocks group them',
    'Expressions are evaluated bottom-up to a value',
    'Every value has a type; functions return values',
    'Syntax errors versus bugs',
  ],
  steps: [
    {
      short: 'Statement',
      kind: 'concept',
      title: 'A statement does something',
      learn: 0,
      body: [
        'A **statement** is one unit of work in a program: assign a value, print a line, make a decision.',
        'Some statements contain other statements. The `if` statement below holds two statements of its own — a `print` and an assignment.',
      ],
      blocks: [{ type: 'code', title: 'hello.py', code: ANNA.join('\n') }],
      scene: {
        items: [annaEditor(), ...stmtItems()],
        links: [],
        focus: ['s1', 's2', 's2a', 's2b', 's3', 'editor'],
        timeline: {
          tracks: [
            ...events('editor', 'highlight', [[0, 0], [500, 1], [1700, [2, 3, 4]], [3400, 5], [4700, 0]]),
            { target: 's1', do: 'pulse', at: 500 },
            { target: 's2', do: 'pulse', at: 1700 },
            { target: 's2a', do: 'pulse', at: 2200 },
            { target: 's2b', do: 'pulse', at: 2600 },
            { target: 's3', do: 'pulse', at: 3400 },
          ],
          duration: 5600,
        },
      },
    },
    {
      short: 'Block',
      kind: 'concept',
      title: 'Indentation makes a block',
      learn: 0,
      body: [
        'A **block** is a group of consecutive statements at the same level. The statements inside the `if` form its block: they run only when the condition is true.',
        'Python marks a block by **indentation** — every line in it starts with the same number of spaces (4 is the convention). The main program starts at the left edge.',
      ],
      blocks: [
        { type: 'code', title: 'hello.py', code: ANNA.join('\n'), highlight: [3, 4] },
        { type: 'callout', tone: 'warn', text: 'Mixing indentation (3 spaces here, 4 there) gives an `IndentationError` before anything runs.' },
      ],
      scene: {
        items: [
          annaEditor({ highlight: [3, 4] }),
          ...stmtItems(1),
          { id: 'main', type: 'zone', at: [3.3, 2.4], w: 11.6, d: 3.4, color: 'gray', label: 'main block', dashed: true },
          { id: 'b-indent', type: 'bubble', at: [3.3, 3.55, 0.3], text: 'indented 4 spaces', offset: [-40, 70], size: 13 },
        ],
        focus: ['blk', 's2a', 's2b', 'editor'],
        timeline: {
          tracks: [
            { target: 'blk', do: 'blink', at: 300, dur: 1200 },
            ...events('editor', 'highlight', [[0, [3, 4]], [2200, [1, 2, 5]], [3800, [3, 4]]]),
            { target: 'main', do: 'pulse', at: 2200 },
          ],
          duration: 5400,
        },
      },
    },
    {
      short: 'Expression',
      kind: 'how',
      title: 'An expression is evaluated to a value',
      learn: 1,
      body: [
        'An **expression** is any piece of code that produces a value: `3 * x + x ** 2` is one.',
        'Python reads it as a **tree** and evaluates it **bottom-up**: first the names are looked up, then each operator combines the values below it, until one value is left at the top.',
      ],
      blocks: [
        { type: 'code', code: 'x = 2\ny = 3 * x + x ** 2\nprint(y)', highlight: 2 },
        { type: 'output', text: '10' },
      ],
      scene: {
        items: [
          { id: 'expr', type: 'tree', at: [3.2, 0.4], root: EXPR_T0, gapX: 1.7, gapZ: 1.4, fontSize: 15 },
          caption([3.2, 0.4], '3 * x + x ** 2'),
          { id: 'xv', type: 'box', at: [-1.2, 3.4], w: 1.1, d: 1.1, h: 0.8, color: 'mint', label: '2', sub: 'int' },
          { id: 'n-x', type: 'tag', at: [-1.2, 5.0], name: 'x', to: 'xv' },
          { id: 'yv', type: 'box', at: [6.6, 3.4], w: 1.1, d: 1.1, h: 0.8, color: 'mint', label: '10', sub: 'int' },
          { id: 'n-y', type: 'tag', at: [6.6, 5.0], name: 'y', to: 'yv' },
        ],
        focus: ['expr', 'expr-cap'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'root', values: [EXPR_T0, EXPR_T1, EXPR_T2, EXPR_T3, EXPR_T4], at: 600, dur: 5000 },
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], ['x1', 'x2'], ['mul'], ['pow'], ['plus']], at: 600, dur: 5000 },
            { target: 'xv', do: 'pulse', at: 1600 },
            { target: 'yv', do: 'show', at: 5800 },
            { target: 'n-y', do: 'show', at: 6000 },
          ],
          duration: 7600,
        },
      },
    },
    {
      short: 'Type',
      kind: 'concept',
      title: 'Every value has a type',
      learn: 2,
      body: [
        'The value an expression produces always has a **data type**: whole numbers are `int`, decimals are `float`, text is `str`, and `True`/`False` are `bool`.',
        'The type decides what you can do with the value. Ask Python with the built-in function `type`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> type(11 / 2)', "<class 'float'>", '>>> type(2 * 5 > 9)', "<class 'bool'>"] },
      ],
      scene: {
        items: [
          ...TYPES.map(([e], i) => ({ id: `e${i}`, type: 'chip', at: [0, i * 1.7], text: e, color: 'paper', size: 'md' })),
          ...TYPES.map(([, v, ty, c], i) => ({ id: `v${i}`, type: 'box', at: [5.2, i * 1.7], w: 1.5, d: 1, h: 0.7, color: c, label: v, sub: ty, labelSize: 13 })),
          ...TYPES.map((_, i) => ({ id: `a${i}`, type: 'arrow', at: [0, 0], from: [1.7, i * 1.7], to: [4.1, i * 1.7], color: 'gray', width: 0.14, head: 0.36 })),
        ],
        focus: ['v0', 'v1', 'v2', 'v3'],
        timeline: {
          tracks: TYPES.flatMap((_, i) => [
            { target: `e${i}`, do: 'pulse', at: 300 + i * 1100 },
            { target: `a${i}`, do: 'show', at: 500 + i * 1100 },
            { target: `v${i}`, do: 'show', at: 800 + i * 1100 },
          ]),
          duration: 6400,
        },
      },
    },
    {
      short: 'Function',
      kind: 'how',
      title: 'A function call becomes its result',
      learn: 2,
      body: [
        'A **function** is a named piece of functionality. You **call** it by writing its name and parentheses; the values inside are its **arguments**.',
        'Many functions **return** a value. When the call finishes, Python replaces the whole call with that value — `input(...)` turns into the text the user typed.',
      ],
      blocks: [
        { type: 'code', code: 'name = input("Name: ")\nprint(type(name))' },
        { type: 'terminal', lines: ['Name: Anna', "<class 'str'>"] },
      ],
      scene: {
        items: [
          { id: 'call', type: 'chip', at: [-1.6, 2.4], text: 'input("Name: ")', color: 'lilac', size: 'md' },
          { id: 'fn', type: 'machine', at: [3.4, 2.4], w: 2.6, d: 2.6, label: 'input', chipLabel: 'function', chipColor: 'dark' },
          { id: 'arg', type: 'chip', at: [-1.6, 2.4, 0.4], text: '"Name: "', color: 'butter', size: 'sm' },
          { id: 'ret', type: 'chip', at: [3.4, 2.4, 0.9], text: "'Anna'", color: 'butter', size: 'md' },
          { id: 'n-name', type: 'tag', at: [8.6, 4.6], name: 'name', to: 'ret' },
          { id: 'term', type: 'screen', at: [4.4, -2.4], w: 4.2, rows: 3, lines: [], title: 'Terminal' },
        ],
        links: [{ id: 'l-io', from: 'fn', to: 'term', kind: 'dashed' }],
        focus: ['fn', 'arg', 'ret', 'call'],
        timeline: {
          tracks: [
            { target: 'arg', do: 'show', at: 300 },
            { target: 'arg', do: 'move', path: [[-1.6, 2.4, 0.4], [3.4, 2.4, 1.0]], at: 400, dur: 1000 },
            { target: 'arg', do: 'hide', at: 1400, dur: 250 },
            { target: 'fn', do: 'pulse', at: 1500 },
            { target: 'term', do: 'type', text: 'Name: Anna', at: 1600, dur: 1200 },
            { target: 'call', do: 'tween', prop: 'opacity', from: 1, to: 0.25, at: 3000, dur: 500 },
            { target: 'ret', do: 'show', at: 3000 },
            { target: 'ret', do: 'move', path: [[3.4, 2.4, 0.9], [6.2, 2.4, 0.6], [8.6, 2.4, 0.1]], at: 3200, dur: 1200 },
            { target: 'n-name', do: 'show', at: 4400 },
          ],
          duration: 6200,
        },
      },
    },
    {
      short: 'Syntax',
      kind: 'problem',
      title: 'Syntax: the grammar of Python',
      learn: 3,
      body: [
        'Every language has **syntax** — rules for how code must be written. One Python rule: the first line of an `if` ends with a colon, and its block is indented.',
        'Break a rule and Python refuses to start. You get a `SyntaxError`, with a caret pointing near the problem.',
      ],
      blocks: [
        { type: 'code', code: 'if name == "Anna"\n    print("Hi!")', highlight: 1 },
        { type: 'terminal', lines: ['  File "hello.py", line 1', '    if name == "Anna"', '                     ^', "SyntaxError: expected ':'"] },
      ],
      scene: {
        items: [
          { id: 'editor', type: 'code', at: [1.4, -2.6], title: 'hello.py', lines: ['if name == "Anna"', '    print("Hi!")'], highlight: 1 },
          {
            id: 'toks', type: 'cells', at: [2.2, 2.4], indices: false, label: 'tokens of line 1', fontSize: 13,
            values: [{ v: 'if', color: 'lilac' }, { v: 'name', color: 'sky' }, { v: '==', color: 'gray' }, { v: '"Anna"', color: 'butter' }, { v: ' ? ', color: 'rose' }],
          },
          { id: 'term', type: 'screen', at: [9.6, -1.4], w: 6.4, rows: 5, lines: ['$ python3 hello.py'], title: 'Terminal' },
          { id: 'b-colon', type: 'bubble', at: [4.3, 2.4, 0.4], text: 'expected ":" here', offset: [40, 70], tone: 'accent', size: 13 },
        ],
        focus: ['toks', 'term'],
        timeline: {
          tracks: [
            { target: 'toks', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 200, dur: 1600, ease: 'linear' },
            { target: 'toks', do: 'steps', prop: 'highlight', values: [[], [4]], at: 1800, dur: 400 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['$ python3 hello.py'], ['$ python3 hello.py', '  File "hello.py", line 1', '    if name == "Anna"', '                     ^', "SyntaxError: expected ':'"]], at: 2400, dur: 400 },
            { target: 'term', do: 'pulse', at: 2800 },
          ],
          duration: 5200,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Words for what you already do',
      learn: 3,
      body: [
        'A program that follows the syntax can still be wrong. A mistake that makes it misbehave is a **bug**; finding its cause is **debugging** — a skill we practise at the end of this chapter.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Term', 'In one line'],
          rows: [
            ['statement', 'one unit of work: `x = 1`, `print(x)`, an `if`'],
            ['block', 'statements at the same indentation'],
            ['expression', 'code that evaluates to a value'],
            ['type', '`int`, `float`, `str`, `bool` …'],
            ['function', 'called with arguments, may return a value'],
            ['syntax', 'the rules; broken → `SyntaxError`'],
            ['bug', 'runs, but does the wrong thing'],
          ],
        },
      ],
      scene: {
        items: [
          { id: 's1', type: 'box', at: [0, 0], w: 1.8, d: 1.3, h: 0.6, color: 'peach', label: 'statement', labelSize: 12 },
          { id: 'blk', type: 'zone', at: [3.6, 0], w: 3, d: 1.9, color: 'accent', label: 'block' },
          { id: 's2a', type: 'box', at: [3.6, 0], w: 1.6, d: 1, h: 0.45, color: 'peach' },
          { id: 'expr', type: 'tree', at: [7.6, 0], root: EXPR_T3, title: 'expression' },
          { id: 'v0', type: 'box', at: [0, 3.6], w: 1.4, d: 1, h: 0.7, color: 'mint', label: '9', sub: 'int' },
          { id: 'v1', type: 'box', at: [2.2, 3.6], w: 1.6, d: 1, h: 0.7, color: 'butter', label: "'abc'", sub: 'str', labelSize: 13 },
          { id: 'fn', type: 'machine', at: [5.6, 3.6], w: 2, d: 2, label: 'function', chipLabel: 'f()', labelSize: 14 },
          { id: 'bug', type: 'box', at: [9.6, 4.6], w: 1.4, d: 1.1, h: 0.7, color: 'rose', label: 'bug', title: 'syntax OK, result wrong' },
        ],
        timeline: {
          tracks: [
            { target: 's1', do: 'pulse', at: 200 },
            { target: 'blk', do: 'pulse', at: 700 },
            { target: 'expr', do: 'steps', prop: 'root', values: [EXPR_T3, EXPR_T4], at: 1200, dur: 1000 },
            { target: 'v0', do: 'pulse', at: 2300 },
            { target: 'v1', do: 'pulse', at: 2600 },
            { target: 'fn', do: 'pulse', at: 3100 },
            { target: 'bug', do: 'blink', at: 3700, dur: 1000 },
          ],
          duration: 6000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 2. else and elif ═════════════════════════ */

const SIGN = ['number = int(input("Number: "))', 'if number < 0:', '    print("negative")', 'else:', '    print("zero or positive")', 'print("done")'];
const PARITY = ['number = int(input("Number: "))', 'if number % 2 == 0:', '    print("even")', 'else:', '    print("odd")', 'print("done")'];
const MATCH = [
  'home = int(input("Home goals: "))',
  'away = int(input("Away goals: "))',
  'if home > away:',
  '    print("home won")',
  'elif away > home:',
  '    print("away won")',
  'else:',
  '    print("a tie")',
];
const GRADE_BAD = ['points = 85', 'if points >= 50:', '    print("pass")', 'elif points >= 80:', '    print("excellent")', 'else:', '    print("fail")'];
const GRADE_OK = ['points = 85', 'if points >= 80:', '    print("excellent")', 'elif points >= 50:', '    print("pass")', 'else:', '    print("fail")'];
const HOLIDAY = ['date = input("Date: ")', 'if date == "Dec 26":', '    print("Boxing Day")', 'elif date == "Dec 31":', '    print("New Year\'s Eve")', 'elif date == "Jan 1":', '    print("New Year\'s Day")', 'print("Bye!")'];

const elseElif = {
  id: 'else-elif',
  title: 'else and elif',
  summary: 'One conditional statement, several branches: Python checks the conditions top to bottom and runs exactly one branch — the first whose condition is true.',
  minutes: 8,
  learn: [
    'else runs when the condition is false',
    'elif adds more conditions, checked in order',
    'Exactly one branch runs (at most one without else)',
    'Why the order of conditions matters',
  ],
  steps: [
    {
      short: 'else',
      kind: 'concept',
      title: 'else: the other way through',
      learn: 0,
      body: [
        'An `if` alone either runs its block or skips it. Add an **else** branch and the statement covers *every* case: when the condition is `False`, the `else` block runs instead.',
        'So with `if`/`else`, **exactly one** of the two blocks runs. Then the program continues after the whole statement.',
      ],
      blocks: [{ type: 'code', title: 'sign.py', code: SIGN.join('\n') }],
      scene: decision({
        code: SIGN, codeTitle: 'sign.py', afterLine: 6, afterText: 'print("done")', value: '7', valueTitle: 'number',
        gates: [
          { kw: 'if', cond: 'number < 0', out: 'print("negative")', res: false, line: 2, outLine: 3 },
          { kw: 'else', cond: '(no condition)', out: 'print("zero or positive")', line: 4, outLine: 5 },
        ],
        taken: 1,
      }),
    },
    {
      short: 'Even/odd',
      kind: 'example',
      title: 'The condition is just an expression',
      body: [
        'Any expression that gives `True` or `False` can be a condition. The remainder operator `%` makes a classic one: a number is even when `number % 2` is `0`.',
        'Watch the condition evaluate at the gate: `7 % 2 == 0` becomes `1 == 0`, which is `False` — so the `else` block runs.',
      ],
      blocks: [
        { type: 'code', title: 'parity.py', code: PARITY.join('\n'), highlight: 2 },
        { type: 'terminal', lines: ['Number: 7', 'odd', 'done'] },
      ],
      scene: decision({
        code: PARITY, codeTitle: 'parity.py', afterLine: 6, afterText: 'print("done")', value: '7', valueTitle: 'number',
        gates: [
          { kw: 'if', cond: 'number % 2 == 0', condSteps: ['number % 2 == 0', '7 % 2 == 0', '1 == 0'], out: 'print("even")', res: false, line: 2, outLine: 3 },
          { kw: 'else', cond: '(no condition)', out: 'print("odd")', line: 4, outLine: 5 },
        ],
        taken: 1,
      }),
    },
    {
      short: 'elif',
      kind: 'how',
      title: 'elif: more than two ways',
      learn: 1,
      body: [
        '**elif** is short for "else if". It adds another condition that is checked **only if every branch above it was false**.',
        'A match can end three ways. Python tests the gates in order, takes the first one that is `True`, and never looks at the rest.',
      ],
      blocks: [{ type: 'code', title: 'match.py', code: MATCH.join('\n') }],
      scene: decision({
        code: MATCH, codeTitle: 'match.py', firstLine: [1, 2], afterLine: 0, value: '1 – 3', valueTitle: 'home – away',
        gates: [
          { kw: 'if', cond: 'home > away', out: 'print("home won")', res: false, line: 3, outLine: 4 },
          { kw: 'elif', cond: 'away > home', out: 'print("away won")', res: true, line: 5, outLine: 6 },
          { kw: 'else', cond: '(no condition)', out: 'print("a tie")', line: 7, outLine: 8 },
        ],
        taken: 1,
      }),
    },
    {
      short: 'One path',
      kind: 'problem',
      title: 'The first true branch wins',
      learn: [2, 3],
      body: [
        'Python stops at the **first** true condition. Later conditions are never even checked — even if they would be true too.',
        'Here 85 points should be "excellent", but `85 >= 50` is already true at the first gate. The `elif` below is unreachable for every score of 80 or more.',
      ],
      blocks: [
        { type: 'code', title: 'grade.py', code: GRADE_BAD.join('\n'), highlight: [2, 4] },
        { type: 'output', text: 'pass' },
      ],
      scene: decision({
        code: GRADE_BAD, codeTitle: 'grade.py', afterLine: 0, value: '85', valueTitle: 'points',
        gates: [
          { kw: 'if', cond: 'points >= 50', out: 'print("pass")', res: true, line: 2, outLine: 3 },
          { kw: 'elif', cond: 'points >= 80', out: 'print("excellent")', line: 4, outLine: 5 },
          { kw: 'else', cond: '(no condition)', out: 'print("fail")', line: 6, outLine: 7 },
        ],
        taken: 0,
        extra: [{ id: 'b-never', type: 'bubble', at: SC(0, 3.5, 0.4), to: { id: 'g1', side: 'bottom' }, text: 'never checked', offset: [-150, 40], tone: 'accent', size: 13 }],
      }),
    },
    {
      short: 'Order',
      kind: 'example',
      title: 'Put the strictest condition first',
      learn: 3,
      body: [
        'Fix it by **ordering** the branches from the most specific to the most general. Now 85 meets `points >= 80` first.',
        'A score of 62 fails the first gate, passes the second, and prints "pass". Below 50, both gates fail and `else` catches it.',
      ],
      blocks: [
        { type: 'code', title: 'grade.py', code: GRADE_OK.join('\n'), highlight: [2, 4] },
        { type: 'output', text: 'excellent' },
      ],
      scene: decision({
        code: GRADE_OK, codeTitle: 'grade.py', afterLine: 0, value: '85', valueTitle: 'points',
        gates: [
          { kw: 'if', cond: 'points >= 80', out: 'print("excellent")', res: true, line: 2, outLine: 3 },
          { kw: 'elif', cond: 'points >= 50', out: 'print("pass")', line: 4, outLine: 5 },
          { kw: 'else', cond: '(no condition)', out: 'print("fail")', line: 6, outLine: 7 },
        ],
        taken: 0,
      }),
    },
    {
      short: 'No else',
      kind: 'how',
      title: 'Without else, nothing may run',
      learn: 2,
      body: [
        '`else` is optional. If no condition is true and there is no `else`, **no branch runs** — the value falls through and the program simply continues.',
        'So: with `else`, exactly one branch runs; without it, **at most one**.',
      ],
      blocks: [
        { type: 'code', title: 'holiday.py', code: HOLIDAY.join('\n') },
        { type: 'terminal', lines: ['Date: Dec 25', 'Bye!'] },
      ],
      scene: decision({
        code: HOLIDAY, codeTitle: 'holiday.py', afterLine: 8, afterText: 'print("Bye!")', value: '"Dec 25"', valueTitle: 'date',
        gates: [
          { kw: 'if', cond: 'date == "Dec 26"', out: 'print("Boxing Day")', res: false, line: 2, outLine: 3 },
          { kw: 'elif', cond: 'date == "Dec 31"', out: 'print("New Year\'s Eve")', res: false, line: 4, outLine: 5 },
          { kw: 'elif', cond: 'date == "Jan 1"', out: 'print("New Year\'s Day")', res: false, line: 6, outLine: 7 },
        ],
        taken: -1,
      }),
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'One statement, one path',
      body: [
        'An `if`–`elif`–`else` chain is **one** statement. Its conditions are tested top to bottom; the first true one wins and the rest are skipped.',
      ],
      blocks: [
        { type: 'checklist', items: ['`if` starts the statement; it must come first', '`elif` is checked only when everything above was false', '`else` has no condition and must come last', 'Order branches from most specific to most general', 'With `else`: exactly one branch; without: at most one'] },
      ],
      scene: decision({
        value: '4 – 2', valueTitle: 'home – away',
        gates: [
          { kw: 'if', cond: 'home > away', out: 'print("home won")', res: true, line: 3, outLine: 4 },
          { kw: 'elif', cond: 'away > home', out: 'print("away won")', line: 5, outLine: 6 },
          { kw: 'else', cond: '(no condition)', out: 'print("a tie")', line: 7, outLine: 8 },
        ],
        taken: 0,
      }),
    },
  ],
};

/* ═════════════════════════ 3. Logical operators ═════════════════════════ */

// number line 0..12 (cells), with a marker chip that sits on a cell
const NL_X = 3.6;
const NL_Y = 4.4;
const PITCH = 0.82;
const nx = (n) => NL_X + (n - 6) * PITCH;
const numberLine = (hi, extra = {}) => ({
  id: 'nline', type: 'cells', at: [NL_X, NL_Y], cellW: 0.72, gap: 0.1, indices: false, fontSize: 12,
  values: Array.from({ length: 13 }, (_, i) => String(i)), highlight: hi, highlightColor: 'mint', ...extra,
});
const marker = (n, extra = {}) => ({ id: 'mark', type: 'chip', at: [nx(n), NL_Y, 0.35], text: String(n), color: 'accent', size: 'md', title: 'number', ...extra });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const cmp = (id, op, l, r, c = 'gray') => N(id, op, c, [l, r]);
const AND_0 = N('op', 'and', 'lilac', [cmp('L', '>=', N('l1', 'number', 'sky'), N('l2', '5', 'mint')), cmp('R', '<=', N('r1', 'number', 'sky'), N('r2', '8', 'mint'))]);
const AND_1 = N('op', 'and', 'lilac', [cmp('L', '>=', N('l1', '7', 'mint'), N('l2', '5', 'mint')), cmp('R', '<=', N('r1', '7', 'mint'), N('r2', '8', 'mint'))]);
const AND_2 = N('op', 'and', 'lilac', [N('L', 'True', TRUE_C), cmp('R', '<=', N('r1', '7', 'mint'), N('r2', '8', 'mint'))]);
const AND_3 = N('op', 'and', 'lilac', [N('L', 'True', TRUE_C), N('R', 'True', TRUE_C)]);
const AND_4 = N('op', 'True', TRUE_C);

const OR_0 = N('op', 'or', 'lilac', [cmp('L', '<', N('l1', 'number', 'sky'), N('l2', '5', 'mint')), cmp('R', '>', N('r1', 'number', 'sky'), N('r2', '8', 'mint'))]);
const OR_1 = N('op', 'or', 'lilac', [cmp('L', '<', N('l1', '10', 'mint'), N('l2', '5', 'mint')), cmp('R', '>', N('r1', '10', 'mint'), N('r2', '8', 'mint'))]);
const OR_2 = N('op', 'or', 'lilac', [N('L', 'False', FALSE_C), cmp('R', '>', N('r1', '10', 'mint'), N('r2', '8', 'mint'))]);
const OR_3 = N('op', 'or', 'lilac', [N('L', 'False', FALSE_C), N('R', 'True', TRUE_C)]);
const OR_4 = N('op', 'True', TRUE_C);

const NOT_0 = N('not', 'not', 'lilac', [N('op', 'and', 'lilac', [cmp('L', '>=', N('l1', '10', 'mint'), N('l2', '5', 'mint')), cmp('R', '<=', N('r1', '10', 'mint'), N('r2', '8', 'mint'))])]);
const NOT_1 = N('not', 'not', 'lilac', [N('op', 'and', 'lilac', [N('L', 'True', TRUE_C), N('R', 'False', FALSE_C)])]);
const NOT_2 = N('not', 'not', 'lilac', [N('op', 'False', FALSE_C)]);
const NOT_3 = N('not', 'True', TRUE_C);

const SC_0 = N('op', 'and', 'lilac', [cmp('L', '!=', N('l1', 'x', 'sky'), N('l2', '0', 'mint')), cmp('R', '>', cmp('div', '/', N('d1', '10', 'mint'), N('d2', 'x', 'sky')), N('r2', '1', 'mint'))]);
const SC_1 = N('op', 'and', 'lilac', [cmp('L', '!=', N('l1', '0', 'mint'), N('l2', '0', 'mint')), cmp('R', '>', cmp('div', '/', N('d1', '10', 'mint'), N('d2', 'x', 'sky')), N('r2', '1', 'mint'))]);
const SC_2 = N('op', 'and', 'lilac', [N('L', 'False', FALSE_C), cmp('R', '>', cmp('div', '/', N('d1', '10', 'mint'), N('d2', 'x', 'sky')), N('r2', '1', 'mint'))]);
const SC_3 = N('op', 'False', FALSE_C, [N('L', 'False', FALSE_C), cmp('R', '>', cmp('div', '/', N('d1', '10', 'dark'), N('d2', 'x', 'dark'), 'dark'), N('r2', '1', 'dark'), 'dark')]);

const CH_0 = N('op', '5 <= number <= 8', 'lilac', []);
const CH_1 = N('op', 'and', 'lilac', [cmp('L', '<=', N('l1', '5', 'mint'), N('l2', 'number', 'sky')), cmp('R', '<=', N('r1', 'number', 'sky'), N('r2', '8', 'mint'))]);
const CH_2 = N('op', 'and', 'lilac', [cmp('L', '<=', N('l1', '5', 'mint'), N('l2', '7', 'mint')), cmp('R', '<=', N('r1', '7', 'mint'), N('r2', '8', 'mint'))]);
const CH_3 = N('op', 'True', TRUE_C, []);

// truth tables (grid heads keep code case; titles are drawn in capitals)
const TF = ['False', 'True'];
const TT_ROWS = [[0, 0], [1, 0], [0, 1], [1, 1]];
const TT_AND = { id: 't-and', type: 'grid', at: SC(-5.9, 0), title: 'both must be true', head: ['a', 'b', 'a and b'], colW: [1.2, 1.2, 1.7], rows: TT_ROWS.map(([a, b]) => [TF[a], TF[b], TF[a & b]]) };
const TT_OR = { id: 't-or', type: 'grid', at: SC(-0.4, 0), title: 'one is enough', color: 'sky', head: ['a', 'b', 'a or b'], colW: [1.2, 1.2, 1.7], rows: TT_ROWS.map(([a, b]) => [TF[a], TF[b], TF[a | b]]) };
const TT_NOT = { id: 't-not', type: 'grid', at: SC(4.2, -0.92), title: 'flips it', color: 'lilac', head: ['a', 'not a'], colW: [1.2, 1.4], rows: [['True', 'False'], ['False', 'True']] };
const treeAt = [3.6, 1.2];

const logicalOperators = {
  id: 'logical-operators',
  title: 'Logical operators',
  summary: 'and, or and not combine conditions. See their truth tables light up, watch Python skip the right side when the answer is already known, and meet chained comparisons.',
  minutes: 9,
  learn: [
    'and needs both sides true; or needs one',
    'not flips a truth value',
    'Short-circuit: the right side may be skipped',
    'Chained comparisons like 5 <= x <= 8',
  ],
  steps: [
    {
      short: 'and',
      kind: 'concept',
      title: 'and: both sides must be true',
      learn: 0,
      body: [
        'The **logical operator** `and` combines two conditions. The result is `True` only when **both** sides are true.',
        '`number >= 5 and number <= 8` asks: is the number between 5 and 8? Python evaluates each comparison, then combines the two results.',
      ],
      blocks: [{ type: 'code', code: 'number = 7\nif number >= 5 and number <= 8:\n    print("between 5 and 8")' }],
      scene: {
        items: [
          { id: 'expr', type: 'tree', at: treeAt, root: AND_0 },
          caption(treeAt, 'number >= 5 and number <= 8', 3.4),
          numberLine(range(5, 8)),
          marker(7, {}),
        ],
        focus: ['expr', 'expr-cap', 'mark'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'root', values: [AND_0, AND_1, AND_2, AND_3, AND_4], at: 400, dur: 5000 },
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], ['l1', 'r1'], ['L'], ['R'], ['op']], at: 400, dur: 5000 },
            { target: 'mark', do: 'show', at: 1400 },
            { target: 'mark', do: 'move', path: [[nx(7), NL_Y, 1.6], [nx(7), NL_Y, 0.35]], at: 1400, dur: 700, ease: 'out' },
            { target: 'nline', do: 'pulse', at: 5400 },
          ],
          duration: 7000,
        },
      },
    },
    {
      short: 'or',
      kind: 'concept',
      title: 'or: one true side is enough',
      learn: 0,
      body: [
        '`or` gives `True` when **at least one** side is true. It is `False` only when both sides are false.',
        '`number < 5 or number > 8` is true for numbers *outside* the range 5–8. With 10, the left side is false but the right is true — enough.',
      ],
      blocks: [{ type: 'code', code: 'number = 10\nif number < 5 or number > 8:\n    print("outside 5 to 8")' }],
      scene: {
        items: [
          { id: 'expr', type: 'tree', at: treeAt, root: OR_0 },
          caption(treeAt, 'number < 5 or number > 8', 3.4),
          numberLine([...range(0, 4), ...range(9, 12)]),
          marker(10, {}),
        ],
        focus: ['expr', 'expr-cap', 'mark'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'root', values: [OR_0, OR_1, OR_2, OR_3, OR_4], at: 400, dur: 5000 },
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], ['l1', 'r1'], ['L'], ['R'], ['op']], at: 400, dur: 5000 },
            { target: 'mark', do: 'show', at: 1400 },
            { target: 'mark', do: 'move', path: [[nx(10), NL_Y, 1.6], [nx(10), NL_Y, 0.35]], at: 1400, dur: 700, ease: 'out' },
          ],
          duration: 7000,
        },
      },
    },
    {
      short: 'Tables',
      kind: 'how',
      title: 'Truth tables: every case at once',
      learn: [0, 1],
      body: [
        'A **truth table** lists every combination of inputs. Two booleans give four rows.',
        '`and` is true in one row only; `or` is false in one row only. `not` simply flips its single input.',
      ],
      blocks: [
        { type: 'table', head: ['a', 'b', 'a and b', 'a or b'], rows: [['False', 'False', 'False', 'False'], ['True', 'False', 'False', 'True'], ['False', 'True', 'False', 'True'], ['True', 'True', '**True**', 'True']] },
      ],
      scene: {
        items: [
          { ...TT_AND },
          { ...TT_OR },
          { ...TT_NOT },
          { id: 'ca', type: 'chip', at: SC(-1.6, 2.6), text: 'a', color: 'mint', size: 'lg', title: 'a' },
          { id: 'cb', type: 'chip', at: SC(0.8, 2.6), text: 'b', color: 'mint', size: 'lg', title: 'b' },
        ],
        focus: ['t-and', 't-or', 't-not'],
        timeline: {
          tracks: [
            { target: 't-and', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3], at: 300, dur: 4800 },
            { target: 't-or', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3], at: 300, dur: 4800 },
            { target: 'ca', do: 'steps', prop: 'text', values: ['False', 'True', 'False', 'True'], at: 300, dur: 4800 },
            { target: 'cb', do: 'steps', prop: 'text', values: ['False', 'False', 'True', 'True'], at: 300, dur: 4800 },
            ...paint('ca', [FALSE_C, TRUE_C, FALSE_C, TRUE_C], 300, 4800),
            ...paint('cb', [FALSE_C, FALSE_C, TRUE_C, TRUE_C], 300, 4800),
            { target: 't-not', do: 'steps', prop: 'highlight', values: [0, 1], at: 300, dur: 4800 },
          ],
          duration: 6400,
        },
      },
    },
    {
      short: 'not',
      kind: 'example',
      title: 'not turns a condition around',
      learn: 1,
      body: [
        '**not** reverses a truth value. Wrapping a condition in `not ( … )` selects exactly the cases the condition rejects.',
        'So `not (number >= 5 and number <= 8)` means "outside 5–8" — the same as the `or` version, written from the other side.',
      ],
      blocks: [{ type: 'code', code: 'number = 10\nif not (number >= 5 and number <= 8):\n    print("outside 5 to 8")' }],
      scene: {
        items: [
          { id: 'expr', type: 'tree', at: treeAt, root: NOT_0 },
          caption(treeAt, 'not (number >= 5 and number <= 8)', 4.6),
          numberLine(range(5, 8)),
          marker(10),
        ],
        focus: ['expr', 'expr-cap', 'nline'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'root', values: [NOT_0, NOT_1, NOT_2, NOT_3], at: 400, dur: 4400 },
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], ['op'], ['not'], ['not']], at: 400, dur: 4400 },
            { target: 'nline', do: 'steps', prop: 'highlight', values: [range(5, 8), range(5, 8), [...range(0, 4), ...range(9, 12)]], at: 400, dur: 4400 },
            { target: 'mark', do: 'pulse', at: 4800 },
          ],
          duration: 6400,
        },
      },
    },
    {
      short: 'Short-circuit',
      kind: 'how',
      title: 'Short-circuit: the right side is skipped',
      learn: 2,
      body: [
        'Python evaluates `and`/`or` **left to right** and stops as soon as the answer is known. This is called **short-circuit evaluation**.',
        'If the left side of `and` is `False`, the result must be `False` — the right side never runs. Here that saves us from dividing by zero.',
      ],
      blocks: [
        { type: 'code', code: 'x = 0\nif x != 0 and 10 / x > 1:\n    print("big")' },
        { type: 'callout', tone: 'tip', text: 'Likewise, if the left side of `or` is `True`, the right side is skipped.' },
      ],
      scene: {
        items: [
          { id: 'expr', type: 'tree', at: treeAt, root: SC_0 },
          caption(treeAt, 'x != 0 and 10 / x > 1', 4.7),
          { id: 'b-skip', type: 'bubble', at: [5.2, 0.2, 2.2], text: 'skipped: 10 / 0\nnever happens', offset: [90, -40], tone: 'accent', size: 13 },
        ],
        focus: ['expr', 'expr-cap'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'root', values: [SC_0, SC_1, SC_2, SC_3], at: 400, dur: 4400 },
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], ['l1'], ['L'], ['op']], at: 400, dur: 4400 },
            { target: 'b-skip', do: 'show', at: 3800 },
          ],
          duration: 6600,
        },
      },
    },
    {
      short: 'Chained',
      kind: 'depth',
      title: 'Chained comparisons',
      learn: 3,
      body: [
        'Python lets you write a range check the way mathematicians do: `5 <= number <= 8`. This is a **chained comparison**.',
        'It means exactly `5 <= number and number <= 8` (except that `number` is evaluated only once). Both forms are common; pick the one you find clearer.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> number = 7', '>>> 5 <= number <= 8', 'True', '>>> 5 <= number and number <= 8', 'True'] }],
      scene: {
        items: [
          { id: 'expr', type: 'tree', at: treeAt, root: CH_0 },
          caption(treeAt, '5 <= number <= 8', 3.4),
          numberLine(range(5, 8)),
          marker(7),
        ],
        focus: ['expr', 'expr-cap', 'mark'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'root', values: [CH_0, CH_1, CH_2, CH_3], at: 400, dur: 4800 },
            { target: 'expr', do: 'steps', prop: 'highlight', values: [['op'], ['op'], ['L', 'R'], ['op']], at: 400, dur: 4800 },
            { target: 'mark', do: 'pulse', at: 5200 },
          ],
          duration: 6800,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Combining conditions',
      body: [
        'Logical operators (also called **Boolean operators**) build bigger conditions from smaller ones. Parentheses make the grouping explicit.',
      ],
      blocks: [
        { type: 'table', head: ['Operator', 'True when…'], rows: [['`a and b`', 'both are true'], ['`a or b`', 'at least one is true'], ['`not a`', '`a` is false']] },
        { type: 'checklist', items: ['Evaluated left to right, stopping early', '`and` before `or` when mixed — add parentheses anyway', '`5 <= x <= 8` is `5 <= x and x <= 8`'] },
      ],
      scene: {
        items: [
          { ...TT_AND, highlight: 3 },
          { ...TT_OR, highlight: [1, 2, 3] },
          { ...TT_NOT },
          numberLine(range(5, 8), { at: SC(0, 4.6) }),
        ],
        timeline: {
          tracks: [
            { target: 't-and', do: 'pulse', at: 300 },
            { target: 't-or', do: 'pulse', at: 900 },
            { target: 't-not', do: 'pulse', at: 1500 },
            { target: 'nline', do: 'steps', prop: 'highlight', values: [range(5, 8), [...range(0, 4), ...range(9, 12)], range(5, 8)], at: 2100, dur: 3000 },
          ],
          duration: 6000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 4. Nested conditionals ═════════════════════════ */

const NEST = [
  'number = int(input("Number: "))',
  'if number > 0:',
  '    if number % 2 == 0:',
  '        print("even")',
  '    else:',
  '        print("odd")',
  'else:',
  '    print("not positive")',
];
const NEST_FLAT = [
  'if number > 0 and number % 2 == 0:',
  '    print("even")',
  'elif number > 0 and number % 2 != 0:',
  '    print("odd")',
  'else:',
  '    print("not positive")',
];

// Two-level flowchart: outer diamond g0, inner diamond h0 inside g0's True branch.
const NA0 = diaA('number > 0');
const NB0 = diaB('number > 0');
const NA1 = diaA('number % 2 == 0');
const NB1 = diaB('number % 2 == 0');
const NX1 = NA0 + PILL + 0.8; // inner diamond
const NY1 = NB1 + 1.2; // even row
const NY2 = NY1 + NB1 + 1.2; // odd row
const NY3 = NY2 + 1.7; // not positive row
const NYA = NY3 + 1.9; // after row
const NBW = blockW('print("not positive")');
const NX2 = NX1 + NA1 + PILL + 0.9 + NBW / 2; // blocks column
const NRX = NX2 + NBW / 2 + 0.8; // join rail
const NAW = blockW('# rest of the program', 'after the outer if');
const nrow = { ho0: NY1, ho1: NY2, o1: NY3 };
const nestScene = (value) => ({
  items: [
    gate('g0', 0, 0, 'number > 0'),
    gate('h0', NX1, NY1, 'number % 2 == 0', { color: 'lilac' }),
    { id: 'inner', type: 'label', at: SC(NX1 + NA1 + 0.9, NY1 + 1.05), text: 'inner if statement', size: 12, anchor: 'middle', face: 'screen', weight: 750 },
    block('ho0', NX2, NY1, 'print("even")', 'inner if block', 'lilac'),
    block('ho1', NX2, NY2, 'print("odd")', 'inner else block', 'lilac'),
    block('o1', NX2, NY3, 'print("not positive")', 'outer else block', 'butter'),
    block('after', NX2, NYA, '# rest of the program', 'after the outer if', 'sand'),
    { id: 'tok', type: 'chip', at: SC(0, -NB0 - 1.6, DZ), text: value, color: 'sky', size: 'lg', title: 'number' },
    { id: 'editor', type: 'code', at: SC(NX2 - 0.6, NY1 - 2.1), title: 'nested.py', lines: NEST, highlight: 0 },
  ],
  links: [
    flow('l-g0y', SC(NA0 + PILL, 0, DZ), { id: 'h0', side: 'top' }, { via: [SC(NX1, 0, DZ)] }),
    flow('l-g0n', SC(-NA0 - PILL, 0, DZ), { id: 'o1', row: 0, side: 'left' }, { via: [SC(-NA0 - PILL, NY3, DZ)] }),
    flow('l-h0y', SC(NX1 + NA1 + PILL, NY1, DZ), { id: 'ho0', row: 0, side: 'left' }),
    flow('l-h0n', SC(NX1 - NA1 - PILL, NY1, DZ), { id: 'ho1', row: 0, side: 'left' }, { via: [SC(NX1 - NA1 - PILL, NY2, DZ)] }),
    ...['ho0', 'ho1', 'o1'].map((b) => flow(`l-${b}`, { id: b, row: 0 }, { id: 'after', row: 0 }, { via: [SC(NRX, nrow[b], DZ), SC(NRX, NYA, DZ)], arrow: false })),
  ],
});
// token journeys (screen-aligned)
const NP0 = SC(0, -NB0 - 0.5, DZ);
const NP1 = SC(NX1, NY1 - NB1 - 0.5, DZ);
const nbl = (b) => SC(NX2 - blockW(b === 'o1' ? 'print("not positive")' : 'print("even")', 'inner else block') / 2 - 0.55, nrow[b], DZ);
const nTok = {
  start: (at) => [{ target: 'tok', do: 'show', at: 100 }, { target: 'tok', do: 'move', path: [SC(0, -NB0 - 1.6, DZ), NP0], at, dur: 600 }],
  toInner: (at) => ({ target: 'tok', do: 'move', path: [NP0, SC(NA0 + PILL, 0, DZ), SC(NX1, 0, DZ), NP1], at, dur: 1000 }),
  toEven: (at) => ({ target: 'tok', do: 'move', path: [NP1, SC(NX1 + NA1 + PILL, NY1, DZ), nbl('ho0')], at, dur: 900 }),
  toOdd: (at) => ({ target: 'tok', do: 'move', path: [NP1, SC(NX1 - NA1 - PILL, NY1, DZ), SC(NX1 - NA1 - PILL, NY2, DZ), nbl('ho1')], at, dur: 1100 }),
  toOuterElse: (at) => ({ target: 'tok', do: 'move', path: [NP0, SC(-NA0 - PILL, 0, DZ), SC(-NA0 - PILL, NY3, DZ), nbl('o1')], at, dur: 1300 }),
  exit: (b, at) => ({ target: 'tok', do: 'move', path: [nbl(b), SC(NX2, nrow[b], DZ + 1.6), SC(NRX, nrow[b], DZ), SC(NRX, NYA, DZ), SC(NX2 + NAW / 2 + 1.8, NYA, DZ)], at, dur: 1200 }),
};
const decide = (id, at, res) => [{ target: id, do: 'pulse', at }, { target: id, do: 'set', prop: 'state', value: res, at: at + 600 }];
const runBlock = (id, at) => [{ target: id, do: 'set', prop: 'highlight', value: 0, at }, { target: id, do: 'pulse', at }];

const nestedConditionals = {
  id: 'nested-conditionals',
  title: 'Nested conditionals',
  summary: 'An if statement can sit inside the block of another. Indentation decides which branches belong together — and many nested checks can also be flattened with and.',
  minutes: 7,
  learn: [
    'An if inside another if’s block',
    'Inner conditions run only if the outer branch is taken',
    'Indentation pairs each else with its if',
    'Nesting versus combining with and',
  ],
  steps: [
    {
      short: 'Nesting',
      kind: 'concept',
      title: 'An if inside an if',
      learn: 0,
      body: [
        'A block can contain any statements — including another `if`. That is a **nested conditional**.',
        'The outer `if` asks "is the number positive?". Only inside its block does the **inner** `if` ask "even or odd?".',
      ],
      blocks: [{ type: 'code', title: 'nested.py', code: NEST.join('\n'), highlight: [3, 4, 5, 6] }],
      scene: {
        ...nestScene('3'),
        focus: ['inner', 'h0', 'ho0', 'ho1', 'g0', 'editor'],
        timeline: {
          tracks: [
            ...events('editor', 'highlight', [[0, [2, 7]], [1800, [3, 4, 5, 6]], [4200, [2, 7]]]),
            { target: 'g0', do: 'pulse', at: 300 },
            { target: 'o1', do: 'pulse', at: 800 },
            { target: 'inner', do: 'blink', at: 1800, dur: 1200 },
            { target: 'h0', do: 'pulse', at: 2400 },
            { target: 'ho0', do: 'pulse', at: 3000 },
            { target: 'ho1', do: 'pulse', at: 3400 },
          ],
          duration: 5800,
        },
      },
    },
    {
      short: 'Trace 3',
      kind: 'example',
      title: 'Tracing a positive number',
      learn: 1,
      body: [
        'With `3`, the outer condition `3 > 0` is `True`, so the token enters the outer block — and meets the inner `if`.',
        '`3 % 2 == 0` is `False`, so the inner `else` runs: "odd". The outer `else` was never considered.',
      ],
      blocks: [{ type: 'terminal', lines: ['Number: 3', 'odd'] }],
      scene: {
        ...nestScene('3'),
        focus: ['tok', 'g0', 'h0', 'ho1', 'after', 'editor'],
        timeline: {
          tracks: [
            ...nTok.start(300),
            ...decide('g0', 900, true),
            ...fadeOut(['o1'], 2000),
            nTok.toInner(2000),
            ...decide('h0', 3000, false),
            ...fadeOut(['ho0'], 3900),
            nTok.toOdd(3900),
            ...runBlock('ho1', 5000),
            nTok.exit('ho1', 5700),
            ...runBlock('after', 6900),
            ...events('editor', 'highlight', [[0, 1], [900, 2], [3000, 3], [3900, 5], [5000, 6], [6900, 0]]),
          ],
          duration: 8400,
        },
      },
    },
    {
      short: 'Trace -4',
      kind: 'example',
      title: 'A failed outer check skips everything inside',
      learn: 1,
      body: [
        'With `-4`, the outer condition is `False`. The whole inner `if` statement lives inside the outer block, so it is **skipped entirely** — its condition is never evaluated.',
        'The outer `else` runs: "not positive".',
      ],
      blocks: [{ type: 'terminal', lines: ['Number: -4', 'not positive'] }],
      scene: {
        ...nestScene('-4'),
        focus: ['tok', 'g0', 'o1', 'after', 'editor'],
        timeline: {
          tracks: [
            ...nTok.start(300),
            ...decide('g0', 900, false),
            ...fadeOut(['inner', 'h0', 'ho0', 'ho1'], 2000),
            nTok.toOuterElse(2000),
            ...runBlock('o1', 3300),
            nTok.exit('o1', 4000),
            ...runBlock('after', 5200),
            ...events('editor', 'highlight', [[0, 1], [900, 2], [2000, 7], [3300, 8], [5200, 0]]),
          ],
          duration: 6800,
        },
      },
    },
    {
      short: 'Indent',
      kind: 'problem',
      title: 'Indentation pairs else with if',
      learn: 2,
      body: [
        'Which `if` does an `else` belong to? The one at the **same indentation**. Move the `else` four spaces and you change the program’s meaning — without any error message.',
        'On the right, the `else` lines up with the outer `if`: now a positive odd number prints **nothing**.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'else under inner if', items: ['3 → odd', '-4 → nothing'] }, right: { title: 'else under outer if', items: ['3 → nothing', '-4 → odd'] } },
      ],
      scene: {
        items: [
          { id: 'codeA', type: 'code', at: SC(-4.2, 0), title: 'A', lines: ['if number > 0:', '    if number % 2 == 0:', '        print("even")', '    else:', '        print("odd")'], highlight: 4 },
          { id: 'codeB', type: 'code', at: SC(4.2, 0), title: 'B', lines: ['if number > 0:', '    if number % 2 == 0:', '        print("even")', 'else:', '    print("odd")'], highlight: 4 },
          {
            id: 'treeA', type: 'tree', at: SC(-4.2, 6.2), title: 'structure A', fontSize: 12,
            root: N('a0', 'if number > 0', 'lilac', [N('a1', 'if even?', 'lilac', [N('a2', 'print even', 'peach'), N('a3', 'else: odd', 'accent')])]),
          },
          {
            id: 'treeB', type: 'tree', at: SC(4.2, 6.2), title: 'structure B', fontSize: 12,
            root: N('b0', 'if number > 0', 'lilac', [N('b1', 'if even?', 'lilac', [N('b2', 'print even', 'peach')]), N('b3', 'else: odd', 'accent')]),
          },
        ],
        focus: ['codeA', 'codeB', 'treeA', 'treeB'],
        timeline: {
          tracks: [
            { target: 'treeA', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 300, dur: 1600, ease: 'linear' },
            { target: 'treeB', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 2100, dur: 1600, ease: 'linear' },
            { target: 'treeA', do: 'steps', prop: 'highlight', values: [[], ['a1', 'a3']], at: 4000, dur: 400 },
            { target: 'treeB', do: 'steps', prop: 'highlight', values: [[], ['b0', 'b3']], at: 4600, dur: 400 },
          ],
          duration: 6600,
        },
      },
    },
    {
      short: 'Flatten',
      kind: 'tradeoff',
      title: 'Nesting versus and',
      learn: 3,
      body: [
        'The same logic can often be written **flat**, with `and` combining the conditions into one `if`–`elif`–`else` chain.',
        'Neither is always better. Here the flat version repeats `number > 0`; many people find the nested one easier to read. Choose the shape that mirrors how you think about the problem.',
      ],
      blocks: [{ type: 'code', title: 'flat.py', code: NEST_FLAT.join('\n') }],
      scene: decision({
        code: NEST_FLAT, codeTitle: 'flat.py', afterLine: 0, value: '3', valueTitle: 'number', 
        gates: [
          { kw: 'if', cond: 'number > 0 and number % 2 == 0', out: 'print("even")', res: false, line: 1, outLine: 2 },
          { kw: 'elif', cond: 'number > 0 and number % 2 != 0', out: 'print("odd")', res: true, line: 3, outLine: 4 },
          { kw: 'else', cond: '(no condition)', out: 'print("not positive")', line: 5, outLine: 6 },
        ],
        taken: 1,
      }),
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Decisions inside decisions',
      body: [
        'Nesting lets one decision depend on another. The inner statement only exists for values that reach it.',
      ],
      blocks: [
        { type: 'checklist', items: ['An `if` can sit inside any block', 'Inner conditions are checked only on the outer branch that contains them', 'An `else` pairs with the `if` at the same indentation', 'Nested and flat (`and`) forms can express the same logic'] },
      ],
      scene: {
        ...nestScene('18'),
        focus: ['tok', 'g0', 'h0', 'ho0', 'after'],
        timeline: {
          tracks: [
            ...nTok.start(300),
            ...decide('g0', 900, true),
            ...fadeOut(['o1'], 2000),
            nTok.toInner(2000),
            ...decide('h0', 3000, true),
            ...fadeOut(['ho1'], 3900),
            nTok.toEven(3900),
            ...runBlock('ho0', 4800),
            nTok.exit('ho0', 5500),
            ...runBlock('after', 6700),
            ...events('editor', 'highlight', [[0, 1], [900, 2], [3000, 3], [4800, 4], [6700, 0]]),
          ],
          duration: 8200,
        },
      },
    },
  ],
};

/* ═════════════════════════ loop track helper ═════════════════════════ */

/**
 * The loop flowchart: `while True:` → (input) → exit test → body, and a "next lap" arrow from the body
 * back up to the loop header. The block that is running lights up, the diamond shows the condition
 * with the current value filled in, and the exit (`break`) leads to the block after the loop.
 *
 * laps: [{ val, out: [lines printed this lap], exit, vars: rows after the body }]
 * L: code line numbers { start, header, input, cond, brk, body, after }
 */
function ring({
  laps, code, codeTitle = 'loop.py', L, gateCond, inputText = 'number = int(input(…))', bodyLabel, afterLabel,
  termBase = [], termRows = 9, termW = 4.6, prompt = (v) => v, vars, extra = [], focus, noInput = false, noGate = false,
  startVal = '?', afterOut = [], exitLabel = 'break', condVar = 'number', condVal = (v) => v,
}) {
  const A = noGate ? 0 : diaA(gateCond);
  const Bd = noGate ? 0 : diaB(gateCond);
  const col = Math.max(blockW('while True:', 'loop'), noInput ? 0 : blockW(inputText, 'input'), blockW(bodyLabel, 'body')) / 2;
  const Yh = 0;
  const Yi = noInput ? Yh : Yh + 1.9;
  const Yg = noGate ? Yi : Yi + 0.6 + DZ + Bd;
  const Yb = noGate ? Yh + 1.9 : Yg - DZ + Bd + 1.85;
  const XB = -(Math.max(col, A) + 1.0);
  const OW = noGate ? 0 : blockW(afterLabel, 'after the loop');
  const OXL = A + PILL + 1.0 + OW / 2;
  const items = [
    block('hdr', 0, Yh, 'while True:', 'loop', 'lilac'),
    block('st-body', 0, Yb, bodyLabel, 'loop body', 'peach'),
    { id: 'lap', type: 'label', at: SC(XB - 0.3, Yh - 0.55), text: 'lap 1', size: 13, anchor: 'end', face: 'screen', weight: 800, color: 'accent' },
  ];
  const top = (Y) => SC(0, Y - 1.25);
  const links = [];
  if (!noInput) {
    items.push(block('st-in', 0, Yi, inputText, 'input', 'sky'));
    links.push(flow('l-in', SC(0, Yh + 0.05), top(Yi)));
  }
  if (!noGate) {
    items.push(gate('gate', 0, Yg, gateCond, { no: undefined }));
    items.push(block('out', OXL, Yg, afterLabel, 'after the loop', 'sand'));
    links.push(flow('l-gate', SC(0, (noInput ? Yh : Yi) + 0.05), { id: 'gate', side: 'top' }));
    links.push(flow('l-body', { id: 'gate', side: 'bottom' }, top(Yb), { label: 'False' }));
    links.push(flow('l-exit', SC(A + PILL, Yg, DZ), { id: 'out', row: 0, side: 'left' }, { label: exitLabel }));
  } else {
    links.push(flow('l-body', SC(0, Yh + 0.05), top(Yb)));
  }
  links.push(flow('l-back', { id: 'st-body', row: 0, side: 'left' }, { id: 'hdr', row: 0, side: 'left' }, { via: [SC(XB, Yb, DZ), SC(XB, Yh, DZ)], label: 'next lap', kind: 'dashed' }));

  const rightX = noGate ? col : Math.max(col, OXL + OW / 2);
  let EX = rightX + 1.0;
  if (code) {
    const ew = editorW(code);
    const H = 0.5 + code.length * 0.5 + 0.34;
    EX = col + 1.4 + ew / 2;
    const baseY = noGate ? Yh - 1.0 + H : Yg - 2.2;
    items.push({ id: 'editor', type: 'code', at: SC(EX, baseY), title: codeTitle, lines: code, highlight: 0 });
    EX += ew / 2 + 0.8;
  }
  items.push({ id: 'term', type: 'screen', at: SC(EX + termW / 2, Yb), w: termW, rows: termRows, lines: termBase, title: 'Terminal' });
  if (vars) items.push({ id: 'vars', type: 'table', at: SC(noGate ? XB - 2 : OXL, Yb + 0.2), title: 'variables', rows: vars.init, w: 2.8 });
  items.push(...extra);

  // what is running: one block lit at a time (the diamond shows its own state)
  const lit = {};
  let cur = null;
  const run = (id, t) => {
    if (cur && cur !== 'gate') lit[cur].push([t, []]);
    if (id !== 'gate') (lit[id] = lit[id] || [[0, []]]).push([t, 0]);
    cur = id;
  };
  const tracks = [];
  const hl = [[0, L.start ?? L.header]];
  const lines = [...termBase];
  const view = () => lines.slice(-(termRows - 1));
  const termEv = [[0, view()]];
  const varEv = [];
  const gateText = [];
  const gateState = [];
  const lapEv = [];
  const inEv = [[0, [[inputText]]]];
  let t = 400;
  for (let k = 0; k < laps.length; k++) {
    const lp = laps[k];
    const t0 = t;
    lapEv.push([t0, `lap ${k + 1}`]);
    hl.push([t0, L.header]);
    run('hdr', t0);
    tracks.push({ target: 'hdr', do: 'pulse', at: t0 });
    if (!noGate) {
      gateText.push([t0, gateCond]);
      gateState.push([t0, null]);
    }
    let tg = t0 + 600;
    if (!noInput) {
      run('st-in', t0 + 600);
      inEv.push([t0 + 600, [[`${condVar} = ${condVal(lp.val)}`]]]);
      lines.push(prompt(lp.val));
      termEv.push([t0 + 600, view()]);
      hl.push([t0 + 600, L.input]);
      tg = t0 + 1300;
    }
    if (!noGate) {
      run('gate', tg);
      hl.push([tg, L.cond]);
      tracks.push({ target: 'gate', do: 'pulse', at: tg });
      gateText.push([tg + 300, gateCond.replace(condVar, condVal(lp.val ?? startVal))]);
      gateState.push([tg + 800, !!lp.exit]);
    }
    const tb = noGate ? t0 + 700 : tg + 1100;
    if (lp.exit) {
      hl.push([tb, L.brk]);
      run('out', tb + 600);
      tracks.push({ target: 'out', do: 'pulse', at: tb + 600 });
      hl.push([tb + 600, L.after]);
      if (afterOut.length) {
        lines.push(...afterOut);
        termEv.push([tb + 600, view()]);
      }
      if (lp.vars) varEv.push([tb + 600, lp.vars]);
      t = tb + 600;
      break;
    }
    run('st-body', tb);
    tracks.push({ target: 'st-body', do: 'pulse', at: tb });
    hl.push([tb, L.body]);
    if (lp.out && lp.out.length) {
      lines.push(...lp.out);
      termEv.push([tb, view()]);
    }
    if (lp.vars) varEv.push([tb, lp.vars]);
    t = tb + 1000;
  }
  for (const [id, ev] of Object.entries(lit)) tracks.push(...events(id, 'highlight', ev));
  if (code) tracks.push(...events('editor', 'highlight', hl));
  tracks.push(...events('term', 'lines', termEv));
  tracks.push(...events('lap', 'text', lapEv));
  if (!noInput) tracks.push(...events('st-in', 'rows', inEv));
  if (!noGate) tracks.push(...events('gate', 'text', gateText), ...events('gate', 'state', gateState));
  if (vars) tracks.push(...events('vars', 'rows', [[0, vars.init], ...varEv]));

  return {
    items,
    links,
    focus: focus || ['hdr', 'st-body', 'lap', ...(noInput ? [] : ['st-in']), ...(noGate ? [] : ['gate', 'out']), 'term', ...(code ? ['editor'] : [])],
    timeline: { duration: t + 1600, tracks },
  };
}

/* ═════════════════════════ 5. while loops ═════════════════════════ */

const HI = ['while True:', '    print("hi")'];
const SQUARES = [
  'while True:',
  '    number = int(input("Number, -1 quits: "))',
  '    if number == -1:',
  '        break',
  '    print(number ** 2)',
  'print("Thanks and bye!")',
];
const SQUARES_BAD = [
  'number = int(input("Number, -1 quits: "))',
  'while True:',
  '    if number == -1:',
  '        break',
  '    print(number ** 2)',
  'print("Thanks and bye!")',
];
const PIN = [
  'while True:',
  '    code = input("PIN: ")',
  '    if code == "1234":',
  '        break',
  '    print("Incorrect, try again")',
  'print("Correct PIN entered!")',
];
const SQ_L = { header: 1, input: 2, cond: 3, brk: 4, body: 5, after: 6 };

const whileLoops = {
  id: 'while-loops',
  title: 'while loops',
  summary: 'A loop runs the same block again and again. while True keeps going until a break inside the block jumps out — so every loop needs a way to stop.',
  minutes: 8,
  learn: [
    'A loop repeats its block; each pass is an iteration',
    'while True with break: leave when a condition holds',
    'Execution continues after the loop',
    'Why an infinite loop happens and how to avoid it',
  ],
  steps: [
    {
      short: 'Repeat',
      kind: 'concept',
      title: 'A loop runs its block again and again',
      learn: 0,
      body: [
        'A **loop** repeats a block of code. Each pass through the block is one **iteration**.',
        '`while True:` means "repeat while `True` is true" — which is always. When the block ends, execution jumps **back to the top** and starts the next iteration.',
      ],
      blocks: [
        { type: 'code', title: 'hi.py', code: HI.join('\n') },
        { type: 'callout', tone: 'warn', text: 'This program never stops by itself. Press **Ctrl+C** in the terminal to interrupt it.' },
      ],
      scene: ring({
        code: HI, codeTitle: 'hi.py', L: { header: 1, body: 2 }, noInput: true, noGate: true, bodyLabel: 'print("hi")',
        termBase: ['$ python3 hi.py'], termRows: 6,
        laps: [{ out: ['hi'] }, { out: ['hi'] }, { out: ['hi'] }],
      }),
    },
    {
      short: 'break',
      kind: 'how',
      title: 'break: the way out of the loop',
      learn: [1, 2],
      body: [
        'Inside the loop, an `if` checks each new value. When its condition is true, **break** ends the loop at once — the rest of the block is skipped.',
        'Execution then continues on the **first line after the loop**. Here typing `-1` is the signal to stop.',
      ],
      blocks: [{ type: 'code', title: 'squares.py', code: SQUARES.join('\n'), highlight: [3, 4] }],
      scene: ring({
        code: SQUARES, codeTitle: 'squares.py', L: SQ_L, gateCond: 'number == -1', bodyLabel: 'print(number ** 2)',
        afterLabel: 'print("Thanks and bye!")', termBase: ['$ python3 squares.py'], prompt: (v) => `Number, -1 quits: ${v}`,
        laps: [{ val: '2', out: ['4'] }, { val: '4', out: ['16'] }, { val: '-1', exit: true }],
        afterOut: ['Thanks and bye!'],
      }),
    },
    {
      short: 'Infinite',
      kind: 'problem',
      title: 'An infinite loop never meets its exit',
      learn: 3,
      body: [
        'Move the `input` **outside** the loop and the program changes completely. The number is read once, so the condition at the gate can never change.',
        'If it starts false, it stays false: the loop prints the same square forever. That is an **infinite loop**. Something inside the loop must be able to make the exit condition true.',
      ],
      blocks: [
        { type: 'code', title: 'squares.py', code: SQUARES_BAD.join('\n'), highlight: 1 },
        { type: 'terminal', lines: ['Number, -1 quits: 2', '4', '4', '4', '… (forever)'] },
      ],
      scene: ring({
        code: SQUARES_BAD, codeTitle: 'squares.py', L: { start: 1, header: 2, cond: 3, body: 5 }, noInput: true, gateCond: 'number == -1',
        bodyLabel: 'print(number ** 2)', afterLabel: 'print("Thanks and bye!")', termBase: ['Number, -1 quits: 2'], termRows: 6, startVal: '2',
        laps: [{ out: ['4'] }, { out: ['4'] }, { out: ['4'] }],
        extra: [{ id: 'b-never', type: 'bubble', at: SC(0, 3.2, 0.4), to: { id: 'gate', side: 'bottom' }, text: 'number is still 2:\nalways False', offset: [200, 40], tone: 'accent', size: 13 }],
        focus: ['gate', 'st-body', 'lap', 'term', 'editor'],
      }),
    },
    {
      short: 'PIN',
      kind: 'try',
      title: 'Predict: keep asking until it is right',
      learn: [1, 2],
      body: [
        'A common pattern: ask again and again until the input is acceptable. Predict the terminal output for the inputs `0000`, `9999`, `1234` — then watch the loop.',
        'Notice that "Incorrect" is printed only on laps that **did not** break.',
      ],
      blocks: [
        { type: 'code', title: 'pin.py', code: PIN.join('\n') },
        { type: 'terminal', lines: ['PIN: 0000', 'Incorrect, try again', 'PIN: 9999', 'Incorrect, try again', 'PIN: 1234', 'Correct PIN entered!'] },
      ],
      scene: ring({
        code: PIN, codeTitle: 'pin.py', L: SQ_L, gateCond: 'code == "1234"', bodyLabel: 'print("Incorrect, try again")', inputText: 'code = input("PIN: ")', condVar: 'code', condVal: (v) => `"${v}"`,
        afterLabel: 'print("Correct PIN entered!")', prompt: (v) => `PIN: ${v}`, termRows: 8,
        laps: [{ val: '0000', out: ['Incorrect, try again'] }, { val: '9999', out: ['Incorrect, try again'] }, { val: '1234', exit: true }],
        afterOut: ['Correct PIN entered!'],
      }),
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'The shape of a while True loop',
      body: [
        'Loops and conditionals are the two **control structures** you will use in almost every program. Together they decide which lines run, and how many times.',
      ],
      blocks: [
        { type: 'sequence', items: ['Start an iteration at the top of the block', 'Get or change the data the exit depends on', 'Check the exit condition; `break` if it holds', 'Do the work, then jump back to the top'] },
        { type: 'checklist', items: ['`break` jumps to the first line after the loop', 'Every loop needs a reachable way out'] },
      ],
      scene: ring({
        L: SQ_L, gateCond: 'number == -1', bodyLabel: 'print(number ** 2)', afterLabel: 'print("Thanks and bye!")',
        termBase: ['$ python3 squares.py'], prompt: (v) => `Number, -1 quits: ${v}`, termRows: 6,
        laps: [{ val: '5', out: ['25'] }, { val: '-1', exit: true }],
        afterOut: ['Thanks and bye!'],
        focus: [],
      }),
    },
  ],
};

/* ═════════════════════════ 6. Helper variables ═════════════════════════ */

const COUNT = [
  'count = 0',
  'while True:',
  '    number = int(input("Number: "))',
  '    if number == 0:',
  '        break',
  '    count += 1',
  'print("Numbers typed:", count)',
];
const MEAN = [
  'count = 0',
  'total = 0',
  'while True:',
  '    number = int(input("Number: "))',
  '    if number == 0:',
  '        break',
  '    count += 1',
  '    total += number',
  'print("Mean:", total / count)',
];
const MEAN_BAD = [
  'while True:',
  '    count = 0',
  '    total = 0',
  '    number = int(input("Number: "))',
  '    if number == 0:',
  '        break',
  '    count += 1',
  '    total += number',
  'print("Mean:", total / count)',
];
const INPUTS = [4, 7, 1];

// trace table: one row per lap
const TRACE_HEAD = ['lap', 'number', 'count', 'total'];
const trace = (rows, extra = {}) => ({
  id: 'trace', type: 'grid', at: SC(-1.2, 4.6), title: 'trace table', color: 'accent', head: TRACE_HEAD, rows,
  colW: [1.3, 1.6, 1.4, 1.4], fontSize: 14, minRows: rows.length, ...extra,
});
const TRACE_EDITOR = (lines, title, hl = 0) => ({ id: 'editor', type: 'code', at: SC(6.4, 5.6), title, lines, highlight: hl });
const BAD_ROWS = [
  ['1', '4', '1', '4'],
  ['2', '7', '1', '7'],
  ['3', '1', '1', '1'],
  ['4', '0', '0', '0'],
];
const TRACE_ROWS = [
  ['start', '–', '0', '0'],
  ['1', '4', '1', '4'],
  ['2', '7', '2', '11'],
  ['3', '1', '3', '12'],
  ['4', '0', 'break', ''],
];

const MEAN_T0 = N('div', '/', 'gray', [N('a', 'total', 'sky'), N('b', 'count', 'sky')]);
const MEAN_T1 = N('div', '/', 'gray', [N('a', '12', 'mint'), N('b', '3', 'mint')]);
const MEAN_T2 = N('div', '4.0', 'accent');

const helperVariables = {
  id: 'helper-variables',
  title: 'Helper variables in loops',
  summary: 'Variables created before a loop and updated inside it remember things across iterations: a counter, a running total — and, after the loop, a mean.',
  minutes: 8,
  learn: [
    'A counter counts iterations',
    'A running total accumulates values',
    'Trace a loop row by row in a table',
    'Initialise helpers before the loop',
  ],
  steps: [
    {
      short: 'Counter',
      kind: 'concept',
      title: 'A counter remembers across laps',
      learn: 0,
      body: [
        'Each iteration forgets nothing — variables keep their values between laps. A **helper variable** uses that to remember something about *all* the laps so far.',
        'A **counter** starts at `0` **before** the loop, and `count += 1` adds one every time the block runs to the end. (`count += 1` is short for `count = count + 1`.)',
      ],
      blocks: [{ type: 'code', title: 'count.py', code: COUNT.join('\n'), highlight: [1, 6] }],
      scene: ring({
        code: COUNT, codeTitle: 'count.py', L: { start: 1, header: 2, input: 3, cond: 4, brk: 5, body: 6, after: 7 },
        gateCond: 'number == 0', bodyLabel: 'count += 1', afterLabel: 'print("Numbers typed:", count)', prompt: (v) => `Number: ${v}`, termRows: 7,
        vars: { init: [['count', '0']] },
        laps: [
          { val: '4', vars: [['count', '1']] },
          { val: '7', vars: [['count', '2']] },
          { val: '1', vars: [['count', '3']] },
          { val: '0', exit: true },
        ],
        afterOut: ['Numbers typed: 3'],
        focus: ['vars', 'st-body', 'gate', 'lap', 'out', 'term', 'editor'],
      }),
    },
    {
      short: 'Total',
      kind: 'how',
      title: 'A running total adds as it goes',
      learn: 1,
      body: [
        'A **running total** works the same way: start at `0`, and inside the loop add the current value with `total += number`.',
        'After each lap, `total` holds the sum of every number seen so far. The latest `number` is overwritten each lap — `total` is what remembers.',
      ],
      blocks: [{ type: 'code', title: 'mean.py', code: MEAN.join('\n'), highlight: [1, 2, 7, 8] }],
      scene: ring({
        code: MEAN, codeTitle: 'mean.py', L: { start: [1, 2], header: 3, input: 4, cond: 5, brk: 6, body: [7, 8], after: 9 },
        gateCond: 'number == 0', bodyLabel: ['count += 1', 'total += number'], afterLabel: 'print("Mean:", total / count)', prompt: (v) => `Number: ${v}`, termRows: 7,
        vars: { init: [['count', '0'], ['total', '0']] },
        laps: [
          { val: '4', vars: [['count', '1'], ['total', '4']] },
          { val: '7', vars: [['count', '2'], ['total', '11']] },
          { val: '1', vars: [['count', '3'], ['total', '12']] },
          { val: '0', exit: true },
        ],
        afterOut: ['Mean: 4.0'],
        focus: ['vars', 'st-body', 'gate', 'lap', 'out', 'term', 'editor'],
      }),
    },
    {
      short: 'Trace',
      kind: 'example',
      title: 'A trace table, one row per lap',
      learn: 2,
      body: [
        'To understand a loop, **trace** it on paper: one column per variable, one row per iteration. Fill a row at the end of each lap.',
        'The last row shows the moment `break` runs. `count` and `total` keep the values from the lap before.',
      ],
      blocks: [{ type: 'table', head: ['iteration', 'number', 'count', 'total'], rows: TRACE_ROWS.map((r) => r.map((c) => c || '–')) }],
      scene: {
        items: [
          TRACE_EDITOR(MEAN, 'mean.py'),
          trace(TRACE_ROWS, { reveal: 5, highlight: 4, mark: [[4, 2]] }),
        ],
        focus: ['trace', 'editor'],
        timeline: {
          tracks: [
            { target: 'trace', do: 'set', prop: 'reveal', value: 0, at: 0 },
            ...TRACE_ROWS.map((_, i) => ({ target: 'trace', do: 'set', prop: 'reveal', value: i + 1, at: 400 + i * 1200 })),
            ...events('trace', 'highlight', [[0, []], [5200, 4]]),
            ...events('trace', 'mark', [[0, []], [5200, [[4, 2]]]]),
            ...events('editor', 'highlight', [[0, 0], [400, [1, 2]], [1600, [4, 7, 8]], [2800, [4, 7, 8]], [4000, [4, 7, 8]], [5200, [4, 5, 6]], [6400, 0]]),
          ],
          duration: 7800,
        },
      },
    },
    {
      short: 'Mean',
      kind: 'how',
      title: 'The mean comes after the loop',
      learn: [1, 2],
      body: [
        'Once the loop ends, the helpers hold the whole story. The **mean** is simply `total / count` — computed **once**, after the loop, not inside it.',
        'The expression tree looks up both names, then divides. `/` always gives a `float`, so the answer is `4.0`.',
      ],
      blocks: [
        { type: 'terminal', lines: ['Number: 4', 'Number: 7', 'Number: 1', 'Number: 0', 'Mean: 4.0'] },
        { type: 'callout', tone: 'warn', text: 'If the very first input is `0`, `count` is still `0` and `total / count` raises `ZeroDivisionError`. Check `count > 0` first.' },
      ],
      scene: {
        items: [
          { id: 'editor', type: 'code', at: [2.6, -4.2], title: 'mean.py', lines: MEAN, highlight: 9 },
          { id: 'vars', type: 'table', at: [-3.6, -1.6], title: 'variables', rows: [['count', '3'], ['total', '12']], w: 2.8 },
          { id: 'expr', type: 'tree', at: [3.0, 1.8], root: MEAN_T0, fontSize: 15, gapX: 1.8, gapZ: 1.4 },
          { id: 'term', type: 'screen', at: [10.6, -1.2], w: 4.2, rows: 3, lines: ['Number: 0'], title: 'Terminal' },
        ],
        focus: ['expr', 'vars', 'term', 'editor'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'root', values: [MEAN_T0, MEAN_T1, MEAN_T2], at: 500, dur: 3300 },
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], ['a', 'b'], ['div']], at: 500, dur: 3300 },
            { target: 'vars', do: 'pulse', at: 1600 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['Number: 0'], ['Number: 0', 'Mean: 4.0']], at: 3800, dur: 400 },
          ],
          duration: 5800,
        },
      },
    },
    {
      short: 'Reset bug',
      kind: 'problem',
      title: 'Initialised inside the loop, reset every lap',
      learn: 3,
      body: [
        'Put `count = 0` and `total = 0` **inside** the loop and they are reset at the start of every iteration. The helpers can never remember more than one lap.',
        'The trace makes it obvious: `count` never gets past 1. Worse, the last lap resets both to `0` just before `break` — so `total / count` divides by zero.',
      ],
      blocks: [
        { type: 'code', title: 'mean.py (buggy)', code: MEAN_BAD.join('\n'), highlight: [2, 3] },
        { type: 'terminal', title: 'Terminal (shortened)', lines: ['Number: 4', 'Number: 7', 'Number: 1', 'Number: 0', 'Traceback (most recent call last):', 'ZeroDivisionError: division by zero'] },
      ],
      scene: {
        items: [
          TRACE_EDITOR(MEAN_BAD, 'mean.py (buggy)', [2, 3]),
          trace(BAD_ROWS, { reveal: 4, highlight: 3, mark: [[1, 2], [2, 2], [3, 2], [3, 3]] }),
          { id: 'b-reset', type: 'bubble', at: SC(-0.4, 4.6, 0.4), to: { id: 'trace', row: 3, col: 3 }, text: 'reset, then break:\n0 / 0 crashes', offset: [-40, 100], tone: 'accent', size: 13 },
        ],
        focus: ['trace', 'editor'],
        timeline: {
          tracks: [
            { target: 'trace', do: 'set', prop: 'reveal', value: 0, at: 0 },
            ...BAD_ROWS.map((_, i) => ({ target: 'trace', do: 'set', prop: 'reveal', value: i + 1, at: 400 + i * 1200 })),
            ...events('trace', 'mark', [[0, []], [1600, [[1, 2]]], [2800, [[1, 2], [2, 2]]], [4000, [[1, 2], [2, 2], [3, 2], [3, 3]]]]),
            ...events('trace', 'highlight', [[0, []], [4000, 3]]),
            { target: 'b-reset', do: 'show', at: 4500 },
            ...events('editor', 'highlight', [[0, [2, 3]], [400, [2, 3, 7, 8]], [1600, [2, 3, 7, 8]], [2800, [2, 3, 7, 8]], [4000, [2, 3, 6]], [4800, 9]]),
          ],
          duration: 6600,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Helpers: set before, update inside, use after',
      body: [
        'Almost every loop that summarises data follows one pattern: **initialise** helpers before the loop, **update** them inside, **use** them after it ends.',
      ],
      blocks: [
        { type: 'table', head: ['Helper', 'Before', 'Inside', 'After'], rows: [['counter', '`count = 0`', '`count += 1`', 'how many'], ['total', '`total = 0`', '`total += number`', 'the sum'], ['mean', '—', '—', '`total / count`']] },
        { type: 'callout', tone: 'tip', text: 'When a loop misbehaves, draw its trace table. The wrong row is usually where the bug lives.' },
      ],
      scene: {
        items: [
          TRACE_EDITOR(MEAN, 'mean.py'),
          trace(TRACE_ROWS),
        ],
        timeline: {
          tracks: [
            ...events('editor', 'highlight', [[0, 0], [300, [1, 2]], [1800, [7, 8]], [3300, 9], [4800, 0]]),
            ...events('trace', 'highlight', [[0, []], [300, 0], [1800, [1, 2, 3]], [3300, 4]]),
          ],
          duration: 6000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 7. Debugging with print ═════════════════════════ */

const PRICE_1 = [
  'price = float(input("Price: "))',
  'day = input("Day: ")',
  'if day == "saturday":',
  '    price * 0.5',
  'print("Price:", price)',
];
const PRICE_2 = [
  '# price = float(input("Price: "))',
  '# day = input("Day: ")',
  'price = 20.0',
  'day = "Saturday"',
  'if day == "saturday":',
  '    price * 0.5',
  'print("Price:", price)',
];
const PRICE_3 = [
  'price = 20.0',
  'day = "Saturday"',
  'if day == "saturday":',
  '    print("before:", price)',
  '    price * 0.5',
  '    print("after:", price)',
  'print("Price:", price)',
];
const PRICE_4 = [
  'price = 20.0',
  'day = "Saturday"',
  'print("condition:", day == "saturday")',
  'if day == "saturday":',
  '    print("before:", price)',
  '    price * 0.5',
  '    print("after:", price)',
  'print("Price:", price)',
];
const PRICE_5 = [
  'price = 20.0',
  'day = "Saturday"',
  'if day == "Saturday":',
  '    print("before:", price)',
  '    price = price * 0.5',
  '    print("after:", price)',
  'print("Price:", price)',
];
const PIN_BUG = [
  'attempts = 0',
  'while True:',
  '    code = input("PIN: ")',
  '    attempts += 1',
  '    print("attempts:", attempts)',
  '    if attempts == 3:',
  '        success = False',
  '        break',
  '    print("is code right:", code == "1234")',
  '    if code == "1234":',
  '        success = True',
  '        break',
];

const dbgEditor = (lines, extra = {}) => ({ id: 'editor', type: 'code', at: [0.6, -2.4], title: 'sale.py', lines, highlight: 0, ...extra });
const dbgTerm = (lines, extra = {}) => ({ id: 'term', type: 'screen', at: [8.6, -1.0], w: 4.6, rows: 6, lines, title: 'Terminal', ...extra });
/** Reveal a program's output line by line, in sync with the highlighted code line. */
function runTrace(pairs, start = 400, tick = 800) {
  const hl = [[0, 0]];
  const out = [[0, []]];
  const acc = [];
  pairs.forEach(([line, printed], i) => {
    const at = start + i * tick;
    hl.push([at, line]);
    if (printed) {
      acc.push(...[].concat(printed));
      out.push([at, [...acc]]);
    }
  });
  hl.push([start + pairs.length * tick, 0]);
  return { tracks: [...events('editor', 'highlight', hl), ...events('term', 'lines', out)], end: start + pairs.length * tick };
}

const debug1 = runTrace([[1, 'Price: 20'], [2, 'Day: Saturday'], [3], [5, 'Price: 20.0']]);
const debug2 = runTrace([[3], [4], [5], [7, 'Price: 20.0']], 400, 600);
const debug3 = runTrace([[1], [2], [3], [7, 'Price: 20.0']], 400, 900);
const debug4 = runTrace([[1], [2], [3, 'condition: False'], [4], [8, 'Price: 20.0']], 400, 800);
const debug5 = runTrace([[3], [4, 'before: 20.0'], [5], [6, 'after: 20.0'], [7, 'Price: 20.0']], 400, 900);
const PIN_RUN = [
  [3, 'PIN: 2233'], [5, 'attempts: 1'], [6], [9, 'is code right: False'], [10],
  [3, 'PIN: 4545'], [5, 'attempts: 2'], [6], [9, 'is code right: False'], [10],
  [3, 'PIN: 1234'], [5, 'attempts: 3'], [6], [8],
];

const debugPrints = {
  id: 'debug-prints',
  title: 'Debugging with print',
  summary: 'When a program runs but gives the wrong answer, make it tell you what it is doing. Well-placed print calls reveal which lines run and what the values really are.',
  minutes: 9,
  learn: [
    'A bug: the program runs but the result is wrong',
    'Hard-code the failing input to rerun quickly',
    'Print values and conditions to see inside',
    'Use debug prints inside loops, then remove them',
  ],
  steps: [
    {
      short: 'The bug',
      kind: 'problem',
      title: 'It runs — but the answer is wrong',
      learn: 0,
      body: [
        'This shop halves prices on Saturdays. Given `20` and `Saturday`, it should print `10.0` — it prints `20.0`. No error message, just a wrong result: a **bug**.',
        'Finding why is **debugging**. Reading the code again helps, but making the program *show* its state is faster.',
      ],
      blocks: [{ type: 'code', title: 'sale.py', code: PRICE_1.join('\n') }],
      scene: {
        items: [
          dbgEditor(PRICE_1),
          dbgTerm([]),
          { id: 'expect', type: 'label', at: [10.0, 1.2, 0], text: 'expected: Price: 10.0', mono: true, size: 14, weight: 750, anchor: 'middle', face: 'screen' },
          { id: 'b-wrong', type: 'bubble', at: [8.6, -1.0, 2.2], text: 'wrong!', offset: [90, -40], tone: 'accent', size: 14 },
        ],
        focus: ['term', 'expect', 'editor'],
        timeline: { tracks: [...debug1.tracks, { target: 'b-wrong', do: 'show', at: debug1.end }, { target: 'expect', do: 'pulse', at: debug1.end + 300 }], duration: debug1.end + 1800 },
      },
    },
    {
      short: 'Hard-code',
      kind: 'how',
      title: 'Hard-code the failing input',
      learn: 1,
      body: [
        'Debugging means running the program many times. Typing the same input every time is slow, so temporarily **hard-code** it: comment out the `input` lines and assign the problem values directly.',
        'Now every run reproduces the bug instantly. Put the `input` lines back when you are done.',
      ],
      blocks: [{ type: 'code', title: 'sale.py', code: PRICE_2.join('\n'), highlight: [3, 4], dim: [1, 2] }],
      scene: {
        items: [dbgEditor(PRICE_2), dbgTerm([])],
        focus: ['editor', 'term'],
        timeline: { tracks: debug2.tracks, duration: debug2.end + 1500 },
      },
    },
    {
      short: 'Inside if',
      kind: 'how',
      title: 'Print inside the suspect block',
      learn: 2,
      body: [
        'The suspicious part is the Saturday branch. Add a **debug print** before and after the halving line, then run again.',
        'Surprise: neither line appears. The highlighted path shows why — execution jumps from the `if` straight to the last line. The block **never runs**.',
      ],
      blocks: [{ type: 'code', title: 'sale.py', code: PRICE_3.join('\n'), highlight: [4, 6] }],
      scene: {
        items: [
          dbgEditor(PRICE_3),
          dbgTerm([]),
          { id: 'b-none', type: 'bubble', at: [8.6, -1.0, 2.6], text: 'no "before:" or "after:"\n→ the block was skipped', offset: [190, 30], tone: 'accent', size: 13 },
        ],
        focus: ['editor', 'term'],
        timeline: { tracks: [...debug3.tracks, { target: 'b-none', do: 'show', at: debug3.end }], duration: debug3.end + 2000 },
      },
    },
    {
      short: 'Condition',
      kind: 'example',
      title: 'Print the condition itself',
      learn: 2,
      body: [
        'If a block is skipped, its condition was `False`. Print the **condition** to confirm: `print("condition:", day == "saturday")`.',
        'It prints `False`. Comparing strings is **case-sensitive**: `"Saturday"` is not `"saturday"`. Fix the literal to `"Saturday"`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> "Saturday" == "saturday"', 'False'] },
      ],
      scene: {
        items: [
          dbgEditor(PRICE_4),
          dbgTerm([]),
          { id: 'cmp', type: 'grid', at: [10.4, 2.4], title: 'case matters', color: 'rose', head: ['comparison', 'value'], rows: [['"Saturday" == "saturday"', 'False']] },
        ],
        focus: ['term', 'cmp', 'editor'],
        timeline: { tracks: [...debug4.tracks, ...events('cmp', 'highlight', [[0, []], [1900, 0]]), { target: 'cmp', do: 'pulse', at: 1900 }], duration: debug4.end + 1600 },
      },
    },
    {
      short: 'Before/after',
      kind: 'example',
      title: 'Before and after reveal the second bug',
      learn: 2,
      body: [
        'Now the block runs — and the prints show `before: 20.0` and `after: 20.0`. The halving line does nothing!',
        '`price * 0.5` computes a new value, `10.0`, but nothing keeps it: the result is thrown away and `price` still names `20.0`. The fix is an assignment: `price = price * 0.5`.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Bug', items: ['`price * 0.5`', 'value computed, then lost'] }, right: { title: 'Fix', items: ['`price = price * 0.5`', '`price` now names `10.0`'] } },
      ],
      scene: {
        items: [
          dbgEditor(PRICE_3.map((l) => l.replace('"saturday"', '"Saturday"')), { highlight: 5 }),
          dbgTerm([]),
          { id: 'old', type: 'box', at: [6.4, 3.4], w: 1.3, d: 1, h: 0.7, color: 'mint', label: '20.0', sub: 'float' },
          { id: 'new', type: 'box', at: [9.4, 3.4], w: 1.3, d: 1, h: 0.7, color: 'mint', label: '10.0', sub: 'float' },
          { id: 'n-price', type: 'tag', at: [6.4, 5.4], name: 'price', to: 'old' },
        ],
        focus: ['term', 'old', 'new', 'n-price'],
        timeline: {
          tracks: [
            ...debug5.tracks,
            { target: 'new', do: 'show', at: 2200 },
            { target: 'new', do: 'blink', at: 2600, dur: 700 },
            { target: 'new', do: 'hide', at: 3300, dur: 500 },
            { target: 'old', do: 'pulse', at: 3600 },
          ],
          duration: debug5.end + 1600,
        },
      },
    },
    {
      short: 'In loops',
      kind: 'example',
      title: 'Debug prints inside a loop',
      learn: 3,
      body: [
        'This PIN check should allow three attempts — but a correct PIN on the third try is rejected. Prints inside the loop show **every iteration** in order.',
        'On lap 3, `attempts: 3` makes the first `if` true and the loop breaks before the PIN is ever checked. The two `if` statements are in the **wrong order**.',
      ],
      blocks: [
        { type: 'terminal', lines: ['PIN: 2233', 'attempts: 1', 'is code right: False', 'PIN: 4545', 'attempts: 2', 'is code right: False', 'PIN: 1234', 'attempts: 3'] },
      ],
      scene: {
        items: [
          { id: 'editor', type: 'code', at: [0.6, -2.4], title: 'pin.py', lines: PIN_BUG, highlight: 0, fontSize: 12 },
          dbgTerm([], { rows: 9, at: [8.6, -0.6] }),
          { id: 'vars', type: 'table', at: [13.0, 1.6], title: 'variables', w: 2.8, rows: [['attempts', '0'], ['code', '–']] },
        ],
        focus: ['editor', 'term', 'vars'],
        timeline: (() => {
          const r = runTrace(PIN_RUN, 300, 520);
          const lapAt = (k) => 300 + k * 5 * 520;
          return {
            tracks: [
              ...r.tracks,
              ...events('vars', 'rows', [[0, [['attempts', '0'], ['code', '–']]], ...[0, 1, 2].map((k) => [lapAt(k) + 520, [['attempts', String(k + 1)], ['code', ['"2233"', '"4545"', '"1234"'][k]]]])]),
              { target: 'term', do: 'pulse', at: r.end - 400 },
            ],
            duration: r.end + 1600,
          };
        })(),
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'A debugging routine',
      body: [
        'Debug prints are quick, need no tools, and work everywhere. Make them **informative** (label every value) and **remove** them once the bug is fixed.',
      ],
      blocks: [
        { type: 'sequence', items: ['Reproduce the bug with fixed input', 'Print to see which lines run', 'Print values and conditions at the suspicious spot', 'Fix one thing, run again', 'Remove the debug prints'] },
      ],
      scene: {
        items: [
          dbgEditor(PRICE_1.map((l) => l.replace('"saturday"', '"Saturday"').replace('    price * 0.5', '    price = price * 0.5'))),
          dbgTerm([]),
          { id: 'expect', type: 'label', at: [10.0, 1.2, 0], text: 'expected: Price: 10.0', mono: true, size: 14, weight: 750, anchor: 'middle', face: 'screen' },
        ],
        focus: ['term', 'expect'],
        timeline: (() => {
          const r = runTrace([[1, 'Price: 20'], [2, 'Day: Saturday'], [3], [4], [5, 'Price: 10.0']]);
          return { tracks: [...r.tracks, { target: 'expect', do: 'pulse', at: r.end - 300 }], duration: r.end + 1600 };
        })(),
      },
    },
  ],
};

/* ═════════════════════════ chapter ═════════════════════════ */

export default {
  id: 'conditionals-loops',
  number: 2,
  title: 'Conditionals & Loops',
  icon: 'branch',
  summary: 'Making decisions with if, and repeating work with while.',
  source: 'MOOC.fi part 2',
  lessons: [terminology, elseElif, logicalOperators, nestedConditionals, whileLoops, helperVariables, debugPrints],
};
