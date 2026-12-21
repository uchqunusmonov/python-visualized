// Chapter 03 — Strings, Loops & Functions
// Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE1.md.
// Adapted from MOOC.fi programming-26, part 3 (CC BY-NC-SA 4.0), rewritten in our own words.

/* ═════════════════════════ shared helpers ═════════════════════════ */

/** Centre x of cell i in a `cells` row of n cells (cellW 0.9 + gap 0.1 → pitch 1) centred on x0. */
const cx = (i, n, x0 = 0) => x0 + i - (n - 1) / 2;

/** Build tracks that run a list of "ticks" one after another, `tick` ms apart. */
const ticksToSteps = (target, prop, values, tick, at = 0) => ({ target, do: 'steps', prop, values, at, dur: tick * values.length });

/** Discrete color changes. (A `steps` track on `color` doesn't resolve palette names, so use short tweens.) */
function colorTicks(target, values, tick, at = 0) {
  const tracks = [];
  for (let k = 1; k < values.length; k++) {
    if (values[k] === values[k - 1]) continue;
    tracks.push({ target, do: 'tween', prop: 'color', from: values[k - 1], to: values[k], at: at + k * tick, dur: 180 });
  }
  return tracks;
}

/* ── the "loop track" world used by loop-conditions and break-continue ──
   gate (the condition) → body (statements) → back along y = BACK_Y to the gate,
   or gate → exit when the condition is False. */
const GATE = [0, 0];
const BODY = [5, 0];
const EXIT = [0, 3.9];
const BACK_Y = -2.4;
const TOKZ = 1.05; // token hover height

const loopGate = (extra = {}) => ({
  id: 'gate', type: 'box', at: GATE, w: 2.8, d: 1.4, h: 0.6, color: 'paper', label: 'condition', mono: true, labelSize: 13, title: 'while …', ...extra,
});
const loopBody = (extra = {}) => ({ id: 'body', type: 'slab', at: BODY, w: 4.3, d: 3, h: 0.45, color: 'sand', label: 'loop body', labelSize: 13, ...extra });
const loopExit = (extra = {}) => ({ id: 'exit', type: 'box', at: EXIT, w: 2.8, d: 1.2, h: 0.45, color: 'gray', label: 'after the loop', labelSize: 13, ...extra });
const loopLinks = (extra = {}) => [
  { id: 'l-true', from: 'gate', to: 'body', kind: 'flow', arrow: true, label: 'True', ...extra.true },
  { id: 'l-back1', from: 'body', to: [BODY[0], BACK_Y], kind: 'line', ...extra.back, label: undefined },
  { id: 'l-back2', from: [BODY[0], BACK_Y], to: 'gate', kind: 'line', route: 'xy', arrow: true, label: 'check again', ...extra.back },
  { id: 'l-false', from: 'gate', to: 'exit', kind: 'line', arrow: true, label: 'False', ...extra.false },
];
/** Statement chips standing on the body slab, in a column along y. */
const bodyY = (i, n) => BODY[1] + (i - (n - 1) / 2) * (n >= 4 ? 1.15 : 0.95);
const bodyChips = (texts, extra = {}) =>
  texts.map((t, i) => ({ id: `stmt${i}`, type: 'chip', at: [BODY[0], bodyY(i, texts.length), 0.45], text: t, color: 'peach', size: 'sm', ...(extra[i] || {}) }));

/** Token positions. */
const POS = {
  gate: [GATE[0] + 0.3, GATE[1] - 1.15, 0.3],
  exit: [EXIT[0], EXIT[1], 0.9],
  start: [GATE[0] - 2.6, GATE[1], TOKZ],
};
const bodyPos = (i, n) => [BODY[0] - 1.8, bodyY(i, n), 0.85];
const posOf = (key, n) => (typeof key === 'number' ? bodyPos(key, n) : POS[key]);
/** Path between two token positions, following the track (back edge, or the break route). */
function tokenPath(a, b, n) {
  const A = posOf(a, n);
  const B = posOf(b, n);
  if (typeof a === 'number' && b === 'gate') return [A, [BODY[0] - 1.8, BACK_Y, TOKZ], [GATE[0], BACK_Y, TOKZ], B];
  if (typeof a === 'number' && b === 'exit') return [A, [BODY[0] - 1.8, EXIT[1], 0.9], B];
  return [A, B];
}
/** Move tracks for the token through a list of position keys, one per tick. */
function tokenTracks(keys, n, tick, id = 'tok') {
  const tracks = [];
  for (let k = 1; k < keys.length; k++) {
    if (keys[k] === keys[k - 1]) continue;
    const dur = Math.min(520, Math.round(tick * 0.8));
    tracks.push({ target: id, do: 'move', path: tokenPath(keys[k - 1], keys[k], n), at: k * tick - dur, dur });
  }
  return tracks;
}
const token = (key = 'gate', n = 2) => ({ id: 'tok', type: 'chip', at: posOf(key, n), text: '▶', color: 'accent', size: 'sm', layer: 5 });

/* ═════════════════════════ 1. loop-conditions ═════════════════════════ */

const L1_CODE = ['number = 7', 'while number < 10:', '    print(number)', '    number += 1', 'print("done")'];
const L1_TICK = 720;
// one entry per tick: code line, token position, gate face, gate color, value of number, output
const L1_RUN = [
  { hl: 1, pos: 'start', gate: 'number < 10', gc: 'paper', num: '7', out: [] },
  { hl: 2, pos: 'gate', gate: '7 < 10', gc: 'mint', num: '7', out: [] },
  { hl: 3, pos: 0, gate: '7 < 10', gc: 'mint', num: '7', out: ['7'] },
  { hl: 4, pos: 1, gate: '7 < 10', gc: 'mint', num: '8', out: ['7'] },
  { hl: 2, pos: 'gate', gate: '8 < 10', gc: 'mint', num: '8', out: ['7'] },
  { hl: 3, pos: 0, gate: '8 < 10', gc: 'mint', num: '8', out: ['7', '8'] },
  { hl: 4, pos: 1, gate: '8 < 10', gc: 'mint', num: '9', out: ['7', '8'] },
  { hl: 2, pos: 'gate', gate: '9 < 10', gc: 'mint', num: '9', out: ['7', '8'] },
  { hl: 3, pos: 0, gate: '9 < 10', gc: 'mint', num: '9', out: ['7', '8', '9'] },
  { hl: 4, pos: 1, gate: '9 < 10', gc: 'mint', num: '10', out: ['7', '8', '9'] },
  { hl: 2, pos: 'gate', gate: '10 < 10', gc: 'rose', num: '10', out: ['7', '8', '9'] },
  { hl: 5, pos: 'exit', gate: '10 < 10', gc: 'rose', num: '10', out: ['7', '8', '9', 'done'] },
];
const l1Editor = (extra = {}) => ({ id: 'editor', type: 'code', at: [-0.2, -5.2], title: 'count.py', lines: L1_CODE, ...extra });
const l1Num = (label = '7', extra = {}) => ({ id: 'num', type: 'box', at: [9.4, 1.2], w: 1.1, d: 1.1, h: 0.8, color: 'mint', label, sub: 'int', ...extra });
const l1Tag = (extra = {}) => ({ id: 'n-number', type: 'tag', at: [9.4, 3.2], lift: 84, name: 'number', to: 'num', ...extra });
const l1Screen = (lines = [], extra = {}) => ({ id: 'term', type: 'screen', at: [9.0, -2.6], w: 3.2, rows: 5, lines, title: 'Output', ...extra });

const loopConditions = {
  id: 'loop-conditions',
  title: 'Loops with Conditions',
  summary: 'A while loop checks its condition before every round. Learn the three parts every loop needs, and how a missing one gives you an infinite loop.',
  minutes: 8,
  learn: [
    'How a while loop checks its condition',
    'Why the body may run zero times',
    'Initialise, condition, update',
    'How an infinite loop happens',
  ],
  steps: [
    /* 1 */
    {
      short: 'The loop',
      kind: 'concept',
      title: 'A while loop repeats while a condition holds',
      learn: 0,
      body: [
        'A `while` loop has a **condition** and a **body**. Python checks the condition; if it is `True`, it runs the body, then goes back and checks again.',
        'The first time the condition is `False`, Python skips the body and carries on with the code **after the loop**.',
      ],
      blocks: [{ type: 'code', title: 'shape of a while loop', code: 'while <condition>:\n    <body>\n<code after the loop>' }],
      scene: {
        items: [
          loopGate({ label: '<condition>' }),
          loopBody(),
          ...bodyChips(['<statement>', '<statement>']),
          loopExit(),
          token('gate'),
        ],
        links: loopLinks(),
        focus: ['gate', 'body', 'tok'],
        timeline: {
          tracks: [
            ...tokenTracks(['gate', 'gate', 0, 1, 'gate', 0, 1, 'gate', 'exit'], 2, 650),
            ...colorTicks('gate', ['mint', 'mint', 'mint', 'mint', 'mint', 'mint', 'mint', 'rose', 'rose'], 650),
            { target: 'gate', do: 'steps', prop: 'topText', values: ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'False', 'False'], at: 0, dur: 650 * 9 },
            { target: 'exit', do: 'pulse', at: 650 * 8 + 100 },
          ],
          duration: 650 * 9 + 1400,
        },
      },
    },

    /* 2 */
    {
      short: 'Trace it',
      kind: 'example',
      title: 'The condition is checked before every round',
      body: [
        'Here `number` starts at 7. Each round, Python asks `number < 10`, prints the number and adds 1.',
        'After the third round `number` is 10, so `10 < 10` is `False` and the loop ends. Count the checks: **four** checks for **three** rounds — the last check is the one that stops the loop.',
      ],
      blocks: [
        { type: 'code', title: 'count.py', code: L1_CODE.join('\n'), highlight: 2 },
        { type: 'terminal', lines: ['$ python3 count.py', '7', '8', '9', 'done'] },
      ],
      scene: {
        items: [
          l1Editor({ highlight: 1 }),
          loopGate({ label: 'number < 10', topText: '' }),
          loopBody(),
          ...bodyChips(['print(number)', 'number += 1']),
          loopExit({ label: 'print("done")' }),
          token('start'),
          l1Num('7'),
          l1Tag(),
          l1Screen([]),
        ],
        links: loopLinks(),
        focus: ['gate', 'tok', 'num', 'term'],
        timeline: {
          tracks: [
            ticksToSteps('editor', 'highlight', L1_RUN.map((r) => r.hl), L1_TICK),
            ticksToSteps('gate', 'topText', L1_RUN.map((r) => (r.gc === 'paper' ? '' : r.gate)), L1_TICK),
            ...colorTicks('gate', L1_RUN.map((r) => r.gc), L1_TICK),
            ticksToSteps('num', 'label', L1_RUN.map((r) => r.num), L1_TICK),
            ticksToSteps('term', 'lines', L1_RUN.map((r) => r.out), L1_TICK),
            ...tokenTracks(L1_RUN.map((r) => r.pos), 2, L1_TICK),
            ...[3, 6, 9].map((k) => ({ target: 'num', do: 'pulse', at: k * L1_TICK })),
          ],
          duration: L1_TICK * L1_RUN.length + 1500,
        },
      },
    },

    /* 3 */
    {
      short: 'Zero rounds',
      kind: 'example',
      title: 'The body may never run at all',
      learn: 1,
      body: [
        'The condition is checked **before** the body, not after. If it is `False` on the very first check, the body runs **zero times**.',
        'Start `number` at 12: `12 < 10` is `False`, so the program jumps straight past the loop and prints only `done`.',
      ],
      blocks: [
        { type: 'code', title: 'count.py', code: 'number = 12\nwhile number < 10:\n    print(number)\n    number += 1\nprint("done")', highlight: [1, 2] },
        { type: 'output', text: 'done' },
      ],
      scene: {
        items: [
          l1Editor({ lines: ['number = 12', ...L1_CODE.slice(1)], highlight: 1 }),
          loopGate({ label: 'number < 10', topText: '' }),
          loopBody({ opacity: 0.6 }),
          ...bodyChips(['print(number)', 'number += 1'], { 0: { opacity: 0.6 }, 1: { opacity: 0.6 } }),
          loopExit({ label: 'print("done")' }),
          token('start'),
          l1Num('12'),
          l1Tag(),
          l1Screen([]),
          { id: 'b-skip', type: 'bubble', at: [BODY[0], BODY[1], 0.5], text: 'never entered', offset: [70, -70], size: 13 },
        ],
        links: loopLinks({ true: { kind: 'dashed' } }),
        focus: ['gate', 'exit', 'tok'],
        timeline: {
          tracks: [
            { target: 'editor', do: 'steps', prop: 'highlight', values: [1, 2, 5], at: 0, dur: 2400 },
            { target: 'tok', do: 'move', path: [POS.start, POS.gate], at: 500, dur: 500 },
            { target: 'gate', do: 'steps', prop: 'topText', values: ['', '12 < 10'], at: 0, dur: 1600 },
            ...colorTicks('gate', ['paper', 'rose'], 800),
            { target: 'tok', do: 'move', path: [POS.gate, POS.exit], at: 1700, dur: 600 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['done']], at: 0, dur: 4800 },
            { target: 'b-skip', do: 'show', at: 2600 },
          ],
          duration: 5200,
        },
      },
    },

    /* 4 */
    {
      short: 'Three parts',
      kind: 'how',
      title: 'Initialise, condition, update',
      learn: 2,
      body: [
        'Almost every loop needs three parts. **Initialise** the variable the condition uses, before the loop. Write the **condition** that says when to keep going. **Update** the variable inside the body, so each round moves one step closer to the end.',
        'Leave out any one of the three and the loop will misbehave.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Part', 'In count.py'],
          rows: [['initialise', '`number = 7`'], ['condition', '`number < 10`'], ['update', '`number += 1`']],
        },
      ],
      scene: {
        items: [
          l1Editor({ highlight: 0 }),
          loopGate({ label: 'number < 10', title: '② condition' }),
          loopBody(),
          ...bodyChips(['print(number)', 'number += 1'], { 1: { color: 'accent', title: '③ update' } }),
          loopExit({ label: 'print("done")' }),
          l1Num('7', { title: '① initialise' }),
          l1Tag(),
          l1Screen([]),
        ],
        links: loopLinks(),
        focus: ['num', 'gate', 'stmt1'],
        timeline: {
          tracks: [
            { target: 'editor', do: 'steps', prop: 'highlight', values: [1, 2, 4, 0], at: 200, dur: 4800 },
            { target: 'num', do: 'pulse', at: 300 },
            { target: 'gate', do: 'pulse', at: 1500 },
            { target: 'stmt1', do: 'pulse', at: 2700 },
            { target: 'num', do: 'steps', prop: 'label', values: ['7', '8'], at: 2700, dur: 1200 },
          ],
          duration: 6000,
        },
      },
    },

    /* 5 */
    {
      short: 'Forever',
      kind: 'problem',
      title: 'Forget the update: an infinite loop',
      learn: 3,
      body: [
        'Delete `number += 1` and `number` stays 1 for ever. The condition `1 < 10` is `True` on every check, so the loop **never ends**. This is an **infinite loop**.',
        'Stop a runaway program with **Ctrl + C**. Python then stops with a `KeyboardInterrupt`.',
      ],
      blocks: [
        { type: 'code', title: 'stuck.py', code: 'number = 1\nwhile number < 10:\n    print(number)\nprint("done")   # never reached' },
        { type: 'callout', tone: 'warn', text: 'Before you run a loop, ask: *what changes each round, and why will the condition eventually become False?*' },
      ],
      scene: {
        items: [
          l1Editor({ title: 'stuck.py', lines: ['number = 1', 'while number < 10:', '    print(number)', 'print("done")'], highlight: 0 }),
          loopGate({ label: 'number < 10', topText: '1 < 10', color: 'mint' }),
          loopBody(),
          ...bodyChips(['print(number)']),
          loopExit({ label: 'print("done")', opacity: 0.5 }),
          token('gate', 1),
          l1Num('1'),
          l1Tag(),
          l1Screen([]),
          { id: 'b-loop', type: 'bubble', at: [GATE[0], GATE[1], 0.6], text: 'True… True… True…', offset: [-150, -40], tone: 'accent', size: 13 },
        ],
        links: loopLinks({ false: { kind: 'dashed', label: 'never' } }),
        focus: ['gate', 'tok', 'term', 'num'],
        timeline: {
          tracks: [
            ...tokenTracks(['gate', 0, 'gate', 0, 'gate', 0, 'gate', 0, 'gate'], 1, 560),
            {
              target: 'term',
              do: 'steps',
              prop: 'lines',
              values: [[], ['1'], ['1'], ['1', '1'], ['1', '1'], ['1', '1', '1'], ['1', '1', '1'], ['1', '1', '1', '1'], ['1', '1', '1', '1', '…']],
              at: 0,
              dur: 560 * 9,
            },
            { target: 'gate', do: 'pulse', at: 560 * 2 },
            { target: 'gate', do: 'pulse', at: 560 * 4 },
            { target: 'gate', do: 'pulse', at: 560 * 6 },
          ],
          duration: 560 * 9 + 600,
        },
      },
    },

    /* 6 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Loops with conditions, in short',
      body: [
        'A `while` loop is a gate and a track: check, run the body, come back, check again. Any Boolean expression can be the condition, including ones joined with `and` and `or`.',
      ],
      blocks: [
        {
          type: 'checklist',
          items: [
            'The condition is checked **before** every round',
            'If it starts `False`, the body runs zero times',
            'Initialise → condition → update',
            'No update usually means an infinite loop (stop it with Ctrl + C)',
          ],
        },
        { type: 'code', title: 'a combined condition', code: 'n = 28\nwhile n < 100 and n % 5 != 0:\n    print(n)   # 28 31 34 37\n    n += 3' },
      ],
      scene: {
        items: [
          loopGate({ label: 'n < 100 and n % 5 != 0', w: 3.6, labelSize: 11.5, title: 'condition' }),
          loopBody(),
          ...bodyChips(['print(n)', 'n += 3']),
          loopExit(),
          token('gate'),
          l1Num('28', { at: [9.4, 1.2] }),
          l1Tag({ name: 'n' }),
          l1Screen([], { lines: [] }),
        ],
        links: loopLinks(),
        timeline: {
          tracks: [
            ...tokenTracks(['gate', 0, 1, 'gate', 0, 1, 'gate', 0, 1, 'gate', 0, 1, 'gate', 'exit'], 2, 480),
            ticksToSteps('gate', 'topText', ['28', '28', '28', '31', '31', '31', '34', '34', '34', '37', '37', '37', '40', '40'].map((v) => `n = ${v}`), 480),
            ...colorTicks('gate', [...Array(12).fill('mint'), 'rose', 'rose'], 480),
            ticksToSteps('num', 'label', ['28', '28', '31', '31', '31', '34', '34', '34', '37', '37', '37', '40', '40', '40'], 480),
            ticksToSteps('term', 'lines', [[], ['28'], ['28'], ['28'], ['28', '31'], ['28', '31'], ['28', '31'], ['28', '31', '34'], ['28', '31', '34'], ['28', '31', '34'], ['28', '31', '34', '37'], ['28', '31', '34', '37'], ['28', '31', '34', '37'], ['28', '31', '34', '37']], 480),
          ],
          duration: 480 * 14 + 1500,
        },
      },
    },
  ],
};

/* ═════════════════════════ 2. building-strings ═════════════════════════ */

const strBox = (id, text, at, extra = {}) => ({ id, type: 'box', at, w: Math.max(1.2, text.length * 0.2 + 0.7), d: 1, h: 0.7, color: 'butter', label: text, mono: true, labelSize: 13, sub: 'str', ...extra });

const L2_LOOP = ['row = ""', 'i = 1', 'while i <= 4:', '    row += str(i)', '    i += 1', 'print(row)'];
const L2_OBJS = ['""', '"1"', '"12"', '"123"', '"1234"'];
const L2_X = (k) => -1.2 + k * 2.1;
const L2_TICK = 1050;

const buildingStrings = {
  id: 'building-strings',
  title: 'Building Strings',
  summary: 'Glue strings together with + and +=, repeat them with *, and see why every change creates a brand-new string object.',
  minutes: 7,
  learn: [
    'Concatenate strings with +',
    'Strings are immutable',
    'Build a string piece by piece in a loop',
    'Repeat a string with *',
  ],
  steps: [
    /* 1 */
    {
      short: 'Glue',
      kind: 'concept',
      title: '+ glues two strings into a new one',
      learn: 0,
      body: [
        'Between two strings, `+` means **concatenate**: copy the characters of the left string, then the characters of the right one, into a **new** string.',
        'The two originals are left exactly as they were. `word` is a third name for a third object.',
      ],
      blocks: [
        { type: 'code', title: 'glue.py', code: 'begin = "ex"\nend = "ample"\nword = begin + end\nprint(word)' },
        { type: 'output', text: 'example' },
      ],
      scene: {
        items: [
          strBox('s-ex', '"ex"', [0, 0]),
          strBox('s-ample', '"ample"', [3, 0]),
          strBox('s-word', '"example"', [1.5, 3.6]),
          { id: 'n-begin', type: 'tag', at: [-1.6, -1.6], name: 'begin', to: 's-ex' },
          { id: 'n-end', type: 'tag', at: [4.4, -1.6], name: 'end', to: 's-ample' },
          { id: 'n-word', type: 'tag', at: [-0.8, 5.4], name: 'word', to: 's-word' },
          { id: 'cp1', type: 'chip', at: [0, 0, 0.7], text: 'ex', color: 'butter', size: 'sm' },
          { id: 'cp2', type: 'chip', at: [3, 0, 0.7], text: 'ample', color: 'butter', size: 'sm' },
        ],
        focus: ['s-word', 'cp1', 'cp2'],
        timeline: {
          tracks: [
            { target: 'cp1', do: 'show', at: 400 },
            { target: 'cp2', do: 'show', at: 400 },
            { target: 'cp1', do: 'move', path: [[0, 0, 0.7], [0.4, 1.8, 1.4], [0.9, 3.6, 0.7]], at: 500, dur: 1300 },
            { target: 'cp2', do: 'move', path: [[3, 0, 0.7], [2.6, 1.8, 1.4], [2.1, 3.6, 0.7]], at: 700, dur: 1300 },
            { target: 's-word', do: 'show', at: 2000, dur: 400 },
            { target: 'cp1', do: 'hide', at: 2100 },
            { target: 'cp2', do: 'hide', at: 2100 },
            { target: 'n-word', do: 'show', at: 2600 },
            { target: 's-word', do: 'pulse', at: 2700 },
          ],
          duration: 4600,
        },
      },
    },

    /* 2 */
    {
      short: 'Immutable',
      kind: 'how',
      title: 'Strings never change: += makes a new one',
      learn: 1,
      body: [
        'Strings are **immutable**: once a string object exists, its characters can never change.',
        'So `words += ", prejudice"` cannot stretch the old string. Python builds a **new** object and moves the name `words` onto it — the same names → objects picture from chapter 00. The old string, with no name left, is thrown away.',
      ],
      blocks: [
        { type: 'code', code: 'words = "pride"\nwords += ", prejudice"   # same as: words = words + ", prejudice"' },
        { type: 'callout', tone: 'info', text: '`a += b` is shorthand for `a = a + b`: evaluate the right side (a new object), then rebind the name.' },
      ],
      scene: {
        items: [
          strBox('s-old', '"pride"', [0, 0]),
          strBox('s-new', '"pride, prejudice"', [4.2, 2.2]),
          { id: 'n-words', type: 'tag', at: [-1.8, 3.2], name: 'words', to: 's-old' },
          { id: 'b-gone', type: 'bubble', at: [0, 0, 0.7], text: 'no names left → freed', offset: [-40, -70], size: 13 },
        ],
        focus: ['s-new', 'n-words', 's-old'],
        timeline: {
          tracks: [
            { target: 's-new', do: 'show', at: 700, dur: 500 },
            { target: 'n-words', do: 'steps', prop: 'to', values: ['s-old', 's-new'], at: 0, dur: 3200 },
            { target: 'b-gone', do: 'show', at: 2400 },
            { target: 's-old', do: 'tween', prop: 'opacity', from: 1, to: 0.3, at: 2400, dur: 600 },
          ],
          duration: 5200,
        },
      },
    },

    /* 3 */
    {
      short: 'In a loop',
      kind: 'example',
      title: 'Building a string in a loop',
      learn: 2,
      body: [
        'Adding to a string inside a loop is a common pattern: start **empty**, then add one piece per round.',
        'Watch memory: each `+=` creates a new, longer string and moves the tag `row`. The previous string loses its name and is discarded.',
      ],
      blocks: [
        { type: 'code', title: 'digits.py', code: L2_LOOP.join('\n'), highlight: 4 },
        { type: 'output', text: '1234' },
      ],
      scene: {
        items: [
          { id: 'editor', type: 'code', at: [2.6, -3.6], title: 'digits.py', lines: L2_LOOP, highlight: 1 },
          ...L2_OBJS.map((t, k) => strBox(`o${k}`, t, [L2_X(k), 1.4], { w: 1.5 })),
          { id: 'n-row', type: 'tag', at: [-2.6, 3.6], name: 'row', to: 'o0' },
          { id: 'i-box', type: 'box', at: [10.4, -2.6], w: 1, d: 1, h: 0.7, color: 'mint', label: '1', sub: 'int' },
          { id: 'n-i', type: 'tag', at: [10.4, -0.6], name: 'i', to: 'i-box' },
        ],
        focus: ['n-row', 'o0', 'o1', 'o2', 'o3', 'o4'],
        timeline: {
          tracks: [
            ticksToSteps('editor', 'highlight', [1, 2, 4, 5, 4, 5, 4, 5, 4, 5, 6], L2_TICK / 2),
            ticksToSteps('n-row', 'to', ['o0', 'o0', 'o1', 'o1', 'o2', 'o2', 'o3', 'o3', 'o4', 'o4', 'o4'], L2_TICK / 2),
            ticksToSteps('i-box', 'label', ['1', '1', '1', '2', '2', '3', '3', '4', '4', '5', '5'], L2_TICK / 2),
            ...[1, 2, 3, 4].map((k) => ({ target: `o${k}`, do: 'show', at: (k * 2) * (L2_TICK / 2) - 200 })),
            ...[0, 1, 2, 3].map((k) => ({ target: `o${k}`, do: 'tween', prop: 'opacity', from: 1, to: 0.28, at: (k * 2 + 2) * (L2_TICK / 2), dur: 500 })),
          ],
          duration: 11 * (L2_TICK / 2) + 1600,
        },
      },
    },

    /* 4 */
    {
      short: 'Repeat',
      kind: 'how',
      title: '* repeats a string',
      learn: 3,
      body: [
        'A string times an integer gives the string **repeated** that many times: `"ha" * 3` is `"hahaha"`. Again, the result is a new object.',
        'Repetition is handy for drawing with text, such as padding a line with spaces or making a row of stars.',
      ],
      blocks: [
        { type: 'code', title: 'pyramid.py', code: 'n = 3\nrow = "*"\nwhile n > 0:\n    print(" " * n + row)\n    row += "**"\n    n -= 1' },
        { type: 'terminal', lines: ['   *', '  ***', ' *****'] },
      ],
      scene: {
        items: [
          strBox('s-ha', '"ha"', [-1, 0]),
          { id: 'times', type: 'chip', at: [1.1, 0, 0], text: '* 3', color: 'gray' },
          { id: 'rep', type: 'cells', at: [5, 2.4], values: ['h', 'a', 'h', 'a', 'h', 'a'], color: 'butter', cellW: 0.9, indices: false, reveal: 0 },
          { id: 'rep-l', type: 'label', at: [5, 3.5], text: '"ha" * 3  →  "hahaha"', face: 'top', size: 13, mono: true, anchor: 'middle' },
          { id: 'cp', type: 'chip', at: [-1, 0, 0.7], text: 'ha', color: 'butter', size: 'sm' },
          { id: 'cnt', type: 'chip', at: [1.1, -1.4, 0], text: 'copy 1', color: 'accent', size: 'sm' },
        ],
        focus: ['rep', 'cp'],
        timeline: {
          tracks: [
            { target: 'cp', do: 'show', at: 200 },
            { target: 'cnt', do: 'show', at: 200 },
            ...[0, 1, 2].flatMap((k) => [
              { target: 'cp', do: 'move', path: [[-1, 0, 0.7], [cx(2 * k, 6, 5) + 0.5, 2.4, 0.9]], at: 300 + k * 1100, dur: 700 },
            ]),
            { target: 'rep', do: 'steps', prop: 'reveal', values: [0, 2, 4, 6], at: 0, dur: 4400 },
            { target: 'cnt', do: 'steps', prop: 'text', values: ['copy 1', 'copy 2', 'copy 3'], at: 300, dur: 3300 },
            { target: 'cp', do: 'hide', at: 3400 },
            { target: 'cnt', do: 'hide', at: 3400 },
            { target: 'rep', do: 'pulse', at: 3700 },
          ],
          duration: 5400,
        },
      },
    },

    /* 5 */
    {
      short: 'Proof',
      kind: 'depth',
      title: 'Proof: the object really is new',
      body: [
        'The built-in `id()` returns a number that identifies an object while it lives. Check it before and after `+=`: the number changes, because `words` now names a **different** object.',
        'Copying a growing string every round costs time. For thousands of pieces, collect them in a list and join them once with `"".join(parts)` — you will meet lists in the next chapter.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> words = "pride"', '>>> id(words)', '4381503024', '>>> words += "!"', '>>> id(words)', '4381561712'] },
      ],
      scene: {
        items: [
          strBox('s-old', '"pride"', [0, 0], { title: 'id …3024' }),
          strBox('s-new', '"pride!"', [4.2, 2.2], { title: 'id …1712' }),
          { id: 'n-words', type: 'tag', at: [-1.8, 3.2], name: 'words', to: 's-old', note: 'id …3024' },
        ],
        focus: ['s-new', 's-old', 'n-words'],
        timeline: {
          tracks: [
            { target: 's-new', do: 'show', at: 1200, dur: 500 },
            { target: 'n-words', do: 'steps', prop: 'to', values: ['s-old', 's-new'], at: 0, dur: 3600 },
            { target: 'n-words', do: 'steps', prop: 'note', values: ['id …3024', 'id …1712'], at: 0, dur: 3600 },
            { target: 's-old', do: 'tween', prop: 'opacity', from: 1, to: 0.3, at: 2600, dur: 600 },
          ],
          duration: 5200,
        },
      },
    },

    /* 6 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Building strings, in short',
      body: [
        'Every string operation that seems to "change" a string actually **creates a new one** and, if you assign it, moves a name onto it.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Expression', 'Result'],
          rows: [['`"ex" + "ample"`', '`"example"`'], ['`"ha" * 3`', '`"hahaha"`'], ['`s += "!"`', 'new string, `s` rebound']],
        },
        { type: 'checklist', items: ['`+` concatenates, `*` repeats', 'Strings are **immutable**', 'Start with `""` and add a piece per round'] },
      ],
      scene: {
        items: [
          ...L2_OBJS.map((t, k) => strBox(`o${k}`, t, [L2_X(k), 1.4], { opacity: k === 4 ? 1 : 0.28, w: 1.5 })),
          { id: 'n-row', type: 'tag', at: [-2.6, 3.6], name: 'row', to: 'o4' },
        ],
        timeline: {
          tracks: [
            ticksToSteps('n-row', 'to', ['o0', 'o1', 'o2', 'o3', 'o4'], 600),
            ...[0, 1, 2, 3, 4].map((k) => ({ target: `o${k}`, do: 'pulse', at: k * 600 })),
          ],
          duration: 4600,
        },
      },
    },
  ],
};

/* ═════════════════════════ 3. string-indexing ═════════════════════════ */

const L3_S = 'Hi Ada!';
const L3_N = L3_S.length;
const L3_VALUES = [...L3_S].map((c) => (c === ' ' ? '␣' : c));
const L3_ROW = [0, 0];
const l3Cells = (extra = {}) => ({ id: 's', type: 'cells', at: L3_ROW, values: L3_VALUES, cellW: 0.9, color: 'butter', fontSize: 15, ...extra });
const l3Tag = (extra = {}) => ({ id: 'n-s', type: 'tag', at: [-4.9, 0.3], name: 's', toPoint: [cx(0, L3_N) - 0.5, L3_ROW[1], 0.3], ...extra });
const l3Neg = (opacity = 1) =>
  [...L3_S].map((_, i) => ({ id: `neg${i}`, type: 'label', at: [cx(i, L3_N), L3_ROW[1] - 1.0], text: String(i - L3_N), face: 'top', size: 12, mono: true, anchor: 'middle', color: 'rose', opacity }));
const CUR_Y = L3_ROW[1] - 2.0;
const cur = (i, extra = {}) => ({ id: 'cur', type: 'chip', at: [cx(i, L3_N), CUR_Y, 0], text: `s[${i}]`, color: 'accent', size: 'sm', layer: 5, ...extra });
const curPath = (from, to) => [[cx(from, L3_N), CUR_Y, 0], [cx(to, L3_N), CUR_Y, 0]];
const resultChip = (text, extra = {}) => ({ id: 'res', type: 'chip', at: [6.4, -1.0, 0], text, color: 'butter', size: 'lg', title: 'value', ...extra });
const charOf = (i) => `'${L3_S.at(i)}'`;

const stringIndexing = {
  id: 'string-indexing',
  title: 'Length and Indexing',
  summary: 'A string is a row of characters. len counts them, an index picks one out, and stepping past the end gives an IndexError.',
  minutes: 8,
  learn: ['len() counts every character', 'Indices start at 0 and end at len - 1', 'Negative indices count from the end', 'Why IndexError happens'],
  steps: [
    /* 1 */
    {
      short: 'Length',
      kind: 'concept',
      title: 'len() counts every character',
      learn: 0,
      body: [
        'Picture a string as a **row of cells**, one character per cell. `len(s)` returns how many cells there are.',
        'Every character counts — letters, punctuation and **spaces** too. `"Hi Ada!"` has 7 characters. (We draw the space as `␣` so you can see it.)',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> s = "Hi Ada!"', '>>> len(s)', '7', '>>> len("")', '0'] }],
      scene: {
        items: [
          l3Cells({ indices: false, reveal: 0 }),
          l3Tag(),
          { id: 'res', type: 'chip', at: [6.4, -1.0, 0], text: 'len(s) = 0', color: 'mint', size: 'lg', title: 'value' },
        ],
        focus: ['s', 'res'],
        timeline: {
          tracks: [
            { target: 's', do: 'tween', prop: 'reveal', from: 0, to: 7, at: 300, dur: 2800, ease: 'linear' },
            { target: 'res', do: 'count', from: 0, to: 7, format: 'len(s) = {n}', at: 300, dur: 2800, ease: 'linear' },
            { target: 'res', do: 'pulse', at: 3300 },
          ],
          duration: 4800,
        },
      },
    },

    /* 2 */
    {
      short: 'Index',
      kind: 'how',
      title: 'An index picks one character',
      learn: 1,
      body: [
        'Square brackets select one character by its position, its **index**. Counting starts at **0**, so `s[0]` is the first character and `s[1]` the second.',
        'The result is itself a string, one character long.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> s[0]', "'H'", '>>> s[3]', "'A'", '>>> s[2]', "' '"] }],
      scene: {
        items: [l3Cells({ highlight: 0 }), l3Tag(), cur(0), resultChip("'H'")],
        focus: ['s', 'cur', 'res'],
        timeline: {
          tracks: [
            ...[1, 2, 3, 4, 5, 6].map((i) => ({ target: 'cur', do: 'move', path: curPath(i - 1, i), at: i * 750, dur: 400 })),
            ticksToSteps('cur', 'text', [0, 1, 2, 3, 4, 5, 6].map((i) => `s[${i}]`), 750, 200),
            ticksToSteps('s', 'highlight', [0, 1, 2, 3, 4, 5, 6], 750, 200),
            ticksToSteps('res', 'text', [0, 1, 2, 3, 4, 5, 6].map(charOf), 750, 200),
          ],
          duration: 750 * 7 + 1500,
        },
      },
    },

    /* 3 */
    {
      short: 'Last',
      kind: 'how',
      title: 'The last index is len(s) - 1',
      body: [
        'Because counting starts at 0, a string of length 7 has indices **0 to 6**. The last character is always at `len(s) - 1`.',
        'This *off by one* is the most common indexing mistake. Say it out loud: length 7, last index 6.',
      ],
      blocks: [{ type: 'formula', text: 'last = s[len(s) - 1]   # s[6] → "!"' }],
      scene: {
        items: [
          l3Cells({ highlight: 6 }),
          l3Tag(),
          cur(6, { text: 's[len(s) - 1]' }),
          resultChip("'!'"),
        ],
        focus: ['s', 'cur', 'res'],
        timeline: {
          tracks: [
            { target: 's', do: 'steps', prop: 'highlight', values: [[0], [0, 6], 6], at: 200, dur: 2400 },
            { target: 'cur', do: 'pulse', at: 2700 },
            { target: 'res', do: 'pulse', at: 2900 },
          ],
          duration: 4600,
        },
      },
    },

    /* 4 */
    {
      short: 'Negative',
      kind: 'how',
      title: 'Negative indices count from the end',
      learn: 2,
      body: [
        'Python also numbers the cells from the right: `s[-1]` is the **last** character, `s[-2]` the one before it, down to `s[-7]`, the first.',
        'Each cell has two names: `s[6]` and `s[-1]` are the same cell. In general `s[-k]` means `s[len(s) - k]`.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> s[-1]', "'!'", '>>> s[-3]', "'d'", '>>> s[-7]', "'H'"] }],
      scene: {
        items: [l3Cells({ highlight: 6 }), ...l3Neg(), l3Tag(), cur(6, { text: 's[-1]', color: 'rose' }), resultChip("'!'")],
        focus: ['s', 'cur', 'res', ...[...L3_S].map((_, i) => `neg${i}`)],
        timeline: {
          tracks: [
            ...[...L3_S].map((_, i) => ({ target: `neg${i}`, do: 'show', at: 100 + (6 - i) * 120 })),
            ...[5, 4, 3, 2, 1, 0].map((i, k) => ({ target: 'cur', do: 'move', path: curPath(i + 1, i), at: 1000 + (k + 1) * 700, dur: 380 })),
            ticksToSteps('cur', 'text', [6, 5, 4, 3, 2, 1, 0].map((i) => `s[${i - L3_N}]`), 700, 1200),
            ticksToSteps('s', 'highlight', [6, 5, 4, 3, 2, 1, 0], 700, 1200),
            ticksToSteps('res', 'text', [6, 5, 4, 3, 2, 1, 0].map(charOf), 700, 1200),
          ],
          duration: 1200 + 700 * 7 + 1400,
        },
      },
    },

    /* 5 */
    {
      short: 'Walk it',
      kind: 'example',
      title: 'Walking a string with a loop',
      body: [
        'Combine indexing with a `while` loop to visit every character. The index `i` runs from 0 while `i < len(s)` — exactly the valid indices.',
        'The condition uses `<`, not `<=`: when `i` reaches 7, the loop stops before `s[7]` is ever touched.',
      ],
      blocks: [{ type: 'code', title: 'walk.py', code: 's = "Hi Ada!"\ni = 0\nwhile i < len(s):\n    print(s[i])\n    i += 1' }],
      scene: {
        items: [
          l3Cells({ highlight: 0 }),
          l3Tag(),
          cur(0, { text: 'i = 0' }),
          { id: 'term', type: 'screen', at: [6.4, -2.6], w: 2.6, rows: 8, lineH: 0.42, lines: [], title: 'Output' },
        ],
        focus: ['s', 'cur', 'term'],
        timeline: {
          tracks: [
            ...[1, 2, 3, 4, 5, 6].map((i) => ({ target: 'cur', do: 'move', path: curPath(i - 1, i), at: i * 700, dur: 380 })),
            ticksToSteps('cur', 'text', [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `i = ${i}`), 700, 200),
            { target: 'cur', do: 'tween', prop: 'color', from: 'accent', to: 'gray', at: 200 + 7 * 700, dur: 200 },
            ticksToSteps('s', 'highlight', [0, 1, 2, 3, 4, 5, 6, []], 700, 200),
            ticksToSteps('term', 'lines', [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [...L3_S].slice(0, k + 1).slice(0, Math.min(k + 1, 7)).map((c) => (c === ' ' ? ' ' : c))), 700, 200),
          ],
          duration: 200 + 8 * 700 + 1400,
        },
      },
    },

    /* 6 */
    {
      short: 'IndexError',
      kind: 'problem',
      title: 'One step too far: IndexError',
      learn: 3,
      body: [
        'Ask for an index that has no cell and Python stops with an **IndexError**. For our 7-character string, `s[7]` is already past the end — and so is `s[-8]` on the other side.',
        'Usual causes: using `<=` instead of `<` in a loop, or forgetting that the last index is `len(s) - 1`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> s[7]', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', 'IndexError: string index out of range'] },
      ],
      scene: {
        items: [
          l3Cells({ highlight: 6 }),
          ...l3Neg(0.55),
          l3Tag(),
          { id: 'ghost', type: 'box', at: [cx(7, L3_N), L3_ROW[1]], w: 0.9, d: 0.9, h: 0.32, color: 'rose', label: '' },
          cur(6, { text: 's[6]' }),
          resultChip("'!'"),
          { id: 'b-err', type: 'bubble', at: [cx(7, L3_N), L3_ROW[1], 0.4], text: 'IndexError:\nstring index out of range', tone: 'dark', offset: [60, 90], size: 13 },
        ],
        focus: ['cur', 'ghost', 'res'],
        timeline: {
          tracks: [
            { target: 'cur', do: 'move', path: curPath(6, 7), at: 1000, dur: 500 },
            { target: 'cur', do: 'steps', prop: 'text', values: ['s[6]', 's[7]'], at: 0, dur: 2000 },
            { target: 'cur', do: 'tween', prop: 'color', from: 'accent', to: 'rose', at: 1500, dur: 200 },
            { target: 'ghost', do: 'show', at: 1400, dur: 300 },
            { target: 'ghost', do: 'blink', at: 1600, times: 2 },
            { target: 'res', do: 'steps', prop: 'text', values: ["'!'", '???'], at: 0, dur: 3200 },
            { target: 'res', do: 'tween', prop: 'color', from: 'butter', to: 'rose', at: 1600, dur: 200 },
            { target: 'b-err', do: 'show', at: 1800 },
          ],
          duration: 5200,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Length and indexing, in short',
      body: ['A string is a row of numbered cells. Two numbering schemes point at the same cells: from the left starting at 0, from the right starting at -1.'],
      blocks: [
        { type: 'table', head: ['Expression', 'Value for "Hi Ada!"'], rows: [['`len(s)`', '`7`'], ['`s[0]`', "`'H'`"], ['`s[len(s) - 1]`', "`'!'`"], ['`s[-1]`', "`'!'`"], ['`s[7]`', '`IndexError`']] },
        { type: 'checklist', items: ['Valid indices: `0 … len(s) - 1`', 'or `-len(s) … -1`', 'Loop with `while i < len(s)`'] },
      ],
      scene: {
        items: [l3Cells({ highlight: [0, 6] }), ...l3Neg(), l3Tag(), resultChip('len(s) = 7', { color: 'mint' })],
        timeline: {
          tracks: [{ target: 's', do: 'steps', prop: 'highlight', values: [[0, 6], [1, 5], [2, 4], [3], [0, 6]], at: 300, dur: 4000 }],
          duration: 5200,
        },
      },
    },
  ],
};

/* ═════════════════════════ 4. slices-search ═════════════════════════ */

const L4_S = 'pineapple';
const L4_N = L4_S.length;
const bx = (k) => cx(k, L4_N) - 0.5; // x of boundary line k (between cell k-1 and cell k)
const l4Cells = (extra = {}) => ({ id: 's', type: 'cells', at: [0, 0], values: [...L4_S], cellW: 0.9, color: 'butter', fontSize: 15, indices: false, ...extra });
const l4Bounds = () =>
  Array.from({ length: L4_N + 1 }, (_, k) => ({ id: `b${k}`, type: 'label', at: [bx(k), 0.95], text: String(k), face: 'top', size: 12, mono: true, anchor: 'middle' }));
const l4Tag = () => ({ id: 'n-s', type: 'tag', at: [-6.4, 0.2], name: 's', toPoint: [bx(0), 0, 0.3] });
/** The slice bracket: a flat zone covering boundary a … boundary b. */
const winAt = (a, b) => [(bx(a) + bx(b)) / 2, 0, 0];
const winW = (a, b) => Math.max(0.2, b - a + 0.1);
const win = (a, b, extra = {}) => ({ id: 'win', type: 'zone', at: winAt(a, b), w: winW(a, b), d: 1.7, r: 0.25, color: 'accent', dashed: false, fill: 0.32, ...extra });
/** Tracks that slide/stretch the bracket from slice (a0, b0) to (a1, b1). */
const winMove = (a0, b0, a1, b1, at, dur = 600) => [
  { target: 'win', do: 'tween', prop: 'at', from: winAt(a0, b0), to: winAt(a1, b1), at, dur },
  { target: 'win', do: 'tween', prop: 'w', from: winW(a0, b0), to: winW(a1, b1), at, dur },
];
const range = (a, b, step = 1) => {
  const out = [];
  for (let i = a; step > 0 ? i < b : i > b; i += step) out.push(i);
  return out;
};
const l4Res = (text, extra = {}) => ({ id: 'res', type: 'chip', at: [7.2, 0.6, 0], text, color: 'butter', size: 'lg', title: 'result', ...extra });
const l4Expr = (text, extra = {}) => ({ id: 'expr', type: 'chip', at: [7.2, -1.6, 0], text, color: 'paper', size: 'md', ...extra });
const q = (t) => `'${t}'`;

const slicesSearch = {
  id: 'slices-search',
  title: 'Slices and Searching',
  summary: 'Cut a piece out of a string with s[start:stop:step], and ask whether, and where, a substring appears with in and find.',
  minutes: 9,
  learn: ['Slice with s[start:stop]', 'Leave out start or stop, add a step', 'Test for a substring with in', 'Find its position with find()'],
  steps: [
    /* 1 */
    {
      short: 'Slice',
      kind: 'concept',
      title: 'A slice copies out a piece',
      learn: 0,
      body: [
        'A **slice** `s[start:stop]` gives a new string made of the characters from index `start` up to, but **not including**, index `stop`.',
        'Picture the indices as **lines between the characters**. A slice takes everything between line `start` and line `stop`.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> s = "pineapple"', '>>> s[0:4]', "'pine'"] }],
      scene: {
        items: [l4Cells({ highlight: range(0, 4) }), ...l4Bounds(), l4Tag(), win(0, 4), l4Expr('s[0:4]'), l4Res(q('pine'))],
        focus: ['win', 's', 'res', 'b0', 'b4'],
        timeline: {
          tracks: [
            ...winMove(0, 0, 0, 4, 400, 1400),
            { target: 's', do: 'steps', prop: 'highlight', values: [[], [0], [0, 1], [0, 1, 2], [0, 1, 2, 3]], at: 400, dur: 1500 },
            { target: 'res', do: 'steps', prop: 'text', values: ["''", "'p'", "'pi'", "'pin'", "'pine'"], at: 400, dur: 1500 },
            { target: 'res', do: 'pulse', at: 2200 },
          ],
          duration: 4200,
        },
      },
    },

    /* 2 */
    {
      short: 'Stop is out',
      kind: 'how',
      title: 'Start is included, stop is not',
      body: [
        'The character **at** `start` is in the slice; the character at `stop` is **left out**. Mathematicians call this a **half-open** interval.',
        'A handy consequence: the slice has exactly `stop - start` characters, and `s[:k] + s[k:]` gives back the whole string.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> s[4:9]', "'apple'", '>>> s[2:5]', "'nea'"] },
        { type: 'formula', text: 'len(s[start:stop]) == stop - start' },
      ],
      scene: {
        items: [l4Cells({ highlight: range(0, 4) }), ...l4Bounds(), l4Tag(), win(0, 4), l4Expr('s[0:4]'), l4Res(q('pine'))],
        focus: ['win', 's', 'res', 'expr'],
        timeline: {
          tracks: [
            ...winMove(0, 4, 4, 9, 600),
            ...winMove(4, 9, 2, 5, 3000),
            { target: 's', do: 'steps', prop: 'highlight', values: [range(0, 4), range(4, 9), range(2, 5)], at: 0, dur: 4800 - 1200 + 600 },
            { target: 'expr', do: 'steps', prop: 'text', values: ['s[0:4]', 's[4:9]', 's[2:5]'], at: 0, dur: 4200 },
            { target: 'res', do: 'steps', prop: 'text', values: [q('pine'), q('apple'), q('nea')], at: 0, dur: 4200 },
            { target: 'b4', do: 'pulse', at: 1300 },
            { target: 'b9', do: 'pulse', at: 1300 },
            { target: 'b2', do: 'pulse', at: 3700 },
            { target: 'b5', do: 'pulse', at: 3700 },
          ],
          duration: 5600,
        },
      },
    },

    /* 3 */
    {
      short: 'Defaults',
      kind: 'how',
      title: 'Leave out start or stop',
      learn: 1,
      body: [
        'Omit `start` and the slice begins at the **beginning**; omit `stop` and it runs to the **end**. `s[:]` copies everything.',
        'Slices are forgiving: a `stop` past the end is simply clipped, so `s[4:100]` is `\'apple\'` — no `IndexError`.',
      ],
      blocks: [{ type: 'table', head: ['Slice', 'Same as', 'Value'], rows: [['`s[:4]`', '`s[0:4]`', "`'pine'`"], ['`s[4:]`', '`s[4:len(s)]`', "`'apple'`"], ['`s[:]`', '`s[0:len(s)]`', "`'pineapple'`"]] }],
      scene: {
        items: [l4Cells({ highlight: range(0, 4) }), ...l4Bounds(), l4Tag(), win(0, 4), l4Expr('s[:4]'), l4Res(q('pine'))],
        focus: ['win', 's', 'res', 'expr'],
        timeline: {
          tracks: [
            ...winMove(0, 4, 4, 9, 1300),
            ...winMove(4, 9, 0, 9, 2900),
            { target: 's', do: 'steps', prop: 'highlight', values: [range(0, 4), range(4, 9), range(0, 9)], at: 700, dur: 4800 },
            { target: 'expr', do: 'steps', prop: 'text', values: ['s[:4]', 's[4:]', 's[:]'], at: 700, dur: 4800 },
            { target: 'res', do: 'steps', prop: 'text', values: [q('pine'), q('apple'), q('pineapple')], at: 700, dur: 4800 },
          ],
          duration: 6200,
        },
      },
    },

    /* 4 */
    {
      short: 'Step',
      kind: 'how',
      title: 'A third number sets the step',
      body: [
        '`s[start:stop:step]` takes every `step`-th character. `s[::2]` keeps indices 0, 2, 4, 6, 8.',
        'A **negative step** walks backwards, so `s[::-1]` is the classic one-liner for reversing a string.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> s[::2]', "'pnape'", '>>> s[::-1]', "'elppaenip'"] }],
      scene: {
        items: [l4Cells({ highlight: [] }), ...l4Bounds(), l4Tag(), win(0, 9, { fill: 0.08 }), l4Expr('s[::2]'), l4Res("''")],
        focus: ['s', 'res', 'expr'],
        timeline: {
          tracks: [
            { target: 's', do: 'steps', prop: 'highlight', values: [0, 2, 4, 6, 8].map((_, k) => [0, 2, 4, 6, 8].slice(0, k + 1)), at: 300, dur: 2500 },
            { target: 'res', do: 'steps', prop: 'text', values: ['p', 'pn', 'pna', 'pnap', 'pnape'].map(q), at: 300, dur: 2500 },
            { target: 'expr', do: 'steps', prop: 'text', values: ['s[::2]', 's[::-1]'], at: 0, dur: 7000 },
            { target: 's', do: 'steps', prop: 'highlight', values: range(8, -1, -1).map((i) => i), at: 3800, dur: 3600 },
            { target: 'res', do: 'steps', prop: 'text', values: range(1, 10).map((k) => q([...L4_S].reverse().join('').slice(0, k))), at: 3800, dur: 3600 },
          ],
          duration: 8800,
        },
      },
    },

    /* 5 */
    {
      short: 'in',
      kind: 'how',
      title: 'in asks: is it in there?',
      learn: 2,
      body: [
        '`a in s` is `True` when the string `a` appears somewhere inside `s` as a **substring** — the characters together and in order.',
        'Think of a window the size of `a` sliding along `s` until the characters match. If no position matches, the answer is `False`.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> "app" in s', 'True', '>>> "pa" in s', 'False', '>>> "P" in s', 'False   # case matters'] }],
      scene: {
        items: [l4Cells({ highlight: [] }), ...l4Bounds(), l4Tag(), win(0, 3, { color: 'rose' }), l4Expr('"app" in s'), l4Res('…', { color: 'gray' })],
        focus: ['win', 'res', 'expr'],
        timeline: {
          tracks: [
            ...[1, 2, 3, 4].flatMap((k) => winMove(k - 1, k + 2, k, k + 3, k * 650, 350)),
            { target: 'win', do: 'tween', prop: 'color', from: 'rose', to: 'mint', at: 4 * 650 + 350, dur: 200 },
            { target: 's', do: 'steps', prop: 'highlight', values: [[], [4, 5, 6]], at: 4 * 650 + 350, dur: 400 },
            { target: 'res', do: 'steps', prop: 'text', values: ['…', 'True'], at: 4 * 650 + 350, dur: 400 },
            { target: 'res', do: 'tween', prop: 'color', from: 'gray', to: 'mint', at: 4 * 650 + 350, dur: 200 },
            { target: 'res', do: 'pulse', at: 3300 },
          ],
          duration: 5200,
        },
      },
    },

    /* 6 */
    {
      short: 'find',
      kind: 'how',
      title: 'find() asks: where is it?',
      learn: 3,
      body: [
        '`in` only says *yes* or *no*. The string method `s.find(a)` returns the **index where `a` first starts**, or **-1** if it is not there.',
        'Always check for -1 before using the result as an index: -1 is a valid index too (the last character), so a missed search can quietly pick the wrong character.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> s.find("apple")', '4', '>>> s.find("p")', '0', '>>> s.find("x")', '-1'] },
        { type: 'callout', tone: 'warn', text: '`s[s.find("x")]` does not fail — it silently returns `s[-1]`, the last character.' },
      ],
      scene: {
        items: [l4Cells({ highlight: [] }), ...l4Bounds(), l4Tag(), win(0, 5, { color: 'rose' }), l4Expr('s.find("apple")'), l4Res('…', { color: 'gray' })],
        focus: ['win', 'res', 'expr', 'b4'],
        timeline: {
          tracks: [
            ...[1, 2, 3, 4].flatMap((k) => winMove(k - 1, k + 4, k, k + 5, k * 650, 350)),
            { target: 'win', do: 'tween', prop: 'color', from: 'rose', to: 'mint', at: 3000, dur: 200 },
            { target: 's', do: 'steps', prop: 'highlight', values: [[], [4]], at: 3000, dur: 400 },
            { target: 'res', do: 'steps', prop: 'text', values: ['…', '4'], at: 3000, dur: 400 },
            { target: 'res', do: 'tween', prop: 'color', from: 'gray', to: 'mint', at: 3000, dur: 200 },
            { target: 'b4', do: 'pulse', at: 3300 },
            { target: 'res', do: 'pulse', at: 3500 },
          ],
          duration: 5400,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Slices and searching, in short',
      body: ['Slices cut pieces out of a string, `in` and `find` look inside it. None of them changes `s` — every slice is a **new** string.'],
      blocks: [
        { type: 'table', head: ['Expression', 'Value'], rows: [['`s[0:4]`', "`'pine'`"], ['`s[4:]`', "`'apple'`"], ['`s[::-1]`', "`'elppaenip'`"], ['`"app" in s`', '`True`'], ['`s.find("apple")`', '`4`'], ['`s.find("x")`', '`-1`']] },
        { type: 'checklist', items: ['`start` included, `stop` excluded', 'Omitted start → 0, omitted stop → end', '`find` returns -1 when there is no match'] },
      ],
      scene: {
        items: [l4Cells({ highlight: range(4, 9) }), ...l4Bounds(), l4Tag(), win(4, 9), l4Expr('s[4:]'), l4Res(q('apple'))],
        timeline: {
          tracks: [
            ...winMove(4, 9, 0, 4, 1200),
            ...winMove(0, 4, 4, 9, 3200),
            { target: 's', do: 'steps', prop: 'highlight', values: [range(4, 9), range(0, 4), range(4, 9)], at: 0, dur: 5400 },
            { target: 'expr', do: 'steps', prop: 'text', values: ['s[4:]', 's[:4]', 's[4:]'], at: 0, dur: 5400 },
            { target: 'res', do: 'steps', prop: 'text', values: [q('apple'), q('pine'), q('apple')], at: 0, dur: 5400 },
          ],
          duration: 6000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 5. break-continue ═════════════════════════ */

const L5_TICK = 640;
const BREAK_CODE = ['total = 0', 'while True:', '    n = int(input("Number: "))', '    if n == -1:', '        break', '    total += n', 'print(total)'];
const CONT_CODE = ['total = 0', 'while True:', '    n = int(input("Number: "))', '    if n == -1:', '        break', '    if n >= 10:', '        continue', '    total += n', 'print(total)'];
const l5Total = (label = '0', extra = {}) => ({ id: 'total', type: 'box', at: [9.6, 2.2], w: 1.1, d: 1.1, h: 0.8, color: 'mint', label, sub: 'int', ...extra });
const l5Tag = () => ({ id: 'n-total', type: 'tag', at: [9.6, 4.4], lift: 70, name: 'total', to: 'total' });
const l5Screen = (lines = [], extra = {}) => ({ id: 'term', type: 'screen', at: [9.4, -2.4], w: 3.4, rows: 6, lineH: 0.44, lines, title: 'Terminal', ...extra });
const breakLink = (extra = {}) => ({ id: 'l-break', from: [BODY[0] - 1.8, BODY[1] + 1.6], to: 'exit', kind: 'dashed', route: 'yx', arrow: true, color: 'accent', label: 'break', ...extra });
const l5Gate = (extra = {}) => loopGate({ label: 'True', color: 'mint', title: 'while True', ...extra });

/* trace of the break version: inputs 2, 4, -1 */
const B_RUN = [
  { pos: 'start', total: '0', out: [] },
  { pos: 'gate', total: '0', out: [] },
  { pos: 0, total: '0', out: ['Number: 2'] },
  { pos: 1, total: '0', out: ['Number: 2'] },
  { pos: 2, total: '2', out: ['Number: 2'] },
  { pos: 'gate', total: '2', out: ['Number: 2'] },
  { pos: 0, total: '2', out: ['Number: 2', 'Number: 4'] },
  { pos: 1, total: '2', out: ['Number: 2', 'Number: 4'] },
  { pos: 2, total: '6', out: ['Number: 2', 'Number: 4'] },
  { pos: 'gate', total: '6', out: ['Number: 2', 'Number: 4'] },
  { pos: 0, total: '6', out: ['Number: 2', 'Number: 4', 'Number: -1'] },
  { pos: 1, total: '6', out: ['Number: 2', 'Number: 4', 'Number: -1'] },
  { pos: 'exit', total: '6', out: ['Number: 2', 'Number: 4', 'Number: -1', '6'] },
];
const B_CHIPS = ['n = int(input())', 'if n == -1: break', 'total += n'];

/* trace of the continue version: inputs 4, 99, 5, -1 */
const C_IN = ['Number: 4', 'Number: 99', 'Number: 5', 'Number: -1'];
const C_RUN = [
  { pos: 'start', total: '0', o: 0 },
  { pos: 'gate', total: '0', o: 0 },
  { pos: 0, total: '0', o: 1 },
  { pos: 1, total: '0', o: 1 },
  { pos: 2, total: '0', o: 1 },
  { pos: 3, total: '4', o: 1 },
  { pos: 'gate', total: '4', o: 1 },
  { pos: 0, total: '4', o: 2 },
  { pos: 1, total: '4', o: 2 },
  { pos: 2, total: '4', o: 2, skip: true },
  { pos: 'gate', total: '4', o: 2 },
  { pos: 0, total: '4', o: 3 },
  { pos: 1, total: '4', o: 3 },
  { pos: 2, total: '4', o: 3 },
  { pos: 3, total: '9', o: 3 },
  { pos: 'gate', total: '9', o: 3 },
  { pos: 0, total: '9', o: 4 },
  { pos: 1, total: '9', o: 4 },
  { pos: 'exit', total: '9', o: 4, end: true },
];
const C_CHIPS = ['n = int(input())', 'if n == -1: break', 'if n >= 10: continue', 'total += n'];

const breakContinue = {
  id: 'break-continue',
  title: 'break and continue',
  summary: 'Two statements that change a loop’s path: break jumps out of the loop at once, continue jumps straight back to the condition.',
  minutes: 8,
  learn: ['Why while True needs a break', 'break exits the loop immediately', 'continue skips to the next round', 'break vs. a loop condition'],
  steps: [
    /* 1 */
    {
      short: 'Way out',
      kind: 'concept',
      title: 'while True needs a way out',
      learn: 0,
      body: [
        'Sometimes you only find out **inside** the body that it is time to stop — for example, when the user types a special value. Then `while True:` is a natural loop: its condition can never become `False`.',
        'The way out is **break**: it leaves the loop **immediately**, from wherever it stands in the body.',
      ],
      blocks: [{ type: 'code', code: 'while True:\n    ...\n    if <time to stop>:\n        break\n    ...' }],
      scene: {
        items: [l5Gate({ topText: 'True' }), loopBody(), ...bodyChips(B_CHIPS), loopExit(), token('gate', 3)],
        links: [...loopLinks({ false: { kind: 'dashed', label: 'never', opacity: 0.5 } }), breakLink()],
        focus: ['gate', 'tok', 'stmt1', 'exit'],
        timeline: {
          tracks: [
            ...tokenTracks(['gate', 0, 1, 2, 'gate', 0, 1, 'exit', 'exit'], 3, 620),
            { target: 'stmt1', do: 'pulse', at: 620 * 6 },
            { target: 'exit', do: 'pulse', at: 620 * 7 + 100 },
          ],
          duration: 620 * 9 + 1200,
        },
      },
    },

    /* 2 */
    {
      short: 'Trace break',
      kind: 'example',
      title: 'break jumps straight out',
      learn: 1,
      body: [
        'This program adds up numbers until the user types **-1**. The inputs 2 and 4 each go round the whole body.',
        'On -1, `break` fires. The rest of the body — `total += n` — is **skipped**, the condition is not checked again, and execution continues after the loop.',
      ],
      blocks: [
        { type: 'code', title: 'sum.py', code: BREAK_CODE.join('\n'), highlight: 5 },
        { type: 'terminal', lines: ['Number: 2', 'Number: 4', 'Number: -1', '6'] },
      ],
      scene: {
        items: [l5Gate({ topText: 'True' }), loopBody(), ...bodyChips(B_CHIPS), loopExit({ label: 'print(total)' }), token('start', 3), l5Total('0'), l5Tag(), l5Screen([])],
        links: [...loopLinks({ false: { kind: 'dashed', label: 'never', opacity: 0.5 } }), breakLink()],
        focus: ['tok', 'total', 'term', 'stmt1'],
        timeline: {
          tracks: [
            ...tokenTracks(B_RUN.map((r) => r.pos), 3, L5_TICK),
            ticksToSteps('total', 'label', B_RUN.map((r) => r.total), L5_TICK),
            ticksToSteps('term', 'lines', B_RUN.map((r) => r.out), L5_TICK),
            { target: 'total', do: 'pulse', at: 4 * L5_TICK },
            { target: 'total', do: 'pulse', at: 8 * L5_TICK },
            { target: 'stmt1', do: 'pulse', at: 11 * L5_TICK },
          ],
          duration: L5_TICK * B_RUN.length + 1600,
        },
      },
    },

    /* 3 */
    {
      short: 'Or not',
      kind: 'tradeoff',
      title: 'break or a loop condition?',
      learn: 3,
      body: [
        'The same program can be written without `break`, by putting the test in the loop condition. Then `n` must be given a starting value, and the test `-1` appears **twice**.',
        'Both are correct. Prefer whichever reads more clearly; with `break`, the stopping rule sits right where the decision is made.',
      ],
      blocks: [
        { type: 'code', title: 'with break', code: 'total = 0\nwhile True:\n    n = int(input("Number: "))\n    if n == -1:\n        break\n    total += n' },
        { type: 'code', title: 'with a condition', code: 'total = 0\nn = 0\nwhile n != -1:\n    n = int(input("Number: "))\n    if n != -1:\n        total += n' },
      ],
      scene: {
        items: [
          loopGate({ label: 'n != -1', title: 'while n != -1', color: 'paper' }),
          loopBody(),
          ...bodyChips(['n = int(input())', 'if n != -1: total += n']),
          loopExit({ label: 'print(total)' }),
          token('gate', 2),
          l5Total('0'),
          l5Tag(),
        ],
        links: loopLinks(),
        focus: ['gate', 'stmt1', 'tok'],
        timeline: {
          tracks: [
            ...tokenTracks(['gate', 0, 1, 'gate', 0, 1, 'gate', 0, 1, 'gate', 'exit'], 2, 560),
            ...colorTicks('gate', ['mint', 'mint', 'mint', 'mint', 'mint', 'mint', 'mint', 'mint', 'mint', 'rose', 'rose'], 560),
            ticksToSteps('gate', 'topText', ['0', '0', '0', '2', '2', '2', '4', '4', '4', '-1', '-1'].map((v) => `n = ${v}`), 560),
            ticksToSteps('total', 'label', ['0', '0', '2', '2', '2', '6', '6', '6', '6', '6', '6'], 560),
            { target: 'stmt1', do: 'pulse', at: 560 * 8 },
          ],
          duration: 560 * 11 + 1400,
        },
      },
    },

    /* 4 */
    {
      short: 'continue',
      kind: 'how',
      title: 'continue skips to the next round',
      learn: 2,
      body: [
        '`continue` abandons the **rest of this round** and jumps straight back to the loop condition. The loop itself keeps going.',
        'Here numbers of 10 or more are ignored: for 99, `continue` sends execution back before `total += n` can run. Inputs 4, 99, 5, -1 give a total of 9.',
      ],
      blocks: [
        { type: 'code', title: 'small_sum.py', code: CONT_CODE.join('\n'), highlight: 7 },
        { type: 'compare', left: { title: 'break', items: ['leaves the loop', 'continues after it'] }, right: { title: 'continue', items: ['stays in the loop', 'jumps back to the condition'] } },
      ],
      scene: {
        items: [
          l5Gate({ topText: 'True' }),
          loopBody({ d: 4.8 }),
          ...bodyChips(C_CHIPS),
          loopExit({ label: 'print(total)' }),
          token('start', 4),
          l5Total('0'),
          l5Tag(),
          l5Screen([]),
          { id: 'b-skip', type: 'bubble', at: [BODY[0], bodyY(3, 4), 0.7], text: 'skipped for 99', offset: [90, 50], size: 13 },
        ],
        links: [...loopLinks({ false: { kind: 'dashed', label: 'never', opacity: 0.5 }, back: { label: 'continue / next round' } }), breakLink({ from: [BODY[0] - 1.8, BODY[1] + 2.4] })],
        focus: ['tok', 'stmt2', 'total', 'term'],
        timeline: {
          tracks: [
            ...tokenTracks(C_RUN.map((r) => r.pos), 4, L5_TICK),
            ticksToSteps('total', 'label', C_RUN.map((r) => r.total), L5_TICK),
            ticksToSteps('term', 'lines', C_RUN.map((r) => [...C_IN.slice(0, r.o), ...(r.end ? ['9'] : [])]), L5_TICK),
            ...colorTicks('stmt3', C_RUN.map((r) => (r.skip || C_RUN.indexOf(r) === 10 ? 'gray' : 'peach')), L5_TICK),
            { target: 'b-skip', do: 'show', at: 9 * L5_TICK },
            { target: 'b-skip', do: 'hide', at: 12 * L5_TICK },
            { target: 'stmt2', do: 'pulse', at: 9 * L5_TICK },
          ],
          duration: L5_TICK * C_RUN.length + 1600,
        },
      },
    },

    /* 5 */
    {
      short: 'Predict',
      kind: 'try',
      title: 'Predict the total',
      body: [
        'Run `small_sum.py` in your head with the inputs **3, 12, 7, -1**. Which numbers reach `total += n`, and what is printed?',
        'Answer: 12 hits `continue`, so only 3 and 7 are added. The program prints **10**.',
      ],
      blocks: [{ type: 'callout', tone: 'tip', title: 'Try it', text: 'Type the program into the Playground and test the inputs `15, 8, -1` and `-1` alone. What does each print?' }],
      scene: {
        items: [
          l5Gate({ topText: 'True' }),
          loopBody({ d: 4.8 }),
          ...bodyChips(C_CHIPS),
          loopExit({ label: 'print(total)' }),
          token('gate', 4),
          l5Total('?'),
          l5Tag(),
          l5Screen(['Number: 3', 'Number: 12', 'Number: 7', 'Number: -1']),
          { id: 'b-q', type: 'bubble', at: [9.6, 2.2, 0.8], text: 'total = ?', offset: [-70, -60], tone: 'accent' },
        ],
        links: [...loopLinks({ false: { kind: 'dashed', label: 'never', opacity: 0.5 } }), breakLink({ from: [BODY[0] - 1.8, BODY[1] + 2.4] })],
        focus: ['total', 'term', 'stmt2', 'stmt3'],
        timeline: {
          tracks: [
            { target: 'stmt2', do: 'pulse', at: 600 },
            { target: 'stmt3', do: 'pulse', at: 1400 },
            { target: 'total', do: 'steps', prop: 'label', values: ['?', '10'], at: 0, dur: 6400 },
            { target: 'b-q', do: 'steps', prop: 'text', values: ['total = ?', '3 + 7 = 10'], at: 0, dur: 6400 },
            { target: 'total', do: 'pulse', at: 3300 },
          ],
          duration: 6400,
        },
      },
    },

    /* 6 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'break and continue, in short',
      body: ['Both statements change where execution goes next. Use them sparingly: one clear exit is easier to follow than many.'],
      blocks: [
        { type: 'table', head: ['Statement', 'Jumps to'], rows: [['`break`', 'the first line **after** the loop'], ['`continue`', 'the loop **condition** (next round)']] },
        { type: 'checklist', items: ['`while True` + `break` = stop from inside the body', '`continue` skips the rest of one round', 'Both affect only the loop they are written in'] },
      ],
      scene: {
        items: [l5Gate({ topText: 'True' }), loopBody({ d: 4.8 }), ...bodyChips(C_CHIPS), loopExit({ label: 'print(total)' }), token('gate', 4)],
        links: [...loopLinks({ false: { kind: 'dashed', label: 'never', opacity: 0.5 }, back: { label: 'continue' } }), breakLink({ from: [BODY[0] - 1.8, BODY[1] + 2.4] })],
        timeline: {
          tracks: [
            ...tokenTracks(['gate', 0, 1, 2, 'gate', 0, 1, 'exit'], 4, 650),
            { target: 'stmt2', do: 'pulse', at: 650 * 3 },
            { target: 'stmt1', do: 'pulse', at: 650 * 6 },
          ],
          duration: 650 * 8 + 1400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 6. nested-loops ═════════════════════════ */

const L6_CODE = ['row = 1', 'while row <= 3:', '    col = 1', '    while col <= 4:', '        print(row * col, end=" ")', '        col += 1', '    print()', '    row += 1'];
const ROWS = 3;
const COLS = 4;
const GY = (r) => (r - 1) * 1.15; // y of grid row r (1-based)
const GX = (c) => cx(c - 1, COLS, 0); // x of grid column c (1-based)
const gridRow = (r, reveal = COLS, extra = {}) => ({
  id: `r${r}`, type: 'cells', at: [0, GY(r)], values: Array.from({ length: COLS }, (_, j) => String(r * (j + 1))), cellW: 0.9, color: 'mint', indices: false, fontSize: 14, reveal, ...extra,
});
const grid = (reveals = [COLS, COLS, COLS], extra = {}) => [1, 2, 3].map((r) => gridRow(r, reveals[r - 1], extra[r] || {}));
const colHeads = () => [1, 2, 3, 4].map((c) => ({ id: `ch${c}`, type: 'label', at: [GX(c), -0.95], text: String(c), face: 'top', size: 12, mono: true, anchor: 'middle' }));
const ROWCUR_X = -3.4;
const COLCUR_Y = -1.9;
const rowCur = (r = 1, extra = {}) => ({ id: 'rowcur', type: 'chip', at: [ROWCUR_X, GY(r), 0], text: `row = ${r}`, color: 'sky', size: 'sm', title: 'outer', ...extra });
const colCur = (c = 1, extra = {}) => ({ id: 'colcur', type: 'chip', at: [GX(c), COLCUR_Y, 0], text: `col = ${c}`, color: 'accent', size: 'sm', title: 'inner', ...extra });
const l6Editor = (extra = {}) => ({ id: 'editor', type: 'code', at: [-2.6, -4.4], title: 'table.py', lines: L6_CODE, fontSize: 12, ...extra });
const l6Screen = (lines = [], extra = {}) => ({ id: 'term', type: 'screen', at: [6.4, -1.4], w: 3.2, rows: 4, lines, title: 'Output', ...extra });
const rowText = (r, upto = COLS) => Array.from({ length: upto }, (_, j) => r * (j + 1)).join(' ');

/** Ticks of the full nested run: one tick per inner round, plus one per "next row". */
function nestedRun(limit = (r) => COLS) {
  const ticks = [];
  const out = [];
  for (let r = 1; r <= ROWS; r++) {
    const n = limit(r);
    for (let c = 1; c <= n; c++) {
      const reveals = [1, 2, 3].map((k) => (k < r ? limit(k) : k === r ? c : 0));
      ticks.push({ r, c, reveals, out: [...out, rowText(r, c)], hl: 5 });
    }
    out.push(rowText(r, n));
    ticks.push({ r, c: n + 1, reveals: [1, 2, 3].map((k) => (k <= r ? limit(k) : 0)), out: [...out], hl: 7, gap: true });
  }
  return ticks;
}
function nestedTracks(ticks, tick, at = 0, editor = true) {
  const tr = [
    ...(editor ? [ticksToSteps('editor', 'highlight', ticks.map((t) => t.hl), tick, at)] : []),
    ticksToSteps('term', 'lines', ticks.map((t) => t.out), tick, at),
    ticksToSteps('rowcur', 'text', ticks.map((t) => `row = ${t.r}`), tick, at),
    ticksToSteps('colcur', 'text', ticks.map((t) => `col = ${t.c}`), tick, at),
  ];
  [1, 2, 3].forEach((r) => tr.push(ticksToSteps(`r${r}`, 'reveal', ticks.map((t) => t.reveals[r - 1]), tick, at)));
  for (let k = 1; k < ticks.length; k++) {
    const a = ticks[k - 1];
    const b = ticks[k];
    const d = Math.min(300, tick * 0.7);
    if (a.r !== b.r) tr.push({ target: 'rowcur', do: 'move', path: [[ROWCUR_X, GY(a.r), 0], [ROWCUR_X, GY(b.r), 0]], at: at + k * tick, dur: d });
    const ca = Math.min(a.c, COLS + 1);
    const cb = Math.min(b.c, COLS + 1);
    if (ca !== cb) tr.push({ target: 'colcur', do: 'move', path: [[GX(ca), COLCUR_Y, 0], [GX(cb), COLCUR_Y, 0]], at: at + k * tick, dur: d });
  }
  return tr;
}
const FULL = nestedRun();
const TRI = nestedRun((r) => r);

const nestedLoops = {
  id: 'nested-loops',
  title: 'Nested Loops',
  summary: 'Put one loop inside another and the inner loop runs completely for every round of the outer one. Watch a grid fill, cell by cell.',
  minutes: 8,
  learn: ['How a loop inside a loop runs', 'The inner loop restarts every outer round', 'Counting the total work', 'break leaves only the innermost loop'],
  steps: [
    /* 1 */
    {
      short: 'Loop in loop',
      kind: 'concept',
      title: 'A loop inside a loop',
      learn: 0,
      body: [
        'The body of a loop can contain anything — including **another loop**. This is a **nested loop**.',
        'Here the **outer** loop picks a row, and the **inner** loop walks across that row, printing one product per column. Together they fill a small multiplication table.',
      ],
      blocks: [{ type: 'terminal', lines: ['$ python3 table.py', '1 2 3 4', '2 4 6 8', '3 6 9 12'] }],
      scene: {
        items: [...grid([0, 0, 0]), ...colHeads(), rowCur(1), colCur(1), l6Screen([])],
        focus: ['r1', 'r2', 'r3', 'rowcur', 'colcur'],
        timeline: { tracks: nestedTracks(FULL, 360, 200, false), duration: 200 + FULL.length * 360 + 1500 },
      },
    },

    /* 2 */
    {
      short: 'Inner first',
      kind: 'how',
      title: 'The inner loop runs to completion first',
      body: [
        'Follow the cursors. While `row` is 1, the inner loop runs **all four** rounds: `col` goes 1, 2, 3, 4, then `col <= 4` fails at 5.',
        'Only then does the outer body continue: `print()` ends the line and `row += 1` moves down. The next outer round starts the inner loop **again from the beginning**.',
      ],
      blocks: [{ type: 'code', title: 'table.py', code: L6_CODE.join('\n'), highlight: [4, 5, 6] }],
      scene: {
        items: [l6Editor({ highlight: 1 }), ...grid([0, 0, 0]), ...colHeads(), rowCur(1), colCur(1), l6Screen([])],
        focus: ['r1', 'colcur', 'rowcur', 'editor'],
        timeline: { tracks: nestedTracks(FULL.slice(0, 7), 760, 200), duration: 200 + 7 * 760 + 1500 },
      },
    },

    /* 3 */
    {
      short: 'Count',
      kind: 'example',
      title: 'Count the work: 3 × 4 = 12',
      learn: 2,
      body: [
        'The innermost line runs once for **every combination** of row and column: 3 outer rounds × 4 inner rounds = **12** times.',
        'This multiplication is worth remembering. Nest a loop of 1 000 inside another loop of 1 000 and the inner body runs a million times.',
      ],
      blocks: [{ type: 'number', value: '3 × 4 = 12', caption: 'times the inner body runs.' }],
      scene: {
        items: [...grid([0, 0, 0]), ...colHeads(), rowCur(1), colCur(1), l6Screen([]), { id: 'count', type: 'chip', at: [3.8, 4.2, 0], text: 'inner body ran 0×', color: 'peach', size: 'md' }],
        focus: ['count', 'r1', 'r2', 'r3'],
        timeline: {
          tracks: [
            ...nestedTracks(FULL, 360, 200, false),
            ticksToSteps('count', 'text', FULL.map((t) => `inner body ran ${t.reveals.reduce((a, b) => a + b, 0)}×`), 360, 200),
            { target: 'count', do: 'pulse', at: 200 + FULL.length * 360 },
          ],
          duration: 200 + FULL.length * 360 + 1600,
        },
      },
    },

    /* 4 */
    {
      short: 'Reset',
      kind: 'problem',
      title: 'Forgetting to restart the inner loop',
      learn: 1,
      body: [
        'A classic bug: put `col = 1` **before** the outer loop instead of inside it. The first row is printed correctly and `col` ends at 5.',
        'On the next outer rounds `col` is still 5, so `col <= 4` is `False` straight away and the inner loop runs **zero times**. Rows 2 and 3 come out empty.',
      ],
      blocks: [
        { type: 'code', title: 'buggy.py', code: 'row = 1\ncol = 1              # ← should be inside the outer loop\nwhile row <= 3:\n    while col <= 4:\n        print(row * col, end=" ")\n        col += 1\n    print()\n    row += 1', highlight: 2 },
        { type: 'callout', tone: 'tip', text: 'Initialise inner-loop variables **inside** the outer loop, right before the inner loop starts.' },
      ],
      scene: {
        items: [
          ...grid([0, 0, 0], { 2: { color: 'rose' }, 3: { color: 'rose' } }),
          ...colHeads(),
          rowCur(1),
          colCur(1),
          l6Screen([]),
          { id: 'b-empty', type: 'bubble', at: [0, GY(2.5), 0.2], text: 'col is still 5:\ninner loop skipped', offset: [-150, 40], size: 13 },
        ],
        focus: ['colcur', 'r2', 'r3', 'b-empty'],
        timeline: {
          tracks: (() => {
            const ticks = [];
            for (let c = 1; c <= 4; c++) ticks.push({ r: 1, c, reveals: [c, 0, 0], out: [rowText(1, c)], hl: 5 });
            ticks.push({ r: 1, c: 5, reveals: [4, 0, 0], out: [rowText(1)], hl: 7 });
            ticks.push({ r: 2, c: 5, reveals: [4, 0, 0], out: [rowText(1), ''], hl: 7 });
            ticks.push({ r: 3, c: 5, reveals: [4, 0, 0], out: [rowText(1), '', ''], hl: 7 });
            return [...nestedTracks(ticks, 650, 200, false), { target: 'b-empty', do: 'show', at: 200 + 5 * 650 }];
          })(),
          duration: 200 + 7 * 650 + 1600,
        },
      },
    },

    /* 5 */
    {
      short: 'break',
      kind: 'how',
      title: 'break leaves only the innermost loop',
      learn: 3,
      body: [
        '`break` inside the inner loop ends **only the inner loop**. The outer loop carries on with its next round.',
        'Add `if col > row: break` and each row stops early: row 1 prints one number, row 2 two, row 3 three — a triangle.',
      ],
      blocks: [
        { type: 'code', title: 'triangle.py', code: 'row = 1\nwhile row <= 3:\n    col = 1\n    while col <= 4:\n        if col > row:\n            break\n        print(row * col, end=" ")\n        col += 1\n    print()\n    row += 1', highlight: [5, 6] },
        { type: 'terminal', lines: ['1', '2 4', '3 6 9'] },
      ],
      scene: {
        items: [...grid([0, 0, 0]), ...colHeads(), rowCur(1), colCur(1), l6Screen([])],
        focus: ['r1', 'r2', 'r3', 'colcur', 'rowcur'],
        timeline: {
          tracks: [
            ...nestedTracks(TRI, 600, 200, false),
            ...TRI.map((t, k) => (t.hl === 7 ? { target: 'colcur', do: 'pulse', at: 200 + k * 600 } : null)).filter(Boolean),
            ...colorTicks('colcur', TRI.map((t) => (t.hl === 7 ? 'rose' : 'accent')), 600, 200),
          ],
          duration: 200 + TRI.length * 600 + 1600,
        },
      },
    },

    /* 6 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Nested loops, in short',
      body: ['A nested loop sweeps a grid: the outer loop chooses the row, the inner loop walks along it, cell by cell.'],
      blocks: [
        {
          type: 'checklist',
          items: ['The inner loop runs **completely** for each outer round', 'Reset inner variables inside the outer loop', 'Total work = outer rounds × inner rounds', '`break` and `continue` affect only their own (innermost) loop'],
        },
      ],
      scene: {
        items: [...grid([4, 4, 4]), ...colHeads(), rowCur(3), colCur(4), l6Screen(['1 2 3 4', '2 4 6 8', '3 6 9 12'])],
        timeline: {
          tracks: [
            ...[1, 2, 3].map((r) => ({ target: `r${r}`, do: 'steps', prop: 'highlight', values: [[], [0, 1, 2, 3], []], at: (r - 1) * 1000, dur: 1500 })),
          ],
          duration: 4800,
        },
      },
    },
  ],
};

/* ═════════════════════════ 7. defining-functions ═════════════════════════ */

const L7_CODE = ['def greet(name):', '    print("Hi,", name)', '', 'greet("Emily")', 'greet("Mark")'];
const l7Editor = (extra = {}) => ({ id: 'editor', type: 'code', at: [0.6, -4.4], title: 'greet.py', lines: L7_CODE, ...extra });
const fnObj = (extra = {}) => ({ id: 'fn', type: 'box', at: [-0.6, 1.4], w: 1.8, d: 1.3, h: 0.9, color: 'lilac', label: 'greet', mono: true, title: 'function object', ...extra });
const fnTag = (extra = {}) => ({ id: 'n-greet', type: 'tag', at: [-3.2, 2.6], name: 'greet', to: 'fn', ...extra });
const l7Stack = (layers = ['<module>'], extra = {}) => ({ id: 'calls', type: 'stack', at: [10.4, 1.4], w: 2.6, d: 1.4, layerH: 0.46, minLayers: 2, title: 'call stack', mono: true, labelSize: 13, layers: layers.map((l) => (l === '<module>' ? { label: l, color: 'peach' } : { label: l, color: 'lilac' })), ...extra });
const frameZone = (extra = {}) => ({ id: 'frame', type: 'zone', at: [5.4, 1.6], w: 3.4, d: 2.4, color: 'lilac', label: 'greet() frame', fill: 0.28, ...extra });
const argObj = (id, text, at = [3.2, 5.0], extra = {}) => strBox(id, text, at, { w: 1.6, ...extra });
const nameTag = (to, extra = {}) => ({ id: 'n-name', type: 'tag', at: [5.4, 1.8], name: 'name', note: 'parameter', to, ...extra });
const l7Screen = (lines = [], extra = {}) => ({ id: 'term', type: 'screen', at: [7.2, -3.4], w: 3.4, rows: 3, lines, title: 'Output', ...extra });

const definingFunctions = {
  id: 'defining-functions',
  title: 'Defining Functions',
  summary: 'def builds a function object and binds it to a name. A call pushes a frame, binds parameters to the argument objects, runs the body, and returns.',
  minutes: 9,
  learn: ['def creates a function object', 'A call runs the body in a new frame', 'Parameters are bound to arguments', 'Define before you call'],
  steps: [
    /* 1 */
    {
      short: 'def',
      kind: 'concept',
      title: 'def creates a function object',
      learn: 0,
      body: [
        'A `def` statement has a **header** — the name, parameters in parentheses, a colon — and an indented **body**.',
        'Running `def` does **not** run the body. It packs the body into a **function object** and binds the name `greet` to it, exactly like `=` binds a name to a value.',
      ],
      blocks: [
        { type: 'code', title: 'greet.py', code: 'def greet(name):\n    print("Hi,", name)' },
        { type: 'callout', tone: 'info', text: 'A file that only defines functions prints nothing when run. Something has to **call** them.' },
      ],
      scene: {
        items: [
          l7Editor({ lines: L7_CODE.slice(0, 2), highlight: 1 }),
          fnObj(),
          fnTag(),
          l7Screen([]),
          { id: 'b-body', type: 'bubble', at: [-0.6, 1.4, 0.9], text: 'body stored, not run', offset: [80, -70], size: 13 },
        ],
        focus: ['fn', 'n-greet'],
        timeline: {
          tracks: [
            { target: 'editor', do: 'steps', prop: 'highlight', values: [1, [1, 2], 0], at: 200, dur: 2700 },
            { target: 'fn', do: 'show', at: 1100, dur: 500 },
            { target: 'n-greet', do: 'show', at: 1700 },
            { target: 'b-body', do: 'show', at: 2400 },
          ],
          duration: 4800,
        },
      },
    },

    /* 2 */
    {
      short: 'Call',
      kind: 'how',
      title: 'A call jumps into the body and back',
      learn: 1,
      body: [
        'Writing the name with parentheses, `greet("Emily")`, **calls** the function. Python pauses the current line, pushes a new **frame** on the **call stack**, and runs the body.',
        'When the body ends, the frame is **popped** and execution resumes right after the call.',
      ],
      blocks: [{ type: 'sequence', items: ['Evaluate the arguments', 'Push a frame for `greet`', 'Run the body', 'Pop the frame, continue after the call'] }],
      scene: {
        items: [l7Editor({ highlight: 4 }), fnObj(), fnTag(), l7Stack(['<module>']), frameZone(), l7Screen([]), { id: 'tok', type: 'chip', at: [-0.6, 1.4, 1.2], text: 'running', color: 'accent', size: 'sm' }],
        focus: ['calls', 'frame', 'editor', 'term'],
        timeline: {
          tracks: [
            { target: 'editor', do: 'steps', prop: 'highlight', values: [4, 1, 2, 5], at: 200, dur: 4400 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[{ label: '<module>', color: 'peach' }], [{ label: '<module>', color: 'peach' }, { label: 'greet()', color: 'lilac' }], [{ label: '<module>', color: 'peach' }, { label: 'greet()', color: 'lilac' }], [{ label: '<module>', color: 'peach' }]], at: 200, dur: 4400 },
            { target: 'frame', do: 'show', at: 1300 },
            { target: 'frame', do: 'hide', at: 3500 },
            { target: 'tok', do: 'show', at: 1300 },
            { target: 'tok', do: 'move', path: [[-0.6, 1.4, 1.2], [5.4, 1.6, 0.4]], at: 1300, dur: 700 },
            { target: 'tok', do: 'hide', at: 3500 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['Hi, Emily']], at: 0, dur: 2 * 2600 },
          ],
          duration: 6000,
        },
      },
    },

    /* 3 */
    {
      short: 'Parameters',
      kind: 'how',
      title: 'Parameters are bound to arguments',
      learn: 2,
      body: [
        'Inside the frame, the **parameter** `name` is a brand-new local name. The call binds it to the **argument** — the object `"Emily"`.',
        'So *argument* is the value you pass in the call; *parameter* is the name that receives it inside the function.',
      ],
      blocks: [{ type: 'table', head: ['', 'Where', 'Here'], rows: [['argument', 'in the call', '`"Emily"`'], ['parameter', 'in the `def` header', '`name`']] }],
      scene: {
        items: [l7Editor({ highlight: 4 }), fnObj(), fnTag(), l7Stack(['<module>', 'greet()']), frameZone(), argObj('a-emily', '"Emily"'), nameTag('a-emily'), l7Screen([])],
        focus: ['n-name', 'a-emily', 'frame'],
        timeline: {
          tracks: [
            { target: 'a-emily', do: 'show', at: 300, dur: 400 },
            { target: 'a-emily', do: 'move', path: [[0.6, 3.2, 1.2], [3.2, 5.0, 0]], at: 300, dur: 800 },
            { target: 'n-name', do: 'show', at: 1400 },
            { target: 'n-name', do: 'pulse', at: 1900 },
            { target: 'editor', do: 'steps', prop: 'highlight', values: [4, 1, 2], at: 0, dur: 3600 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['Hi, Emily']], at: 2400, dur: 400 },
          ],
          duration: 5000,
        },
      },
    },

    /* 4 */
    {
      short: 'Again',
      kind: 'example',
      title: 'Same function, new arguments',
      body: [
        'The second call, `greet("Mark")`, gets a **fresh frame**. This time `name` is bound to `"Mark"`.',
        'The frame from the first call is already gone, together with its `name`. One definition, many calls, each with its own values.',
      ],
      blocks: [{ type: 'terminal', lines: ['$ python3 greet.py', 'Hi, Emily', 'Hi, Mark'] }],
      scene: {
        items: [l7Editor({ highlight: 5 }), fnObj(), fnTag(), l7Stack(['<module>', 'greet()']), frameZone(), argObj('a-mark', '"Mark"'), nameTag('a-mark'), l7Screen(['Hi, Emily'])],
        focus: ['n-name', 'a-mark', 'frame', 'term'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[{ label: '<module>', color: 'peach' }], [{ label: '<module>', color: 'peach' }, { label: 'greet()', color: 'lilac' }], [{ label: '<module>', color: 'peach' }]], at: 0, dur: 4800 },
            { target: 'frame', do: 'show', at: 1600 },
            { target: 'frame', do: 'hide', at: 3200 },
            { target: 'a-mark', do: 'show', at: 1700 },
            { target: 'n-name', do: 'show', at: 2000 },
            { target: 'n-name', do: 'hide', at: 3200 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['Hi, Emily'], ['Hi, Emily', 'Hi, Mark']], at: 1200, dur: 2400 },
            { target: 'editor', do: 'steps', prop: 'highlight', values: [5, 1, 2, 0], at: 0, dur: 4800 },
          ],
          duration: 6000,
        },
      },
    },

    /* 5 */
    {
      short: 'Objects',
      kind: 'how',
      title: 'A call passes objects, not names',
      body: [
        'Call with a variable: `who = "Alan"`, then `greet(who)`. Python evaluates `who` to its object and binds `name` to **that same object**.',
        'Now two names in two different places — `who` at module level, `name` in the frame — point at one string. No copy is made.',
      ],
      blocks: [{ type: 'code', runnable: false, code: 'who = "Alan"\ngreet(who)    # name → the same "Alan" object' }],
      scene: {
        items: [
          fnObj(),
          fnTag(),
          l7Stack(['<module>', 'greet()']),
          frameZone(),
          argObj('a-alan', '"Alan"'),
          { id: 'n-who', type: 'tag', at: [0.4, 4.6], name: 'who', note: 'module', to: 'a-alan' },
          nameTag('a-alan'),
        ],
        focus: ['n-who', 'n-name', 'a-alan'],
        timeline: {
          tracks: [
            { target: 'frame', do: 'show', at: 900 },
            { target: 'n-name', do: 'show', at: 1500 },
            { target: 'a-alan', do: 'pulse', at: 2200 },
          ],
          duration: 4400,
        },
      },
    },

    /* 6 */
    {
      short: 'Order',
      kind: 'problem',
      title: 'Define before you call',
      learn: 3,
      body: [
        'Python runs a file **top to bottom**. If a call comes before the `def`, the name `greet` is not bound yet, and the call fails with a **NameError**.',
        'So put your function definitions first, and the code that uses them after.',
      ],
      blocks: [
        { type: 'code', title: 'oops.py', code: 'greet("Emily")\n\ndef greet(name):\n    print("Hi,", name)' },
        { type: 'terminal', lines: ['Traceback (most recent call last):', '  File "oops.py", line 1, in <module>', "NameError: name 'greet' is not defined"] },
      ],
      scene: {
        items: [
          l7Editor({ title: 'oops.py', lines: ['greet("Emily")', '', 'def greet(name):', '    print("Hi,", name)'], highlight: 1 }),
          { id: 'fn', type: 'box', at: [-0.6, 1.4], w: 1.8, d: 1.3, h: 0.9, color: 'gray', label: '?', mono: true, opacity: 0.35, title: 'nothing here yet' },
          { id: 'n-greet', type: 'tag', at: [-3.2, 2.6], name: 'greet', note: 'not bound', dashed: true, color: 'rose' },
          { id: 'err', type: 'chip', at: [4.6, 2.6, 0], text: 'NameError', color: 'rose', size: 'lg' },
        ],
        focus: ['n-greet', 'err', 'editor'],
        timeline: {
          tracks: [
            { target: 'n-greet', do: 'blink', at: 700, times: 3 },
            { target: 'err', do: 'show', at: 1600 },
            { target: 'err', do: 'pulse', at: 2000 },
          ],
          duration: 4200,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Defining functions, in short',
      body: ['A function is an object with a name. Defining it stores the body; calling it runs the body in its own frame, with parameters bound to the argument objects.'],
      blocks: [
        { type: 'checklist', items: ['`def` binds a name to a **function object**', 'A call pushes a **frame**; the end of the body pops it', 'Parameters are names bound to the argument objects', 'Define functions before the code that calls them'] },
        { type: 'callout', tone: 'tip', text: 'You will often see test calls wrapped in `if __name__ == "__main__":` so they run only when the file is executed directly.' },
      ],
      scene: {
        items: [l7Editor({ highlight: 0 }), fnObj(), fnTag(), l7Stack(['<module>']), frameZone({ opacity: 0.6 }), l7Screen(['Hi, Emily', 'Hi, Mark'])],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[{ label: '<module>', color: 'peach' }], [{ label: '<module>', color: 'peach' }, { label: 'greet()', color: 'lilac' }], [{ label: '<module>', color: 'peach' }], [{ label: '<module>', color: 'peach' }, { label: 'greet()', color: 'lilac' }], [{ label: '<module>', color: 'peach' }]], at: 200, dur: 4400 },
          ],
          duration: 5600,
        },
      },
    },
  ],
};

/* ═════════════════════════ 8. functions-and-globals ═════════════════════════ */

const L8_CODE = ['greeting = "Hi"', '', 'def greet(person):', '    text = greeting + ", " + person', '    print(text)', '', 'greet("Emily")'];
const GLOBALS = [['greeting', "'Hi'"], ['greet', '<function>']];
const globalsT = (rows = GLOBALS, extra = {}) => ({ id: 'globals', type: 'table', at: [-1.6, -1.8], w: 4.4, fontSize: 14, rowH: 0.56, titleH: 0.6, title: 'globals', color: 'sky', rows, minRows: 3, ...extra });
const localsT = (rows = [], extra = {}) => ({ id: 'locals', type: 'table', at: [4.6, 0.4], w: 4.4, fontSize: 14, rowH: 0.56, titleH: 0.6, title: 'locals of greet()', color: 'lilac', rows, minRows: 3, ...extra });
const look = (text, at, extra = {}) => ({ id: 'look', type: 'chip', at, text, color: 'accent', size: 'sm', ...extra });
const LOC = [4.6, 1.7, 0];
const GLO = [-1.6, -0.5, 0];
const START = [0.6, 3.4, 0];

const functionsAndGlobals = {
  id: 'functions-and-globals',
  title: 'Functions and Global Variables',
  summary: 'Every call gets its own local namespace. See how Python looks a name up — local first, then global — and why reaching for globals inside functions causes bugs.',
  minutes: 9,
  learn: ['Each call has its own local namespace', 'Locals disappear when the call ends', 'Name lookup: local, then global', 'Why globals in functions are risky'],
  steps: [
    /* 1 */
    {
      short: 'Namespaces',
      kind: 'concept',
      title: 'Each call gets its own namespace',
      learn: 0,
      body: [
        'A **namespace** is a table of names → objects. Names created at the top level of a file live in the **global** namespace.',
        'Each call creates a fresh **local** namespace. Parameters (`person`) and names assigned inside the body (`text`) go **there**, not into the globals.',
      ],
      blocks: [{ type: 'code', title: 'scope.py', code: L8_CODE.join('\n') }],
      scene: {
        items: [globalsT([]), localsT([])],
        focus: ['globals', 'locals'],
        timeline: {
          tracks: [
            { target: 'globals', do: 'steps', prop: 'rows', values: [[GLOBALS[0]], GLOBALS, GLOBALS, GLOBALS, GLOBALS], at: 200, dur: 5000 },
            { target: 'locals', do: 'steps', prop: 'rows', values: [[], [], [['person', "'Emily'"]], [['person', "'Emily'"], ['text', "'Hi, Emily'"]], [['person', "'Emily'"], ['text', "'Hi, Emily'"]]], at: 200, dur: 5000 },
          ],
          duration: 6600,
        },
      },
    },

    /* 2 */
    {
      short: 'Vanish',
      kind: 'how',
      title: 'Local names vanish when the call ends',
      learn: 1,
      body: [
        'When `greet` finishes, its frame and its local namespace are **thrown away**. `person` and `text` exist only during the call.',
        'Try to use `text` at the top level afterwards and Python cannot find it: **NameError**. The function’s locals are invisible from outside.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> greet("Emily")', 'Hi, Emily', '>>> print(text)', 'Traceback (most recent call last):', "NameError: name 'text' is not defined"] }],
      scene: {
        items: [
          globalsT(),
          localsT([['person', "'Emily'"], ['text', "'Hi, Emily'"]]),
          look('text?', START),
          { id: 'b-err', type: 'bubble', at: [-1.6, -0.5, 0.3], text: "NameError: 'text'", tone: 'dark', offset: [-130, 50], size: 13 },
        ],
        focus: ['locals', 'look', 'globals'],
        timeline: {
          tracks: [
            { target: 'locals', do: 'tween', prop: 'opacity', from: 1, to: 0.15, at: 800, dur: 700 },
            { target: 'locals', do: 'steps', prop: 'rows', values: [[['person', "'Emily'"], ['text', "'Hi, Emily'"]], []], at: 800, dur: 1200 },
            { target: 'look', do: 'move', path: [START, GLO], at: 2100, dur: 700 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'rose', at: 2900, dur: 200 },
            { target: 'b-err', do: 'show', at: 3000 },
          ],
          duration: 5000,
        },
      },
    },

    /* 3 */
    {
      short: 'Lookup',
      kind: 'how',
      title: 'Lookup: local first, then global',
      learn: 2,
      body: [
        'To evaluate a name inside a function, Python first searches the **local** namespace. If the name is not there, it searches the **global** one.',
        'In `greet`, `person` is found locally. `greeting` is not local, so Python falls back to the global `greeting`.',
      ],
      blocks: [{ type: 'sequence', items: ['Look in the **local** namespace', 'Then in the **global** namespace', 'Then among the built-ins (`print`, `len`, …)', 'Not found anywhere → `NameError`'] }],
      scene: {
        items: [globalsT(), localsT([['person', "'Emily'"]]), look('person?', START)],
        focus: ['look', 'locals', 'globals'],
        timeline: {
          tracks: [
            { target: 'look', do: 'steps', prop: 'text', values: ['person?', 'greeting?'], at: 0, dur: 4000 },
            { target: 'look', do: 'move', path: [START, LOC], at: 300, dur: 800 },
            { target: 'locals', do: 'steps', prop: 'highlight', values: [-1, 0, -1], at: 0, dur: 3300 },
            { target: 'look', do: 'move', path: [LOC, START], at: 1700, dur: 300 },
            { target: 'look', do: 'move', path: [START, LOC], at: 2200, dur: 700 },
            { target: 'locals', do: 'blink', at: 2900, times: 2 },
            { target: 'look', do: 'move', path: [LOC, GLO], at: 3600, dur: 700 },
            { target: 'globals', do: 'steps', prop: 'highlight', values: [-1, 0], at: 3000, dur: 2600 },
          ],
          duration: 6200,
        },
      },
    },

    /* 4 */
    {
      short: 'Bug',
      kind: 'problem',
      title: 'A global used by mistake',
      learn: 3,
      body: [
        'Because of that fallback, a typo can silently pick up a **global** instead of the parameter. Below, the body uses `name`, but the parameter is called `person`.',
        'There is no error: `name` is found in the globals. Every call prints `Betty`, whatever you pass in — a bug that is easy to miss.',
      ],
      blocks: [
        { type: 'code', title: 'betty.py', code: 'name = "Betty"\n\ndef greet(person):\n    print("Hi,", name)   # meant: person\n\ngreet("Emily")\ngreet("Mark")', highlight: 4 },
        { type: 'terminal', lines: ['Hi, Betty', 'Hi, Betty'] },
      ],
      scene: {
        items: [
          globalsT([['name', "'Betty'"], ['greet', '<function>']]),
          localsT([['person', "'Emily'"]]),
          look('name?', START),
          { id: 'b-bug', type: 'bubble', at: [5.26, -0.09, 2.5], text: 'person is never used', offset: [70, -50], size: 13 },
        ],
        focus: ['look', 'globals', 'locals'],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [START, LOC], at: 300, dur: 700 },
            { target: 'look', do: 'move', path: [LOC, GLO], at: 1500, dur: 700 },
            { target: 'globals', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 4400 },
            { target: 'locals', do: 'steps', prop: 'rows', values: [[['person', "'Emily'"]], [['person', "'Mark'"]]], at: 0, dur: 6400 },
            { target: 'look', do: 'move', path: [START, LOC], at: 3400, dur: 500 },
            { target: 'look', do: 'move', path: [LOC, GLO], at: 4100, dur: 500 },
          ],
          duration: 6400,
        },
      },
    },

    /* 5 */
    {
      short: 'Shadow',
      kind: 'how',
      title: 'Assigning inside creates a local',
      body: [
        'Reading a global from a function works; **assigning** does not change it. An assignment inside a function always creates or rebinds a **local** name.',
        'So `shout` gets its own local `greeting`, which **shadows** the global one during the call. After the call the global is untouched.',
      ],
      blocks: [
        { type: 'code', code: 'greeting = "Hi"\n\ndef shout():\n    greeting = "HEY"\n    print(greeting)    # HEY\n\nshout()\nprint(greeting)        # Hi' },
        { type: 'callout', tone: 'warn', text: 'Mixing the two fails: `count = count + 1` inside a function makes `count` local, so reading it first raises `UnboundLocalError`.' },
      ],
      scene: {
        items: [
          globalsT([['greeting', "'Hi'"], ['shout', '<function>']]),
          localsT([], { title: 'locals of shout()' }),
        ],
        focus: ['globals', 'locals'],
        timeline: {
          tracks: [
            { target: 'locals', do: 'steps', prop: 'rows', values: [[], [['greeting', "'HEY'"]], [['greeting', "'HEY'"]], []], at: 200, dur: 4800 },
            { target: 'locals', do: 'steps', prop: 'highlight', values: [-1, -1, 0, -1], at: 200, dur: 4800 },
            { target: 'globals', do: 'steps', prop: 'highlight', values: [-1, -1, -1, 0], at: 200, dur: 4800 },
          ],
          duration: 6400,
        },
      },
    },

    /* 6 */
    {
      short: 'Pass it in',
      kind: 'tradeoff',
      title: 'Pass values in through parameters',
      body: [
        'A function that reads globals depends on hidden state: its result changes whenever some other code changes that global, and you cannot test it on its own.',
        'Give the function everything it needs as **parameters**. Then a call says exactly what goes in, and the function works the same wherever it is used.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Reads a global', items: ['Hidden input', 'Breaks if the global is renamed', 'Hard to test'] }, right: { title: 'Uses parameters', items: ['Inputs visible in every call', 'Self-contained', 'Easy to test with any value'] } },
        { type: 'code', code: 'def greet(greeting, person):\n    print(greeting + ", " + person)\n\ngreet("Hi", "Emily")' },
      ],
      scene: {
        items: [
          globalsT([['greet', '<function>']]),
          localsT([]),
          look('greeting?', START),
        ],
        focus: ['locals', 'look'],
        timeline: {
          tracks: [
            { target: 'locals', do: 'steps', prop: 'rows', values: [[], [['greeting', "'Hi'"], ['person', "'Emily'"]]], at: 200, dur: 1600 },
            { target: 'look', do: 'move', path: [START, LOC], at: 1800, dur: 800 },
            { target: 'locals', do: 'steps', prop: 'highlight', values: [-1, 0], at: 1800, dur: 1600 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 2700, dur: 200 },
          ],
          duration: 4800,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Functions and globals, in short',
      body: ['Every call works in its own small namespace. Read from it first, fall back to globals second — and design functions so they rarely need that fallback.'],
      blocks: [
        { type: 'checklist', items: ['Parameters and assignments inside a function are **local**', 'Locals disappear when the call ends', 'Lookup order: local → global → built-in', 'Prefer parameters over global variables'] },
      ],
      scene: {
        items: [globalsT(), localsT([['person', "'Emily'"], ['text', "'Hi, Emily'"]]), look('greeting?', LOC)],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [LOC, GLO], at: 800, dur: 900 },
            { target: 'globals', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 3600 },
          ],
          duration: 4800,
        },
      },
    },
  ],
};

export default {
  id: 'strings-functions',
  number: 3,
  title: 'Strings, Loops & Functions',
  icon: 'function',
  summary: 'Working with text, nested loops, and writing your own functions.',
  source: 'MOOC.fi part 3',
  lessons: [loopConditions, buildingStrings, stringIndexing, slicesSearch, breakContinue, nestedLoops, definingFunctions, functionsAndGlobals],
};
