// Chapter 12 — Functional Python
// Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE2.md (adapted from MOOC.fi part 12, CC BY-NC-SA).
// Every output below was checked against CPython 3.12.
//
// Shared picture language (continuity with chapters 00–04):
//   function objects = lilac boxes, names = sky tags, frames = stack layers, namespaces = tables,
//   a closure cell = a small sky chip riding on top of its function box, linked to the object it holds.

/* ───────────────────────── shared helpers ───────────────────────── */

const fnBox = (id, at, label, extra = {}) => ({ id, type: 'box', at, w: 1.9, d: 1.3, h: 0.9, color: 'lilac', label, mono: true, labelSize: 14, sub: 'function', ...extra });
const nameTag = (id, at, name, to, extra = {}) => ({ id, type: 'tag', at, name, to, color: 'sky', ...extra });
const valBox = (id, at, label, color = 'mint', extra = {}) => ({ id, type: 'box', at, w: 1.1, d: 1.1, h: 0.7, color, label, mono: true, labelSize: 14, ...extra });
const cellChip = (id, fnAt, text, extra = {}) => ({ id, type: 'chip', at: [fnAt[0], fnAt[1], 0.9], text, color: 'sky', size: 'sm', ...extra });
const frameLayer = (label, color = 'peach', sub) => ({ label, color, ...(sub ? { sub } : {}) });
const MOD = frameLayer('<module>', 'sand');
const stackOf = (id, at, layers, extra = {}) => ({ id, type: 'stack', at, w: 2.8, d: 1.4, layerH: 0.5, title: 'call stack', layers, minLayers: 3, mono: true, labelSize: 13, ...extra });
const screenOf = (id, at, lines, extra = {}) => ({ id, type: 'screen', at, w: 3.4, rows: 4, lines, title: 'Output', ...extra });
/** x of cell i in a row of n fixed-width cells centred on x0. */
const cellX = (i, n, x0, pitch) => x0 + (i - (n - 1) / 2) * pitch;
const prefixes = (arr) => arr.map((_, i) => arr.slice(0, i + 1));

/* ═════════════════════════ 1 · Functions are Objects ═════════════════════════ */

const SHOUT = ['def shout(text):', '    return text.upper() + "!"'];
const APPLY = [...SHOUT, '', 'def apply_twice(f, x):', '    return f(f(x))', '', 'apply_twice(shout, "hi")'];
const fvCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [0.4, -3.6], title: 'shout.py', lines, ...extra });
const FV_FN = [5.2, 1.2];
const fvFn = (extra = {}) => fnBox('fn-shout', FV_FN, 'shout', extra);
const fvGlobals = (rows, extra = {}) => ({ id: 'glob', type: 'table', at: [7.4, -3.6], title: 'globals', color: 'sky', rows, minRows: 2, ...extra });

// Sorting by a key: one row of products, the key function, the keys, the result.
const PRODUCTS = [['banana', '5.95'], ['apple', '3.95'], ['orange', '4.5'], ['watermelon', '4.95']];
const SORTED_P = [1, 2, 3, 0].map((i) => PRODUCTS[i]);
const P_PITCH = 2.8;
const P_X0 = 4;
const P_Y = { items: -1.2, fn: 1.4, keys: 3.6, out: 6.0 };
const pRow = (id, y, values, extra = {}) => ({ id, type: 'cells', at: [P_X0, y], values, cellW: 2.7, gap: 0.1, fontSize: 12, ...extra });
const KEY_TICK = 1000;
/** The scene of "sort calls the key once per item, then sorts by the keys". */
const keyScene = (fnLabel, call) => ({
  items: [
    pRow('items', P_Y.items, PRODUCTS.map(([n, p]) => `${n} ${p}`), { color: 'paper', label: 'products', labelSide: 'left' }),
    fnBox('key-fn', [P_X0, P_Y.fn], fnLabel, { w: 2.2, title: 'key function' }),
    pRow('keys', P_Y.keys, PRODUCTS.map(([, p]) => p), { color: 'mint', label: 'keys', labelSide: 'left', indices: false }),
    pRow('out', P_Y.out, SORTED_P.map(([n, p]) => `${n} ${p}`), { color: 'accent', label: call, indices: false }),
    { id: 'probe', type: 'chip', at: [cellX(0, 4, P_X0, P_PITCH), P_Y.items, 0.5], text: 'banana 5.95', color: 'paper', size: 'sm', layer: 5 },
  ],
  focus: ['key-fn', 'keys', 'out'],
  timeline: {
    tracks: [
      ...PRODUCTS.flatMap(([n, p], i) => {
        const x = cellX(i, 4, P_X0, P_PITCH);
        const t = 300 + i * KEY_TICK;
        return [
          { target: 'probe', do: 'move', path: [[x, P_Y.items, 0.5], [P_X0, P_Y.fn, 1.25], [x, P_Y.keys, 0.5]], at: t, dur: KEY_TICK - 150 },
          { target: 'probe', do: 'set', prop: 'text', value: `${n} ${p}`, at: t },
          { target: 'probe', do: 'set', prop: 'text', value: p, at: t + KEY_TICK / 2 },
          { target: 'probe', do: 'set', prop: 'color', value: 'paper', at: t },
          { target: 'probe', do: 'set', prop: 'color', value: 'mint', at: t + KEY_TICK / 2 },
        ];
      }),
      { target: 'items', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, -1], at: 300, dur: KEY_TICK * 5 },
      { target: 'keys', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3, 4], at: 300 + KEY_TICK / 2, dur: KEY_TICK * 5 },
      { target: 'key-fn', do: 'pulse', at: 300 + KEY_TICK / 2 },
      { target: 'key-fn', do: 'pulse', at: 300 + KEY_TICK * 1.5 },
      { target: 'key-fn', do: 'pulse', at: 300 + KEY_TICK * 2.5 },
      { target: 'key-fn', do: 'pulse', at: 300 + KEY_TICK * 3.5 },
      { target: 'probe', do: 'hide', at: 300 + KEY_TICK * 4 },
      { target: 'out', do: 'show', at: 300 + KEY_TICK * 4 + 300 },
      { target: 'out', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 300 + KEY_TICK * 4 + 300, dur: 900, ease: 'linear' },
    ],
    duration: 300 + KEY_TICK * 4 + 2600,
  },
});

// People: three objects that get reordered by their age.
const PEOPLE = [['ada', 'Ada', 36], ['linus', 'Linus', 21], ['grace', 'Grace', 85]];
const SLOT = (k) => [1.6 + k * 3.2, 1.6];
const personBox = (key, label, age, slot, extra = {}) => ({ id: `p-${key}`, type: 'box', at: SLOT(slot), w: 2.1, d: 1.4, h: 0.8, color: 'peach', label, labelSize: 14, sub: 'Person', title: `age ${age}`, ...extra });
const peopleZone = (extra = {}) => ({ id: 'people', type: 'zone', at: [4.8, 1.6], w: 10, d: 2.8, color: 'peach', label: 'people  (a list)', ...extra });
/** Move each person from its current slot to a new one, swapping around the others (in front / behind). */
const reorder = (from, to, at, dur = 1400) =>
  PEOPLE.map(([key], i) => {
    const a = SLOT(from[i]);
    const b = SLOT(to[i]);
    if (from[i] === to[i]) return null;
    const lane = to[i] > from[i] ? 3.4 : -0.2;
    return { target: `p-${key}`, do: 'move', path: [[...a, 0], [a[0], lane, 0], [b[0], lane, 0], [...b, 0]], at, dur };
  }).filter(Boolean);

const functionsAsValues = {
  id: 'functions-as-values',
  title: 'Functions are Objects',
  summary:
    'def makes an object, just like 42 or "hi" do. You can give it a second name, pass it to another function, and let sort() call it to decide the order.',
  minutes: 9,
  learn: ['A function is an object a name refers to', 'Pass a function as an argument', 'sort(key=…) calls your function once per item', 'Sort your own objects by any attribute'],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Object',
      kind: 'concept',
      title: 'def binds a name to a function object',
      learn: 0,
      body: [
        'Running `def shout(text):` builds a **function object** and binds the name `shout` to it in **globals** — the same thing `=` does for a number.',
        'A function is a value like any other. It has a type, `function`, and you can store it, inspect it and hand it around.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> shout', '<function shout at 0x104c8e2a0>', '>>> type(shout)', "<class 'function'>"] }],
      scene: {
        items: [fvCode(SHOUT, { highlight: 1 }), fvGlobals([['shout', '→ function']]), fvFn(), nameTag('n-shout', [1.6, 2.4], 'shout', 'fn-shout')],
        links: [{ id: 'l-glob', from: { id: 'glob', row: 0 }, to: 'fn-shout', kind: 'dashed' }],
        focus: ['fn-shout', 'n-shout', 'glob'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [[1, 2], 0], at: 200, dur: 2400 },
            { target: 'fn-shout', do: 'show', at: 700 },
            { target: 'glob', do: 'steps', prop: 'rows', values: [[], [['shout', '→ function']]], at: 0, dur: 2800 },
            { target: 'n-shout', do: 'show', at: 1400 },
            { target: 'fn-shout', do: 'pulse', at: 2400 },
          ],
          duration: 4600,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Two names',
      kind: 'how',
      title: 'Another name, the same function',
      body: [
        '`yell = shout` has no parentheses, so nothing is called. It binds a **second name** to the **same** function object.',
        'Calling through either name runs the same code. The object even remembers the name it was defined with: `yell.__name__` is still `\'shout\'`.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> yell = shout', '>>> yell("hi")', "'HI!'", '>>> yell is shout', 'True', '>>> yell.__name__', "'shout'"] }],
      scene: {
        items: [
          fvCode([...SHOUT, '', 'yell = shout'], { highlight: 4 }),
          fvGlobals([['shout', '→ function'], ['yell', '→ function']], { highlight: 1 }),
          fvFn(),
          nameTag('n-shout', [1.6, 2.4], 'shout', 'fn-shout'),
          nameTag('n-yell', [3.2, 4.6], 'yell', 'fn-shout'),
          { id: 'q-is', type: 'chip', at: [8.6, 3.6, 0.02], text: 'yell is shout  →  True', color: 'accent', size: 'md' },
        ],
        links: [{ id: 'l-glob', from: { id: 'glob', row: 0 }, to: 'fn-shout', kind: 'dashed' }],
        focus: ['n-yell', 'fn-shout', 'q-is'],
        timeline: {
          tracks: [
            { target: 'glob', do: 'steps', prop: 'rows', values: [[['shout', '→ function']], [['shout', '→ function'], ['yell', '→ function']]], at: 0, dur: 2000 },
            { target: 'n-yell', do: 'show', at: 1000 },
            { target: 'fn-shout', do: 'pulse', at: 1700 },
            { target: 'q-is', do: 'show', at: 2600 },
          ],
          duration: 4800,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Pass it',
      kind: 'how',
      title: 'Pass a function into another function',
      learn: 1,
      body: [
        '`apply_twice(shout, "hi")` passes the function object itself. Inside the new frame, the **parameter** `f` refers to that same object.',
        'So `f(x)` calls `shout`. `apply_twice` does not know or care which function it got; it just calls it — twice.',
      ],
      blocks: [
        { type: 'code', title: 'shout.py', code: [...APPLY.slice(0, 6), 'print(apply_twice(shout, "hi"))'].join('\n'), highlight: [4, 5] },
        { type: 'output', text: 'HI!!' },
      ],
      scene: {
        items: [
          fvCode(APPLY, { highlight: 5 }),
          fvFn(),
          nameTag('n-shout', [1.6, 2.4], 'shout', 'fn-shout'),
          { id: 'frame', type: 'zone', at: [9.6, -0.6], w: 4.4, d: 3.0, color: 'peach', label: 'apply_twice frame', fill: 0.2 },
          nameTag('n-f', [8.4, -1.2], 'f', 'fn-shout', { note: 'parameter' }),
          { id: 'val', type: 'chip', at: [10.6, 0.2, 0.02], text: '"HI!!"', color: 'butter', size: 'md' },
          nameTag('n-x', [10.6, -1.4], 'x', 'val', { lift: 44 }),
          stackOf('calls', [12.4, 3.4], [MOD, frameLayer('apply_twice'), frameLayer('shout', 'lilac')]),
        ],
        focus: ['n-f', 'fn-shout', 'calls', 'val'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [7, 5, 2, 5, 2, 5], at: 0, dur: 5400 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD], [MOD, frameLayer('apply_twice')], [MOD, frameLayer('apply_twice'), frameLayer('shout', 'lilac')], [MOD, frameLayer('apply_twice')], [MOD, frameLayer('apply_twice'), frameLayer('shout', 'lilac')], [MOD, frameLayer('apply_twice')]], at: 0, dur: 5400 },
            { target: 'frame', do: 'show', at: 900 },
            { target: 'n-f', do: 'show', at: 1100 },
            { target: 'n-x', do: 'show', at: 1100 },
            { target: 'val', do: 'steps', prop: 'text', values: ['"hi"', '"hi"', '"HI!"', '"HI!"', '"HI!!"'], at: 900, dur: 4500 },
            { target: 'fn-shout', do: 'pulse', at: 1900 },
            { target: 'fn-shout', do: 'pulse', at: 3700 },
          ],
          duration: 6800,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'f vs f()',
      kind: 'problem',
      title: 'shout is the function; shout() calls it',
      body: [
        'The name alone, `shout`, is a **reference** to the function. Adding parentheses, `shout(...)`, **calls** it right now and gives you its return value.',
        'So `apply_twice(shout(), "hi")` fails before `apply_twice` even starts: Python first tries to call `shout` with no argument.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> apply_twice(shout(), "hi")', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "TypeError: shout() missing 1 required positional argument: 'text'"] },
        { type: 'callout', tone: 'tip', text: 'Pass a function **without** parentheses. The function you pass it to decides when to call it.' },
      ],
      scene: {
        items: [
          fvFn(),
          { id: 'e-ref', type: 'chip', at: [1.2, 1.2, 0.02], text: 'shout', color: 'sky', size: 'lg' },
          { id: 'e-call', type: 'chip', at: [1.2, 4.4, 0.02], text: 'shout("hi")', color: 'sky', size: 'lg' },
          { id: 'r-call', type: 'chip', at: [5.2, 4.4, 0.02], text: '"HI!"', color: 'butter', size: 'lg', title: 'a str' },
          { id: 'e-bad', type: 'chip', at: [8.8, 3.0, 0.02], text: 'shout()  →  TypeError', color: 'rose', size: 'md' },
        ],
        links: [
          { id: 'l-ref', from: 'e-ref', to: 'fn-shout', kind: 'line', arrow: true, label: 'refers to' },
          { id: 'l-call', from: 'e-call', to: 'r-call', kind: 'flow', arrow: true, label: 'calls, gives' },
        ],
        focus: ['e-ref', 'fn-shout', 'e-call', 'r-call', 'e-bad'],
        timeline: {
          tracks: [
            { target: 'fn-shout', do: 'pulse', at: 500 },
            { target: 'r-call', do: 'show', at: 1800 },
            { target: 'e-bad', do: 'show', at: 3000 },
            { target: 'e-bad', do: 'blink', times: 2, at: 3300, dur: 700 },
          ],
          duration: 5400,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'key=',
      kind: 'how',
      title: 'sort() calls your key function',
      learn: 2,
      body: [
        'Tuples sort by their first item, so products come out in **name** order. To sort by price, pass a **key function**: `key=price`.',
        '`sort` calls `price` **once per item**, collects the returned keys, and orders the items by those keys. The items themselves are not changed.',
      ],
      blocks: [
        { type: 'code', title: 'products.py', code: 'def price(item):\n    return item[1]\n\nproducts = [("banana", 5.95), ("apple", 3.95),\n            ("orange", 4.50), ("watermelon", 4.95)]\nproducts.sort(key=price)\nprint(products)' },
        { type: 'output', text: "[('apple', 3.95), ('orange', 4.5), ('watermelon', 4.95), ('banana', 5.95)]" },
        { type: 'callout', tone: 'info', text: '`sorted(products, key=price)` does the same but returns a **new** list. Add `reverse=True` for the highest price first.' },
      ],
      scene: keyScene('price', 'sorted by key'),
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Objects',
      kind: 'example',
      title: 'Sort your own objects by an attribute',
      learn: 3,
      body: [
        'Python cannot compare two `Person` objects on its own: `<` between them raises `TypeError`. A key function tells it **what to compare**.',
        '`by_age` returns `p.age`, a number. `sort` compares those numbers and moves the **references** in the list; the objects stay where they are in memory.',
      ],
      blocks: [
        { type: 'code', title: 'people.py', runnable: false, code: 'def by_age(p):\n    return p.age\n\npeople.sort(key=by_age)\nprint([p.name for p in people])' },
        { type: 'output', text: "['Linus', 'Ada', 'Grace']" },
        { type: 'callout', tone: 'tip', text: 'The same key works with `min`, `max` and `sorted`: `max(people, key=by_age)` is Grace.' },
      ],
      scene: {
        items: [
          peopleZone(),
          ...PEOPLE.map(([k, n, a], i) => personBox(k, n, a, [1, 0, 2][i])),
          fnBox('fn-age', [4.8, -2.6], 'by_age', { title: 'key function' }),
        ],
        links: PEOPLE.map(([k]) => ({ id: `l-${k}`, from: 'fn-age', to: `p-${k}`, kind: 'dashed' })),
        focus: ['p-ada', 'p-linus', 'p-grace', 'fn-age'],
        timeline: {
          tracks: [
            ...PEOPLE.map(([k, , a], i) => ({ target: `p-${k}`, do: 'steps', prop: 'title', values: [`age ${a}`, `key ${a}`], at: 300 + i * 500, dur: 1000 })),
            ...PEOPLE.map(([k], i) => ({ target: `p-${k}`, do: 'pulse', at: 800 + i * 500 })),
            { target: 'fn-age', do: 'pulse', at: 300 },
            ...reorder([0, 1, 2], [1, 0, 2], 2600),
          ],
          duration: 5800,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Functions are values',
      body: ['A function is an **object** that a name refers to. Anything you can do with a value — bind it, pass it, store it — you can do with a function.'],
      blocks: [
        {
          type: 'checklist',
          items: ['`def` creates a function object and binds a name', '`yell = shout`: two names, one function', 'Pass the function (`shout`), not its result (`shout()`)', '`sort`, `sorted`, `min`, `max` take a `key` function', 'The key function runs once per item'],
        },
      ],
      scene: {
        items: [
          fvCode(APPLY),
          fvFn(),
          nameTag('n-shout', [1.6, 2.4], 'shout', 'fn-shout'),
          nameTag('n-yell', [3.2, 4.6], 'yell', 'fn-shout'),
          { id: 'frame', type: 'zone', at: [9.6, -0.6], w: 4.4, d: 3.0, color: 'peach', label: 'apply_twice frame', fill: 0.2 },
          nameTag('n-f', [8.4, -1.2], 'f', 'fn-shout', { note: 'parameter' }),
        ],
        timeline: {
          tracks: [
            { target: 'n-shout', do: 'pulse', at: 400 },
            { target: 'n-yell', do: 'pulse', at: 1200 },
            { target: 'n-f', do: 'pulse', at: 2000 },
            { target: 'fn-shout', do: 'pulse', at: 2800 },
          ],
          duration: 4400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 2 · Lambda Expressions ═════════════════════════ */

const LAMBDA_TOKENS = ['lambda', 'p', ':', 'p[1]'];
const lamTokens = (extra = {}) => ({
  id: 'tokens',
  type: 'cells',
  at: [2.6, -1.2],
  values: LAMBDA_TOKENS.map((v, i) => ({ v, color: i === 0 ? 'lilac' : i === 3 ? 'butter' : 'paper' })),
  indices: false,
  fontSize: 16,
  size: 1.1,
  gap: 0.15,
  span: [
    { from: 1, to: 2, label: 'parameter', color: 'sky' },
    { from: 3, to: 4, label: 'returned', color: 'accent' },
  ],
  ...extra,
});

const lambdaLesson = {
  id: 'lambda',
  title: 'Lambda Expressions',
  summary: 'lambda builds a small function in the middle of an expression. It is the natural way to write a one-off key for sorted, min or max.',
  minutes: 7,
  learn: ['lambda builds a function from one expression', 'A lambda is an ordinary function object', 'Write keys inline: key=lambda p: p.age', 'When to use def instead'],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'lambda',
      kind: 'concept',
      title: 'A function written as an expression',
      learn: 0,
      body: [
        '`lambda p: p[1]` is an **expression** that evaluates to a new function object. Before the colon: the **parameters**. After it: **one expression**, whose value is returned.',
        'There is no `def`, no name and no `return`. That is why a lambda is also called an **anonymous function**.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> lambda p: p[1]', '<function <lambda> at 0x1047b9440>', '>>> (lambda p: p[1])(("apple", 3.95))', '3.95'] },
      ],
      scene: {
        items: [lamTokens(), fnBox('fn-lam', [2.6, 3.4], '<lambda>', { w: 2.3 })],
        links: [{ id: 'l-make', from: 'tokens', to: 'fn-lam', kind: 'flow', arrow: true, label: 'evaluates to' }],
        focus: ['tokens', 'fn-lam'],
        timeline: {
          tracks: [
            { target: 'tokens', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 200, dur: 1400, ease: 'linear' },
            { target: 'tokens', do: 'steps', prop: 'highlight', values: [1, 3, -1], at: 1800, dur: 2000 },
            { target: 'fn-lam', do: 'show', at: 3000 },
            { target: 'fn-lam', do: 'pulse', at: 3500 },
          ],
          duration: 5400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Same kind',
      kind: 'how',
      title: 'lambda and def make the same object',
      learn: 1,
      body: [
        'A lambda is not a special kind of function. Both lines below build an object of type `function`, and both are called the same way.',
        'The visible difference is the **name** the object carries: `def` records `price`, a lambda records `<lambda>`.',
      ],
      blocks: [
        { type: 'code', title: 'two_ways.py', code: 'def price(item):\n    return item[1]\n\nprice2 = lambda item: item[1]\nprint(price.__name__, price2.__name__)' },
        { type: 'output', text: 'price <lambda>' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [1.6, -3.4], title: 'two_ways.py', lines: ['def price(item):', '    return item[1]', '', 'price2 = lambda item: item[1]'] },
          fnBox('fn-def', [2.4, 1.6], 'price'),
          fnBox('fn-lam', [7.4, 1.6], '<lambda>', { w: 2.3 }),
          nameTag('n-price', [0.4, 4.2], 'price', 'fn-def'),
          nameTag('n-price2', [5.2, 4.4], 'price2', 'fn-lam'),
          { id: 'cmp', type: 'grid', at: [9.6, -3.2], head: ['', 'def', 'lambda'], rows: [['type', 'function', 'function'], ['__name__', "'price'", "'<lambda>'"], ['body', 'statements', 'one expression']], title: 'compare', color: 'lilac' },
        ],
        focus: ['fn-def', 'fn-lam', 'cmp'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 4, 0], at: 200, dur: 3000 },
            { target: 'fn-def', do: 'show', at: 400 },
            { target: 'n-price', do: 'show', at: 800 },
            { target: 'fn-lam', do: 'show', at: 1400 },
            { target: 'n-price2', do: 'show', at: 1800 },
            { target: 'cmp', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 2400, dur: 3200 },
          ],
          duration: 6400,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Inline key',
      kind: 'example',
      title: 'Write the key where you use it',
      learn: 2,
      body: [
        'A key function is often needed **once**, right here. A lambda lets you write it inside the call instead of defining a named function somewhere else.',
        '`sorted` receives the lambda object and calls it once per item, exactly as it called `price` before.',
      ],
      blocks: [
        { type: 'code', title: 'products.py', code: 'products = [("banana", 5.95), ("apple", 3.95),\n            ("orange", 4.50), ("watermelon", 4.95)]\nby_price = sorted(products, key=lambda p: p[1])\nprint(by_price[0])' },
        { type: 'output', text: "('apple', 3.95)" },
      ],
      scene: keyScene('<lambda>', 'sorted(products, key=lambda p: p[1])'),
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Attributes',
      kind: 'example',
      title: 'Keys for your own objects',
      body: [
        '`lambda p: p.age` reads one attribute. Swap in `p.name` and the same list sorts alphabetically. The key decides **what** is compared; the sort does the rest.',
        'The same lambda works with `min` and `max`, which return the item with the smallest or largest key.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> [p.name for p in sorted(people, key=lambda p: p.name)]', "['Ada', 'Grace', 'Linus']", '>>> max(people, key=lambda p: p.age).name', "'Grace'"] },
        { type: 'callout', tone: 'tip', text: 'Return a tuple to sort by two things: `key=lambda p: (p.age, p.name)` compares ages first, then names.' },
      ],
      scene: {
        items: [
          peopleZone(),
          ...PEOPLE.map(([k, n, a], i) => personBox(k, n, a, i, { title: `key '${n}'` })),
          fnBox('fn-lam', [4.8, -2.6], '<lambda>', { w: 2.3, title: 'lambda p: p.name' }),
          { id: 'res', type: 'chip', at: [10.4, -1.4, 0.02], text: "max by age → 'Grace'", color: 'accent', size: 'md' },
        ],
        links: PEOPLE.map(([k]) => ({ id: `l-${k}`, from: 'fn-lam', to: `p-${k}`, kind: 'dashed' })),
        focus: ['p-ada', 'p-linus', 'p-grace', 'fn-lam', 'res'],
        timeline: {
          tracks: [
            ...PEOPLE.map(([k, n], i) => ({ target: `p-${k}`, do: 'steps', prop: 'title', values: [`key '${n}'`], at: 200 + i * 300, dur: 300 })),
            ...reorder([0, 1, 2], [0, 2, 1], 1400),
            { target: 'fn-lam', do: 'set', prop: 'title', value: 'lambda p: p.age', at: 3400 },
            ...PEOPLE.map(([k, , a], i) => ({ target: `p-${k}`, do: 'set', prop: 'title', value: `key ${a}`, at: 3600 + i * 150 })),
            { target: 'p-grace', do: 'pulse', at: 4300 },
            { target: 'res', do: 'show', at: 4500 },
          ],
          duration: 6600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Limits',
      kind: 'tradeoff',
      title: 'One expression only — then use def',
      learn: 3,
      body: [
        'A lambda body is a single **expression**. Statements such as `return`, `if` blocks, loops or assignments are not allowed, so `lambda x: return x` is a `SyntaxError`.',
        'Use a lambda for a short throwaway function. If it needs a name, several steps or a docstring, write a `def`: it is clearer and shows a real name in tracebacks.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'lambda fits', items: ['`key=lambda p: p.age`', 'one short expression', 'used once, in place'] }, right: { title: 'def is better', items: ['several statements', 'reused in many places', 'needs a name and a docstring'] } },
        { type: 'callout', tone: 'warn', text: 'Style guides (PEP 8) advise against `name = lambda …`. If you are naming it anyway, use `def`.' },
      ],
      scene: {
        items: [
          { id: 'c-bad', type: 'code', at: [0, -2.6], title: 'not allowed', lines: ['f = lambda x: return x'], marks: { 1: 'error' } },
          { id: 'c-good', type: 'code', at: [5.2, -6.8], title: 'use def', lines: ['def clamp(x):', '    if x < 0:', '        return 0', '    return x'], marks: { 1: 'run', 2: 'run', 3: 'run', 4: 'run' } },
          { id: 'e-syn', type: 'chip', at: [1.2, 0.4, 0.02], text: 'SyntaxError: invalid syntax', color: 'rose', size: 'md' },
          fnBox('fn-clamp', [6.6, -2.6], 'clamp'),
        ],
        focus: ['c-bad', 'e-syn', 'c-good', 'fn-clamp'],
        timeline: {
          tracks: [
            { target: 'e-syn', do: 'show', at: 600 },
            { target: 'e-syn', do: 'blink', times: 2, at: 900, dur: 700 },
            { target: 'c-good', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 1800, dur: 1400, ease: 'linear' },
            { target: 'fn-clamp', do: 'show', at: 3400 },
          ],
          duration: 5600,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Lambda, in short',
      body: ['`lambda params: expression` evaluates to an ordinary function object with no name of its own. It shines as a short, one-off argument.'],
      blocks: [
        {
          type: 'checklist',
          items: ['`lambda p: p[1]` makes a function object', 'The body is one expression; its value is returned', 'Same type as a `def` function; `__name__` is `<lambda>`', 'Perfect for `key=` in `sorted`, `min`, `max`', 'Anything longer: write a `def`'],
        },
      ],
      scene: {
        items: [lamTokens(), fnBox('fn-lam', [2.6, 3.4], '<lambda>', { w: 2.3 }), fnBox('fn-def', [8, 3.4], 'price')],
        links: [{ id: 'l-make', from: 'tokens', to: 'fn-lam', kind: 'flow', arrow: true }],
        timeline: {
          tracks: [
            { target: 'tokens', do: 'steps', prop: 'highlight', values: [0, 1, 3, -1], at: 200, dur: 3000 },
            { target: 'fn-lam', do: 'pulse', at: 3300 },
            { target: 'fn-def', do: 'pulse', at: 3700 },
          ],
          duration: 5000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 3 · Closures ═════════════════════════ */

const CLO_CODE = ['def make_multiplier(k):', '    def mul(x):', '        return x * k', '    return mul', '', 'double = make_multiplier(2)', 'print(double(5))'];
const cloCode = (extra = {}) => ({ id: 'code', type: 'code', at: [0.6, -3.8], title: 'closure.py', lines: CLO_CODE, ...extra });
const MUL_AT = [8.4, 3.0];
const MUL3_AT = [12.2, 3.0];
const cloMul = (extra = {}) => fnBox('fn-mul', MUL_AT, 'mul', extra);
const cloInt = (extra = {}) => valBox('int2', [8.4, 0.2], '2', 'mint', extra);
const cloCell = (extra = {}) => cellChip('cell-k', MUL_AT, 'cell · k', extra);
const cloCellLink = { id: 'l-cell', from: 'cell-k', to: 'int2', kind: 'line', arrow: true, color: 'sky', z: 0.9 };
const cloFrame = (extra = {}) => ({ id: 'frame', type: 'zone', at: [3.6, 2.4], w: 4.4, d: 3.2, color: 'peach', label: 'make_multiplier frame', fill: 0.2, ...extra });
const MM = frameLayer('make_multiplier');
const cloStack = (layers, extra = {}) => stackOf('calls', [13, -0.6], layers, extra);

const CNT_BAD = ['def make_counter():', '    count = 0', '    def increment():', '        count += 1', '        return count', '    return increment', '', 'c = make_counter()', 'c()'];
const CNT_OK = ['def make_counter():', '    count = 0', '    def increment():', '        nonlocal count', '        count += 1', '        return count', '    return increment', '', 'c = make_counter()', 'print(c(), c(), c())'];
const INC_AT = [7.6, 2.4];
const INC = frameLayer('increment', 'lilac');

const closures = {
  id: 'closures',
  title: 'Closures',
  summary:
    'A function defined inside another function can use the outer function’s variables — even after the outer call has returned. Python keeps those variables alive in cells.',
  minutes: 10,
  learn: ['A def inside a def builds a new function each call', 'An inner function remembers enclosing variables', 'Cells keep those variables alive', 'nonlocal lets the inner function rebind them'],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Inner def',
      kind: 'concept',
      title: 'A function that builds a function',
      learn: 0,
      body: [
        '`make_multiplier(2)` pushes a frame with the local `k = 2`. Inside, the `def mul` line runs like any statement: it builds a **new function object** and binds the local name `mul`.',
        'Then `return mul` hands that object back to the caller. The outer function is a small **factory** for functions.',
      ],
      blocks: [{ type: 'code', title: 'closure.py', code: CLO_CODE.slice(0, 6).join('\n'), highlight: [2, 4] }],
      scene: {
        items: [
          cloCode({ highlight: 4 }),
          cloStack([MOD, MM]),
          cloFrame(),
          cloInt(),
          cloMul(),
          nameTag('n-k', [2.4, 1.6], 'k', 'int2'),
          nameTag('n-mul', [4.6, 3.2], 'mul', 'fn-mul'),
        ],
        focus: ['frame', 'fn-mul', 'n-mul'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [6, 1, 2, 4], at: 0, dur: 4000 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD], [MOD, MM]], at: 0, dur: 2000 },
            { target: 'frame', do: 'show', at: 1000 },
            { target: 'int2', do: 'show', at: 1000 },
            { target: 'n-k', do: 'show', at: 1300 },
            { target: 'fn-mul', do: 'show', at: 2000 },
            { target: 'n-mul', do: 'show', at: 2400 },
            { target: 'fn-mul', do: 'pulse', at: 3200 },
          ],
          duration: 5400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Cell',
      kind: 'how',
      title: 'The frame pops, k survives in a cell',
      learn: [1, 2],
      body: [
        'The compiler saw that `mul` uses `k`, a variable of the enclosing function. So `k` is not stored as a plain local: it lives in a **cell**, a tiny box that both the frame and `mul` refer to.',
        'When `make_multiplier` returns, its frame is popped — but `mul` still carries the cell, so the object `2` stays alive. A function plus the cells it carries is a **closure**.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: '`k` is a **free variable** of `mul`: used inside it, but bound in an enclosing function.' }],
      scene: {
        items: [
          cloCode({ highlight: 6 }),
          cloStack([MOD]),
          cloFrame(),
          cloInt(),
          cloMul(),
          cloCell(),
          nameTag('n-k', [2.4, 1.6], 'k', 'cell-k'),
          nameTag('n-mul', [4.6, 3.2], 'mul', 'fn-mul'),
          nameTag('n-double', [4.2, 6.0], 'double', 'fn-mul'),
        ],
        links: [cloCellLink],
        focus: ['cell-k', 'fn-mul', 'int2', 'n-double'],
        timeline: {
          tracks: [
            { target: 'cell-k', do: 'show', at: 300 },
            { target: 'n-k', do: 'steps', prop: 'to', values: ['int2', 'cell-k'], at: 300, dur: 1600 },
            { target: 'cell-k', do: 'pulse', at: 1400 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [4, 6], at: 0, dur: 5200 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD, MM], [MOD]], at: 0, dur: 5200 },
            { target: 'frame', do: 'hide', at: 2600 },
            { target: 'n-k', do: 'hide', at: 2600 },
            { target: 'n-mul', do: 'hide', at: 2600 },
            { target: 'n-double', do: 'show', at: 3000 },
            { target: 'int2', do: 'pulse', at: 3700 },
          ],
          duration: 5600,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Factory',
      kind: 'example',
      title: 'Each call makes a new closure',
      body: [
        'Every call of `make_multiplier` runs `def mul` again, so it builds a **separate** function object with its **own** cell. `double` remembers 2; `triple` remembers 3.',
        'Inside `mul`, the name `k` is looked up through the function’s own cell. That is why the two functions give different answers to the same argument.',
      ],
      blocks: [
        { type: 'code', title: 'closure.py', code: [...CLO_CODE.slice(0, 5), 'double = make_multiplier(2)', 'triple = make_multiplier(3)', 'print(double(5), triple(5))'].join('\n'), highlight: [6, 7] },
        { type: 'output', text: '10 15' },
      ],
      scene: {
        items: [
          cloCode({ lines: [...CLO_CODE.slice(0, 5), 'double = make_multiplier(2)', 'triple = make_multiplier(3)', 'print(double(5), triple(5))'], highlight: 8 }),
          cloInt(),
          cloMul(),
          cloCell(),
          valBox('int3', [MUL3_AT[0], 0.2], '3'),
          fnBox('fn-mul3', MUL3_AT, 'mul'),
          cellChip('cell-k3', MUL3_AT, 'cell · k'),
          nameTag('n-double', [4.2, 6.0], 'double', 'fn-mul'),
          nameTag('n-triple', [9.8, 6.4], 'triple', 'fn-mul3'),
          screenOf('term', [3.4, 1.4], ['10 15'], { rows: 2, w: 2.8 }),
        ],
        links: [cloCellLink, { id: 'l-cell3', from: 'cell-k3', to: 'int3', kind: 'line', arrow: true, color: 'sky', z: 0.9 }],
        focus: ['fn-mul', 'fn-mul3', 'cell-k', 'cell-k3', 'term'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [6, 7, 8], at: 0, dur: 3600 },
            { target: 'fn-mul3', do: 'show', at: 1200 },
            { target: 'cell-k3', do: 'show', at: 1300 },
            { target: 'int3', do: 'show', at: 1200 },
            { target: 'n-triple', do: 'show', at: 1600 },
            { target: 'cell-k', do: 'pulse', at: 2500 },
            { target: 'cell-k3', do: 'pulse', at: 3100 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['10'], ['10 15']], at: 2400, dur: 1500 },
          ],
          duration: 5400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Inspect',
      kind: 'depth',
      title: 'Look inside: __closure__',
      body: [
        'The cells are not hidden magic; the function object exposes them. `__code__.co_freevars` lists the free variable names, and `__closure__` holds one cell per name.',
        'A cell’s `cell_contents` is the object it currently refers to.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> double.__code__.co_freevars', "('k',)", '>>> double.__closure__', '(<cell at 0x10676ce50: int object at 0x101a3c368>,)', '>>> double.__closure__[0].cell_contents', '2'] },
      ],
      scene: {
        items: [
          cloInt(),
          cloMul(),
          cloCell(),
          nameTag('n-double', [4.2, 6.0], 'double', 'fn-mul'),
          { id: 'attrs', type: 'table', at: [2.6, -1.6], title: 'double', color: 'lilac', rows: [['__name__', "'mul'"], ['__code__.co_freevars', "('k',)"], ['__closure__', '(<cell>,)'], ['…[0].cell_contents', '2']] },
        ],
        links: [cloCellLink, { id: 'l-attrs', from: 'attrs', to: 'fn-mul', kind: 'dashed', route: 'yx' }],
        focus: ['attrs', 'fn-mul', 'cell-k', 'int2'],
        timeline: {
          tracks: [
            { target: 'attrs', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3], at: 300, dur: 4400 },
            { target: 'fn-mul', do: 'pulse', at: 400 },
            { target: 'fn-mul', do: 'pulse', at: 1500 },
            { target: 'cell-k', do: 'pulse', at: 2600 },
            { target: 'int2', do: 'pulse', at: 3700 },
          ],
          duration: 5800,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Pitfall',
      kind: 'problem',
      title: 'Assigning makes a name local',
      body: [
        'Python decides at compile time: a name that is **assigned** anywhere in a function is **local** to that function. `count += 1` assigns, so `count` is a local of `increment` — not the outer `count`.',
        'No cell is made. When the line runs, it must first read the local `count`, which has no value yet.',
      ],
      blocks: [
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 counter.py', 'Traceback (most recent call last):', '  ...', '    count += 1', '    ^^^^^', "UnboundLocalError: cannot access local variable 'count'", '  where it is not associated with a value'] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.4, -3.6], title: 'counter.py', lines: CNT_BAD, highlight: 4, marks: { 4: 'error' } },
          stackOf('calls', [11.6, 2.4], [MOD, INC]),
          fnBox('fn-inc', INC_AT, 'increment', { w: 2.4 }),
          nameTag('n-c', [4.6, 4.4], 'c', 'fn-inc'),
          { id: 'loc', type: 'table', at: [8.4, -2.4], title: 'locals of increment', color: 'lilac', rows: [['count', '(no value)']], highlight: 0 },
          { id: 'err', type: 'chip', at: [8.4, 4.8, 0.02], text: 'UnboundLocalError', color: 'rose', size: 'md' },
        ],
        focus: ['code', 'loc', 'err'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [9, 4], at: 0, dur: 1600 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD], [MOD, INC]], at: 0, dur: 1600 },
            { target: 'loc', do: 'show', at: 900 },
            { target: 'err', do: 'show', at: 2000 },
            { target: 'err', do: 'blink', times: 2, at: 2300, dur: 700 },
          ],
          duration: 4800,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'nonlocal',
      kind: 'how',
      title: 'nonlocal rebinds the cell',
      learn: 3,
      body: [
        '`nonlocal count` tells the compiler: `count` belongs to the **enclosing** function. Now `count` lives in a cell, and `count += 1` makes that cell refer to a **new** int.',
        'The closure keeps state between calls: each `c()` bumps the same cell. A second `make_counter()` would build a fresh, independent cell.',
      ],
      blocks: [
        { type: 'code', title: 'counter.py', code: CNT_OK.join('\n'), highlight: 4 },
        { type: 'output', text: '1 2 3' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.4, -3.8], title: 'counter.py', lines: CNT_OK, highlight: 5 },
          stackOf('calls', [11.6, 2.4], [MOD]),
          fnBox('fn-inc', INC_AT, 'increment', { w: 2.4 }),
          cellChip('cell-c', INC_AT, 'cell · count'),
          valBox('cnt', [7.6, -0.6], '3'),
          nameTag('n-c', [4.6, 4.4], 'c', 'fn-inc'),
          screenOf('term', [3.6, 1.0], ['1 2 3'], { rows: 2, w: 2.8 }),
        ],
        links: [{ id: 'l-cell', from: 'cell-c', to: 'cnt', kind: 'line', arrow: true, color: 'sky', z: 0.9 }],
        focus: ['cell-c', 'cnt', 'calls', 'term'],
        timeline: {
          tracks: [
            { target: 'cnt', do: 'steps', prop: 'label', values: ['0', '1', '1', '2', '2', '3'], at: 0, dur: 5400 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD], [MOD, INC], [MOD], [MOD, INC], [MOD], [MOD, INC], [MOD]], at: 0, dur: 6300 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [10, 5, 10, 5, 10, 5, 10], at: 0, dur: 6300 },
            { target: 'cell-c', do: 'pulse', at: 900 },
            { target: 'cell-c', do: 'pulse', at: 2700 },
            { target: 'cell-c', do: 'pulse', at: 4500 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['1'], ['1'], ['1 2'], ['1 2'], ['1 2 3']], at: 0, dur: 5400 },
          ],
          duration: 7400,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'A function plus its cells',
      body: ['A **closure** is an inner function together with the cells of the enclosing variables it uses. The cells outlive the frame that created them.'],
      blocks: [
        {
          type: 'checklist',
          items: ['`def` inside a function builds a new function on every call', 'Variables used by an inner function live in **cells**', 'The cells survive after the outer frame is popped', 'Inspect them with `__closure__` and `cell_contents`', 'Assigning makes a name local; `nonlocal` rebinds the outer one'],
        },
      ],
      scene: {
        items: [
          cloInt(),
          cloMul(),
          cloCell(),
          valBox('int3', [MUL3_AT[0], 0.2], '3'),
          fnBox('fn-mul3', MUL3_AT, 'mul'),
          cellChip('cell-k3', MUL3_AT, 'cell · k'),
          nameTag('n-double', [4.2, 6.0], 'double', 'fn-mul'),
          nameTag('n-triple', [9.8, 6.4], 'triple', 'fn-mul3'),
        ],
        links: [cloCellLink, { id: 'l-cell3', from: 'cell-k3', to: 'int3', kind: 'line', arrow: true, color: 'sky', z: 0.9 }],
        timeline: {
          tracks: [
            { target: 'cell-k', do: 'pulse', at: 500 },
            { target: 'int2', do: 'pulse', at: 1000 },
            { target: 'cell-k3', do: 'pulse', at: 1800 },
            { target: 'int3', do: 'pulse', at: 2300 },
          ],
          duration: 4200,
        },
      },
    },
  ],
};

/* ═════════════════════════ 4 · Decorators ═════════════════════════ */

const LOUD = ['def loud(func):', '    def wrapper(*args, **kwargs):', '        print("calling", func.__name__)', '        result = func(*args, **kwargs)', '        print("done")', '        return result', '    return wrapper'];
const DEC_CODE = [...LOUD, '', '@loud', 'def greet(name):', '    return f"Hi {name}"'];
const decCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [-2.4, -3.6], title: 'loud.py', lines, fontSize: 12, lineH: 0.44, ...extra });
const ORIG_AT = [2.6, 3.4];
const LOUD_AT = [5.4, 0.6];
const WRAP_AT = [8.2, -2.2];
const decOrig = (extra = {}) => fnBox('fn-orig', ORIG_AT, 'greet', extra);
const decLoud = (extra = {}) => fnBox('fn-loud', LOUD_AT, 'loud', extra);
const decWrap = (extra = {}) => fnBox('fn-wrap', WRAP_AT, 'wrapper', { w: 2.4, d: 1.6, h: 1.0, ...extra });
const decCell = (extra = {}) => ({ id: 'cell-f', type: 'chip', at: [WRAP_AT[0], WRAP_AT[1], 1.0], text: 'cell · func', color: 'sky', size: 'sm', ...extra });
const decCellLink = { id: 'l-func', from: 'cell-f', to: 'fn-orig', kind: 'line', arrow: true, color: 'sky', via: [[WRAP_AT[0] - 0.6, WRAP_AT[1] + 0.6, 2.1], [ORIG_AT[0] + 0.6, ORIG_AT[1] - 0.6, 2.1]], z: 1.0 };
const decTag = (to, extra = {}) => nameTag('n-greet', [6.6, 4.4], 'greet', to, extra);
const WR = frameLayer('wrapper', 'lilac');
const GR = frameLayer('greet', 'lilac');

const TIMED = ['import time', '', 'def timed(func):', '    def wrapper(*args, **kwargs):', '        start = time.perf_counter()', '        result = func(*args, **kwargs)', '        elapsed = time.perf_counter() - start', '        print(f"{func.__name__} took {elapsed:.3f} s")', '        return result', '    return wrapper', '', '@timed', 'def total(n):', '    return sum(range(n))', '', 'total(10_000_000)'];
const WRAPS = ['import functools', '', 'def loud(func):', '    @functools.wraps(func)', '    def wrapper(*args, **kwargs):', '        ...', '    return wrapper'];

const decorators = {
  id: 'decorators',
  title: 'Decorators',
  summary:
    'A decorator takes a function and returns a new one that wraps it. The @ line is shorthand for rebinding the name to that wrapper, so every call runs extra code around the original.',
  minutes: 10,
  learn: ['A decorator takes a function and returns a function', '@deco is shorthand for f = deco(f)', 'The wrapper runs code around every call', 'functools.wraps keeps the name and docstring'],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Wrapper',
      kind: 'concept',
      title: 'A function that wraps a function',
      learn: 0,
      body: [
        '`loud` takes a function `func` and builds a new function, `wrapper`, that prints a line, calls `func`, prints again and passes the result back.',
        '`wrapper` is a **closure**: its cell `func` refers to the original. `loud` returns the wrapper. A function like this is called a **decorator**.',
      ],
      blocks: [{ type: 'code', title: 'loud.py', code: LOUD.join('\n'), highlight: [2, 4, 7] }],
      scene: {
        items: [
          decCode(LOUD, { highlight: 7 }),
          decOrig(),
          decLoud(),
          decWrap(),
          decCell(),
          { id: 'arg', type: 'chip', at: [ORIG_AT[0], ORIG_AT[1], 1.0], text: 'func', color: 'sky', size: 'sm', layer: 5 },
        ],
        links: [
          { id: 'l-in', from: 'fn-orig', to: 'fn-loud', kind: 'flow', arrow: true, label: 'passed in' },
          { id: 'l-out', from: 'fn-loud', to: 'fn-wrap', kind: 'flow', arrow: true, label: 'returns' },
          decCellLink,
        ],
        focus: ['fn-loud', 'fn-wrap', 'cell-f'],
        timeline: {
          tracks: [
            { target: 'arg', do: 'move', path: [[ORIG_AT[0], ORIG_AT[1], 1.0], [LOUD_AT[0], LOUD_AT[1], 1.0]], at: 300, dur: 900 },
            { target: 'arg', do: 'hide', at: 1300 },
            { target: 'fn-loud', do: 'pulse', at: 1300 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 7], at: 300, dur: 3000 },
            { target: 'fn-wrap', do: 'show', at: 2000 },
            { target: 'cell-f', do: 'show', at: 2400 },
            { target: 'cell-f', do: 'pulse', at: 3000 },
          ],
          duration: 5200,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: '@ syntax',
      kind: 'how',
      title: '@loud means greet = loud(greet)',
      learn: 1,
      body: [
        'Writing `@loud` above a `def` first builds the function `greet` as usual. Then Python calls `loud(greet)` and binds the name `greet` to whatever comes back.',
        'So the name **moves**: `greet` now refers to the wrapper. The original function is still alive, reachable only through the wrapper’s cell.',
      ],
      blocks: [
        { type: 'code', title: 'two spellings, one meaning', runnable: false, code: '@loud\ndef greet(name):\n    return f"Hi {name}"\n\n# means exactly:\ndef greet(name):\n    return f"Hi {name}"\ngreet = loud(greet)' },
      ],
      scene: {
        items: [decCode(DEC_CODE, { highlight: [9, 10] }), decOrig(), decLoud(), decWrap(), decCell(), decTag('fn-wrap')],
        links: [decCellLink],
        focus: ['n-greet', 'fn-wrap', 'fn-orig'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [[10, 11], 9, [9, 10]], at: 0, dur: 3600 },
            { target: 'fn-wrap', do: 'show', at: 1300 },
            { target: 'cell-f', do: 'show', at: 1500 },
            { target: 'n-greet', do: 'steps', prop: 'to', values: ['fn-orig', 'fn-orig', 'fn-wrap'], at: 0, dur: 3600 },
            { target: 'n-greet', do: 'pulse', at: 2500 },
            { target: 'fn-orig', do: 'pulse', at: 3400 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Call',
      kind: 'example',
      title: 'Every call goes through the wrapper',
      learn: 2,
      body: [
        '`greet("Ada")` now calls the **wrapper**. It prints `calling greet`, calls the original through its cell, prints `done` and returns the original’s result.',
        '`*args, **kwargs` collect whatever arguments the caller passed and forward them unchanged, so one wrapper fits functions of any signature.',
      ],
      blocks: [
        { type: 'code', title: 'loud.py', runnable: false, code: '# loud and @loud greet as before\nprint(greet("Ada"))' },
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 loud.py', 'calling greet', 'done', 'Hi Ada'] },
      ],
      scene: {
        items: [
          decCode([...DEC_CODE, '', 'print(greet("Ada"))'], { highlight: 13 }),
          decOrig(),
          decWrap(),
          decCell(),
          decTag('fn-wrap'),
          stackOf('calls', LOUD_AT, [MOD, WR, GR]),
          screenOf('term', [11.6, -4.4], ['calling greet', 'done', 'Hi Ada']),
        ],
        links: [decCellLink],
        focus: ['calls', 'fn-wrap', 'fn-orig', 'term'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD], [MOD, WR], [MOD, WR, GR], [MOD, WR], [MOD]], at: 0, dur: 5000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [13, 3, 11, 5, 13], at: 0, dur: 5000 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['calling greet'], ['calling greet'], ['calling greet', 'done'], ['calling greet', 'done', 'Hi Ada']], at: 0, dur: 5000 },
            { target: 'fn-wrap', do: 'pulse', at: 1000 },
            { target: 'cell-f', do: 'pulse', at: 1800 },
            { target: 'fn-orig', do: 'pulse', at: 2200 },
          ],
          duration: 6400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Timing',
      kind: 'example',
      title: 'A decorator that times any function',
      body: [
        'Decorators shine for code you want around **many** functions: timing, logging, checking arguments, caching. Write it once, then add one `@` line where needed.',
        '`timed` reads a clock before and after the call and prints the difference. `total` itself does not change at all.',
      ],
      blocks: [
        { type: 'code', title: 'timed.py', code: TIMED.join('\n'), highlight: [5, 7, 8] },
        { type: 'output', text: 'total took 0.116 s' },
        { type: 'callout', tone: 'info', text: 'The time varies from machine to machine and run to run. `time.perf_counter()` is the clock meant for measuring short intervals.' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [-2.8, -3.8], title: 'timed.py', lines: TIMED.slice(2, 14), fontSize: 11.5, lineH: 0.42 },
          fnBox('fn-orig', ORIG_AT, 'total'),
          decWrap(),
          decCell(),
          nameTag('n-greet', [6.6, 4.4], 'total', 'fn-wrap'),
          stackOf('calls', LOUD_AT, [MOD, WR, frameLayer('total', 'lilac')]),
          { id: 'clock', type: 'chip', at: [10.6, 0.4, 0.02], text: '0.116 s', color: 'accent', size: 'lg', title: 'elapsed' },
        ],
        links: [decCellLink],
        focus: ['calls', 'clock', 'fn-wrap'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD], [MOD, WR], [MOD, WR, frameLayer('total', 'lilac')], [MOD, WR], [MOD]], at: 0, dur: 5000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3, 4, 6, 7], at: 0, dur: 5000 },
            { target: 'clock', do: 'count', from: 0, to: 0.116, decimals: 3, format: '{n} s', at: 2000, dur: 1000, ease: 'linear' },
            { target: 'clock', do: 'pulse', at: 3200 },
          ],
          duration: 6400,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Lost name',
      kind: 'problem',
      title: 'The wrapper hides the original’s identity',
      body: [
        'After decorating, the name `greet` refers to the wrapper — so introspection describes the **wrapper**. Its `__name__` is `\'wrapper\'`, its docstring is missing, and `help(greet)` shows `wrapper(*args, **kwargs)`.',
        'Debuggers, logs and documentation tools all read these attributes, so a bare wrapper makes them misleading.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> greet.__name__', "'wrapper'", '>>> greet.__doc__', '>>> import inspect; inspect.signature(greet)', '<Signature (*args, **kwargs)>'] }],
      scene: {
        items: [
          decOrig({ title: "__name__ 'greet'" }),
          decWrap({ title: "__name__ 'wrapper'" }),
          decCell(),
          decTag('fn-wrap'),
          { id: 'q', type: 'chip', at: [10.6, 0.6, 0.02], text: "greet.__name__  →  'wrapper'", color: 'rose', size: 'md' },
        ],
        links: [decCellLink],
        focus: ['fn-wrap', 'n-greet', 'q'],
        timeline: {
          tracks: [
            { target: 'n-greet', do: 'pulse', at: 400 },
            { target: 'fn-wrap', do: 'pulse', at: 1000 },
            { target: 'q', do: 'show', at: 1600 },
            { target: 'q', do: 'blink', times: 2, at: 1900, dur: 700 },
          ],
          duration: 4600,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'wraps',
      kind: 'how',
      title: 'functools.wraps copies the identity',
      learn: 3,
      body: [
        '`@functools.wraps(func)` on the wrapper copies the original’s `__name__`, `__qualname__`, `__doc__`, `__module__` and annotations onto the wrapper, and sets `__wrapped__` to the original.',
        'The wrapper still does its job; it now just **introduces itself** as the function it wraps. Use it in every decorator you write.',
      ],
      blocks: [
        { type: 'code', title: 'loud.py', runnable: false, code: WRAPS.join('\n'), highlight: 4 },
        { type: 'terminal', title: 'Python shell', lines: ['>>> greet.__name__', "'greet'", '>>> inspect.signature(greet)', '<Signature (name)>'] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [-2.4, -3.6], title: 'loud.py', lines: WRAPS, highlight: 4 },
          decOrig({ title: "__name__ 'greet'" }),
          decWrap({ title: "__name__ 'greet'" }),
          decCell(),
          decTag('fn-wrap'),
          { id: 'copy', type: 'chip', at: [ORIG_AT[0], ORIG_AT[1], 1.0], text: '__name__, __doc__', color: 'lilac', size: 'sm', layer: 5 },
          { id: 'q', type: 'chip', at: [10.6, 0.6, 0.02], text: "greet.__name__  →  'greet'", color: 'mint', size: 'md' },
        ],
        links: [decCellLink, { id: 'l-wrapped', from: 'fn-wrap', to: 'fn-orig', kind: 'dashed', arrow: true, label: '__wrapped__', z: 0.5 }],
        focus: ['fn-wrap', 'copy', 'q'],
        timeline: {
          tracks: [
            { target: 'fn-wrap', do: 'set', prop: 'title', value: "__name__ 'wrapper'", at: 0 },
            { target: 'copy', do: 'show', at: 400 },
            { target: 'copy', do: 'move', path: [[ORIG_AT[0], ORIG_AT[1], 1.0], [LOUD_AT[0], LOUD_AT[1], 2.4], [WRAP_AT[0], WRAP_AT[1], 1.4]], at: 400, dur: 1400 },
            { target: 'copy', do: 'hide', at: 1900 },
            { target: 'fn-wrap', do: 'set', prop: 'title', value: "__name__ 'greet'", at: 1900 },
            { target: 'fn-wrap', do: 'pulse', at: 1900 },
            { target: 'l-wrapped', do: 'show', at: 2600 },
            { target: 'q', do: 'show', at: 3200 },
          ],
          duration: 5400,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Decorators, in short',
      body: ['A decorator is a function that takes a function and returns a replacement — usually a closure that calls the original. `@deco` rebinds the name to that replacement.'],
      blocks: [
        {
          type: 'checklist',
          items: ['`@deco` above `def f` means `f = deco(f)`', 'The wrapper is a closure; its cell holds the original', '`*args, **kwargs` forward any arguments', 'Every call of `f` now runs the wrapper first', 'Add `@functools.wraps(func)` to keep the name and docstring'],
        },
      ],
      scene: {
        items: [decCode(DEC_CODE), decOrig(), decLoud(), decWrap({ title: "__name__ 'greet'" }), decCell(), decTag('fn-wrap')],
        links: [decCellLink],
        timeline: {
          tracks: [
            { target: 'n-greet', do: 'steps', prop: 'to', values: ['fn-orig', 'fn-wrap'], at: 300, dur: 2400 },
            { target: 'fn-loud', do: 'pulse', at: 1000 },
            { target: 'cell-f', do: 'pulse', at: 2600 },
          ],
          duration: 4400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 5 · Generators ═════════════════════════ */

const GEN_CODE = ['def counter(limit):', '    n = 0', '    while n <= limit:', '        yield n', '        n += 1', '', 'numbers = counter(2)', 'print(next(numbers))', 'print(next(numbers))', 'print(next(numbers))', 'print(next(numbers))'];
const genCode = (extra = {}) => ({ id: 'code', type: 'code', at: [-4.2, -1.4], title: 'counter.py', lines: GEN_CODE, fontSize: 12.5, lineH: 0.46, ...extra });
const G_ACTIVE = [4.4, -2.0];
const G_PARK = [8.8, -4.2];
const GEN_AT = [10.6, -1.4];
const genStack = (layers) => stackOf('calls', [2.0, 1.8], layers, { minLayers: 2 });
const genFrame = (rows, extra = {}) => ({ id: 'gframe', type: 'table', at: G_PARK, title: 'frame · counter', color: 'gray', rows, minRows: 3, w: 4.4, fontSize: 16, rowH: 0.6, titleH: 0.6, ...extra });
const genObj = (extra = {}) => ({ id: 'gen', type: 'box', at: GEN_AT, w: 2.2, d: 1.4, h: 0.8, color: 'lilac', label: 'generator', mono: true, labelSize: 13, ...extra });
const genTag = (extra = {}) => nameTag('n-numbers', [7.6, 2.0], 'numbers', 'gen', extra);
const genScreen = (lines, extra = {}) => screenOf('term', [-1.4, 3.8], lines, { w: 2.6, rows: 4, ...extra });
const genLinks = [{ id: 'l-gi', from: 'gen', to: 'gframe', kind: 'dashed', label: 'gi_frame' }];
const CO = frameLayer('counter', 'lilac');
const R = (n, at) => [['limit', '2'], ['n', n], ['resume at', at]];
const R0 = R('—', 'line 1');

/**
 * One next() call: the parked frame glides onto the stack, runs `lines`, hands `value` out to the
 * screen and is parked again (or discarded when `stop`).
 */
const shuttle = ({ t0 = 0, call, lines, rows, value, screen, stop = false }) => {
  const T = 650;
  const tRun = t0 + 700;
  const tOut = tRun + lines.length * T;
  return {
    end: tOut + 1100,
    tracks: [
      { target: 'code', do: 'steps', prop: 'highlight', values: [call, ...lines, call], at: t0, dur: 700 + (lines.length + 1) * T },
      { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD], [MOD, CO]], at: t0, dur: 1000 },
      { target: 'calls', do: 'set', prop: 'layers', value: [MOD], at: tOut + 600 },
      { target: 'gframe', do: 'move', path: [[...G_PARK, 0], [...G_ACTIVE, 0]], at: t0 + 300, dur: 500 },
      { target: 'gframe', do: 'set', prop: 'color', value: 'accent', at: t0 + 500 },
      { target: 'gframe', do: 'steps', prop: 'rows', values: rows, at: tRun, dur: lines.length * T },
      ...(stop
        ? [{ target: 'gframe', do: 'hide', at: tOut + 300 }]
        : [
            { target: 'gframe', do: 'set', prop: 'color', value: 'gray', at: tOut + 600 },
            { target: 'gframe', do: 'move', path: [[...G_ACTIVE, 0], [...G_PARK, 0]], at: tOut + 600, dur: 500 },
          ]),
      ...(value === undefined
        ? []
        : [
            { target: 'val', do: 'show', at: tOut },
            { target: 'val', do: 'set', prop: 'text', value, at: tOut },
            { target: 'val', do: 'move', path: [[G_ACTIVE[0], G_ACTIVE[1] + 1, 1.2], [-1.4, 3.4, 1.4]], at: tOut, dur: 600 },
            { target: 'val', do: 'hide', at: tOut + 650 },
          ]),
      ...(screen ? [{ target: 'term', do: 'set', prop: 'lines', value: screen, at: tOut + 650 }] : []),
    ],
  };
};
const valChip = { id: 'val', type: 'chip', at: [G_ACTIVE[0], G_ACTIVE[1] + 1, 1.2], text: '0', color: 'mint', size: 'md', layer: 6 };

const NEXT1 = shuttle({ t0: 300, call: 8, lines: [2, 3, 4], rows: [R('0', '(running)'), R('0', '(running)'), R('0', 'after line 4')], value: '0', screen: ['0'] });
const NEXT2 = shuttle({ t0: 300, call: 9, lines: [5, 3, 4], rows: [R('1', '(running)'), R('1', '(running)'), R('1', 'after line 4')], value: '1', screen: ['0', '1'] });
const NEXT4 = shuttle({ t0: 300, call: 11, lines: [5, 3], rows: [R('3', '(running)'), R('3', 'end')], stop: true });

const FOR_CODE = ['def counter(limit):', '    n = 0', '    while n <= limit:', '        yield n', '        n += 1', '', 'for value in counter(2):', '    print(value)'];
const NAT_CODE = ['def naturals():', '    n = 0', '    while True:', '        yield n', '        n += 1', '', 'gen = naturals()', 'for _ in range(5):', '    print(next(gen))'];

const generators = {
  id: 'generators',
  title: 'Generators',
  summary:
    'A function with yield does not run when you call it. It hands you a generator: a paused frame that runs to the next yield each time you ask, keeping its local variables in between.',
  minutes: 10,
  learn: ['yield turns a function into a generator function', 'next() resumes the frame up to the next yield', 'The frame keeps its locals between calls', 'StopIteration, for loops and endless generators'],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'yield',
      kind: 'concept',
      title: 'Calling it runs nothing — yet',
      learn: 0,
      body: [
        'Because its body contains `yield`, `counter` is a **generator function**. Calling `counter(2)` does not run a single line of the body.',
        'Instead Python builds a **frame** for it, binds `limit = 2`, parks the frame at line 1, and wraps it in a **generator object**.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> numbers = counter(2)', '>>> numbers', '<generator object counter at 0x10a6b1a40>', '>>> numbers.gi_frame.f_locals', "{'limit': 2}"] }],
      scene: {
        items: [genCode({ highlight: 7 }), genStack([MOD]), genFrame(R0), genObj(), genTag(), genScreen([])],
        links: genLinks,
        focus: ['gen', 'gframe', 'n-numbers'],
        timeline: {
          tracks: [
            { target: 'gen', do: 'show', at: 400 },
            { target: 'gframe', do: 'show', at: 1000 },
            { target: 'gframe', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 1000, dur: 1200, ease: 'linear' },
            { target: 'n-numbers', do: 'show', at: 2400 },
            { target: 'gen', do: 'pulse', at: 3000 },
          ],
          duration: 4800,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'next()',
      kind: 'how',
      title: 'next() runs the frame to the next yield',
      learn: 1,
      body: [
        '`next(numbers)` takes the parked frame and **pushes** it onto the call stack. The body runs from where it was: `n = 0`, the loop test, then `yield n`.',
        '`yield` hands the value `0` to the caller and **suspends** the frame. It is popped off the stack and parked again, frozen just after line 4.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'While it runs, `numbers.gi_running` is `True`. Parked between calls, `numbers.gi_suspended` is `True`.' }],
      scene: {
        items: [genCode({ highlight: 8 }), genStack([MOD]), genFrame(R('0', 'after line 4')), genObj(), genTag(), genScreen(['0']), valChip],
        links: genLinks,
        focus: ['gframe', 'calls', 'code', 'term'],
        timeline: { tracks: [{ target: 'term', do: 'set', prop: 'lines', value: [], at: 0 }, { target: 'gframe', do: 'set', prop: 'rows', value: R0, at: 0 }, ...NEXT1.tracks], duration: NEXT1.end + 600 },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Resume',
      kind: 'how',
      title: 'The frame keeps its place and locals',
      learn: 2,
      body: [
        'The second `next()` does **not** start over. The frame resumes right **after** the `yield`, with `n` still 0: `n += 1`, the loop test, `yield 1`.',
        'Compare an ordinary call, which gets a fresh frame and forgets everything when it returns. A generator’s frame survives between calls, so its state lives on.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> next(numbers)', '0', '>>> next(numbers)', '1', '>>> numbers.gi_frame.f_locals', "{'limit': 2, 'n': 1}"] }],
      scene: {
        items: [genCode({ highlight: 9 }), genStack([MOD]), genFrame(R('1', 'after line 4')), genObj(), genTag(), genScreen(['0', '1']), valChip],
        links: genLinks,
        focus: ['gframe', 'calls', 'code', 'term'],
        timeline: { tracks: [{ target: 'term', do: 'set', prop: 'lines', value: ['0'], at: 0 }, { target: 'gframe', do: 'set', prop: 'rows', value: R('0', 'after line 4'), at: 0 }, ...NEXT2.tracks], duration: NEXT2.end + 600 },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Stop',
      kind: 'problem',
      title: 'An exhausted generator raises StopIteration',
      learn: 3,
      body: [
        'The third `next()` yields 2. On the fourth, `n` becomes 3, the loop ends and the body **finishes**. There is no value to give, so `next()` raises **StopIteration**.',
        'The finished frame is thrown away: `gi_frame` becomes `None`. Every later `next()` raises `StopIteration` again.',
      ],
      blocks: [{ type: 'terminal', title: 'Terminal', lines: ['$ python3 counter.py', '0', '1', '2', 'Traceback (most recent call last):', '  File "counter.py", line 11, in <module>', '    print(next(numbers))', '          ^^^^^^^^^^^^^', 'StopIteration'] }],
      scene: {
        items: [
          genCode({ highlight: 11, marks: { 11: 'error' } }),
          genStack([MOD]),
          genFrame(R('3', 'end')),
          genObj({ title: 'exhausted' }),
          genTag(),
          genScreen(['0', '1', '2', 'StopIteration']),
          { id: 'stop', type: 'chip', at: [4.6, -0.6, 0.02], text: 'StopIteration', color: 'rose', size: 'md' },
        ],
        links: genLinks,
        focus: ['gframe', 'stop', 'gen', 'term'],
        timeline: {
          tracks: [
            { target: 'term', do: 'set', prop: 'lines', value: ['0', '1', '2'], at: 0 },
            { target: 'gframe', do: 'set', prop: 'rows', value: R('2', 'after line 4'), at: 0 },
            { target: 'gen', do: 'set', prop: 'title', value: '', at: 0 },
            ...NEXT4.tracks,
            { target: 'stop', do: 'show', at: NEXT4.end - 700 },
            { target: 'stop', do: 'blink', times: 2, at: NEXT4.end - 400, dur: 700 },
            { target: 'term', do: 'set', prop: 'lines', value: ['0', '1', '2', 'StopIteration'], at: NEXT4.end },
            { target: 'gen', do: 'set', prop: 'title', value: 'exhausted', at: NEXT4.end },
          ],
          duration: NEXT4.end + 1600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'for',
      kind: 'how',
      title: 'A for loop calls next() for you',
      body: [
        '`for value in counter(2):` gets the generator and calls `next()` on it before every round. Each yielded value is bound to `value`.',
        'When `StopIteration` comes, the `for` loop **catches it silently** and simply ends. That is why you rarely see it.',
      ],
      blocks: [
        { type: 'sequence', items: ['`it = iter(counter(2))`', '`value = next(it)` → run the body', 'Repeat until `StopIteration`', 'Leave the loop quietly'] },
        { type: 'output', text: '0  1  2  (one per line)' },
      ],
      scene: {
        items: [
          genCode({ lines: FOR_CODE, highlight: 7 }),
          genStack([MOD]),
          genFrame(R('3', 'end'), { opacity: 0 }),
          genObj({ title: 'driven by for' }),
          genScreen(['0', '1', '2']),
          { id: 'stop', type: 'chip', at: [4.6, -0.6, 0.02], text: 'StopIteration → loop ends', color: 'mint', size: 'sm' },
        ],
        links: genLinks,
        focus: ['gen', 'term', 'stop', 'code'],
        timeline: {
          tracks: [
            { target: 'gframe', do: 'show', at: 200 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [7, 4, 8, 7, 4, 8, 7, 4, 8, 7], at: 200, dur: 6000 },
            { target: 'gframe', do: 'steps', prop: 'rows', values: [R('0', 'after line 4'), R('1', 'after line 4'), R('2', 'after line 4'), R('3', 'end')], at: 200, dur: 6000 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['0'], ['0', '1'], ['0', '1', '2']], at: 200, dur: 5400 },
            { target: 'gen', do: 'pulse', at: 900 },
            { target: 'gen', do: 'pulse', at: 2700 },
            { target: 'gen', do: 'pulse', at: 4500 },
            { target: 'gframe', do: 'hide', at: 6000 },
            { target: 'stop', do: 'show', at: 6000 },
          ],
          duration: 7600,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Endless',
      kind: 'example',
      title: 'A generator can be endless',
      body: [
        '`while True` never ends, yet `naturals()` is safe: it computes **one value per request** and waits. Only the values you ask for are ever produced.',
        'Never put an endless generator straight into a plain `for` loop or `list()` — they would ask forever. Take a fixed number with `next()`, or stop with `break`.',
      ],
      blocks: [
        { type: 'code', title: 'naturals.py', code: NAT_CODE.join('\n'), highlight: [3, 4] },
        { type: 'callout', tone: 'tip', text: '`itertools.islice(naturals(), 5)` takes the first five values without writing the loop yourself.' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [-4.2, -1.4], title: 'naturals.py', lines: NAT_CODE, highlight: 4 },
          genObj({ title: 'naturals()' }),
          genFrame([['n', '4'], ['resume at', 'after line 4']], { minRows: 2, title: 'frame · naturals' }),
          {
            id: 'taken',
            type: 'cells',
            at: [4.0, 1.6],
            values: ['0', '1', '2', '3', '4', { v: '', empty: true }, { v: '', empty: true }],
            color: 'mint',
            cellW: 0.8,
            label: 'values produced so far',
          },
        ],
        links: genLinks,
        focus: ['taken', 'gen', 'gframe'],
        timeline: {
          tracks: [
            { target: 'gframe', do: 'steps', prop: 'rows', values: [0, 1, 2, 3, 4].map((n) => [['n', String(n)], ['resume at', 'after line 4']]), at: 300, dur: 4500 },
            { target: 'taken', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, -1], at: 300, dur: 5400 },
            { target: 'gen', do: 'pulse', at: 300 },
            { target: 'gen', do: 'pulse', at: 1200 },
            { target: 'gen', do: 'pulse', at: 2100 },
            { target: 'gen', do: 'pulse', at: 3000 },
            { target: 'gen', do: 'pulse', at: 3900 },
          ],
          duration: 6400,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'A paused frame you can resume',
      body: ['A generator is a function frame that can **pause**. `yield` hands out a value and freezes the frame; `next()` thaws it and runs to the next `yield`.'],
      blocks: [
        {
          type: 'checklist',
          items: ['A `def` containing `yield` is a generator function', 'Calling it returns a generator; no body code runs', '`next()` runs to the next `yield` and suspends', 'Locals and position survive between calls', 'Finishing raises `StopIteration`; `for` handles it'],
        },
      ],
      scene: {
        items: [genCode({ highlight: 4 }), genStack([MOD]), genFrame(R('1', 'after line 4')), genObj(), genTag(), genScreen(['0', '1']), valChip],
        links: genLinks,
        timeline: { tracks: [{ target: 'term', do: 'set', prop: 'lines', value: ['0'], at: 0 }, { target: 'gframe', do: 'set', prop: 'rows', value: R('0', 'after line 4'), at: 0 }, ...NEXT2.tracks], duration: NEXT2.end + 600 },
      },
    },
  ],
};

/* ═════════════════════════ 6 · Lazy Pipelines ═════════════════════════ */

const SQ = ['0', '1', '4', '9', '16'];
const LZ_CODE = ['squares_list = [x * x for x in range(5)]', 'squares_gen = (x * x for x in range(5))'];
const lzCode = (extra = {}) => ({ id: 'code', type: 'code', at: [1.4, -4.0], title: 'lazy.py', lines: LZ_CODE, ...extra });
const lzList = (extra = {}) => ({ id: 'lst', type: 'cells', at: [1.6, 1.6], values: SQ, color: 'mint', label: 'a list: all five stored now', ...extra });
const lzGen = (extra = {}) => ({ id: 'gen', type: 'box', at: [8.6, -0.4], w: 2.2, d: 1.4, h: 0.8, color: 'lilac', label: 'generator', mono: true, labelSize: 13, ...extra });
const lzTaken = (extra = {}) => ({ id: 'taken', type: 'cells', at: [9.6, 2.8], values: SQ.slice(0, 3), color: 'mint', label: 'next(), next(), next()', indices: false, ...extra });

// A three-stage pipeline: strip → keep non-empty → upper → for loop.
const PIPE = {
  src: [-1.6, 4.0],
  strip: [1.0, 1.4],
  gate: [3.8, -1.4],
  upper: [6.6, -4.2],
  out: [10.2, -6.2],
};
const PIPE_CODE = ['raw = ["  ant ", "", " bee"]', 'stripped = (w.strip() for w in raw)', 'kept = (w for w in stripped if w)', 'loud = (w.upper() for w in kept)', 'for w in loud:', '    print(w)'];
const PZ = 0.95;
const pAt = (k, z = PZ) => [...PIPE[k], z];
const ITEMS_P = [
  { raw: '"  ant "', s: '"ant"', keep: true, u: '"ANT"' },
  { raw: '""', s: '""', keep: false },
  { raw: '" bee"', s: '"bee"', keep: true, u: '"BEE"' },
];
const P_TICK = 2300;
const pipeTracks = () =>
  ITEMS_P.flatMap((it, i) => {
    const t = 300 + i * P_TICK;
    const tr = [
      { target: 'item', do: 'set', prop: 'text', value: it.raw, at: t },
      { target: 'item', do: 'set', prop: 'color', value: 'butter', at: t },
      { target: 'item', do: 'move', path: [pAt('src'), pAt('strip')], at: t, dur: 500 },
      { target: 'item', do: 'set', prop: 'text', value: it.s, at: t + 550 },
      { target: 'item', do: 'move', path: [pAt('strip'), pAt('gate', 1.2)], at: t + 600, dur: 500 },
      { target: 'gate', do: 'set', prop: 'state', value: it.keep, at: t + 1100 },
    ];
    if (it.keep) {
      tr.push(
        { target: 'item', do: 'move', path: [pAt('gate', 1.2), pAt('upper')], at: t + 1300, dur: 450 },
        { target: 'item', do: 'set', prop: 'text', value: it.u, at: t + 1800 },
        { target: 'item', do: 'move', path: [pAt('upper'), pAt('out', 1.4)], at: t + 1850, dur: 400 },
      );
    } else {
      tr.push({ target: 'item', do: 'move', path: [pAt('gate', 1.2), [PIPE.gate[0] - 1.6, PIPE.gate[1] + 1.6, 0.2]], at: t + 1300, dur: 600 }, { target: 'item', do: 'set', prop: 'color', value: 'gray', at: t + 1300 });
    }
    return tr;
  });

const lazyPipelines = {
  id: 'generator-expressions',
  title: 'Lazy Pipelines',
  summary:
    'A generator expression looks like a list comprehension in round brackets, but computes nothing up front. Chain a few and items flow through the whole pipeline one at a time, in tiny memory.',
  minutes: 9,
  learn: ['A generator expression is a lazy comprehension', 'A list stores every item; a generator stores a recipe', 'Chained generators pass items one at a time', 'A generator can be consumed only once'],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: '( … )',
      kind: 'concept',
      title: 'Round brackets make it lazy',
      learn: 0,
      body: [
        'Square brackets build a **list**: Python runs the loop now and stores all five squares. Round brackets build a **generator expression**: nothing is computed yet.',
        'Each `next()` runs the hidden loop just far enough to produce **one** square. Values are made on demand — this is called **lazy** evaluation.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> [x * x for x in range(5)]', '[0, 1, 4, 9, 16]', '>>> g = (x * x for x in range(5))', '>>> g', '<generator object <genexpr> at 0x104f1e8a0>', '>>> next(g), next(g), next(g)', '(0, 1, 4)'] }],
      scene: {
        items: [lzCode({ highlight: 2 }), lzList(), lzGen(), lzTaken()],
        links: [{ id: 'l-take', from: 'gen', to: 'taken', kind: 'flow', arrow: true, label: 'one per next()' }],
        focus: ['lst', 'gen', 'taken'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 2400 },
            { target: 'lst', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 200, dur: 500, ease: 'linear' },
            { target: 'gen', do: 'show', at: 1300 },
            { target: 'taken', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3], at: 2000, dur: 3200 },
            { target: 'gen', do: 'pulse', at: 2800 },
            { target: 'gen', do: 'pulse', at: 3600 },
            { target: 'gen', do: 'pulse', at: 4400 },
          ],
          duration: 6200,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Memory',
      kind: 'tradeoff',
      title: 'A list stores values, a generator a recipe',
      learn: 1,
      body: [
        'A list of a million squares holds a million references — about **8 MB** for the list alone, plus the int objects. The generator holds only its paused frame: **200 bytes**, whatever the length.',
        'The price: a generator gives values **in order, once**. No `len()`, no indexing, no second pass.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> import sys', '>>> sys.getsizeof([x * x for x in range(1_000_000)])', '8448728', '>>> sys.getsizeof((x * x for x in range(1_000_000)))', '200'] },
        { type: 'compare', left: { title: 'list', items: ['all values in memory', '`len`, indexing, many passes'] }, right: { title: 'generator', items: ['one value at a time', 'one pass, in order'] } },
      ],
      scene: {
        items: [
          { id: 'm-list', type: 'box', at: [1.6, 1.2], w: 2.4, d: 2.4, h: 3.4, color: 'mint', label: 'list', sub: '8.4 MB', title: '[x * x for …]' },
          { id: 'm-gen', type: 'box', at: [6.8, -0.6], w: 2.4, d: 2.4, h: 0.2, color: 'lilac', label: '', title: '(x * x for …)  ·  200 B' },
        ],
        focus: ['m-list', 'm-gen'],
        timeline: {
          tracks: [
            { target: 'm-list', do: 'tween', prop: 'h', from: 0.2, to: 3.4, at: 300, dur: 2200, ease: 'out' },
            { target: 'm-list', do: 'count', prop: 'sub', from: 0, to: 8.4, decimals: 1, format: '{n} MB', at: 300, dur: 2200, ease: 'out' },
            { target: 'm-gen', do: 'pulse', at: 2900 },
          ],
          duration: 4800,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'sum()',
      kind: 'how',
      title: 'Feed a generator straight into sum()',
      body: [
        '`sum(x * x for x in range(5))` needs no list at all. `sum` asks the generator for a value, adds it, asks again — until `StopIteration`.',
        'When the generator expression is the **only argument**, its own round brackets can be dropped.',
      ],
      blocks: [
        { type: 'code', title: 'sum.py', code: 'print(sum(x * x for x in range(5)))\nprint(sum(x * x for x in range(1_000_000)))' },
        { type: 'output', text: '30\n333332833333500000' },
      ],
      scene: {
        items: [
          { id: 'rng', type: 'box', at: [-0.6, 3.4], w: 2.0, d: 1.4, h: 0.6, color: 'gray', label: 'range(5)', mono: true, labelSize: 13 },
          { id: 'gen', type: 'box', at: [3.2, -0.4], w: 2.2, d: 1.4, h: 0.8, color: 'lilac', label: 'x * x', mono: true, labelSize: 14, title: 'generator' },
          { id: 'sum', type: 'machine', at: [7.2, -4.4], w: 2.6, d: 2.6, h: 0.6, color: 'sand', label: 'sum', sub: 'running total', chipLabel: '30', labelSize: 15, busy: true },
          { id: 'item', type: 'chip', at: [-0.6, 3.4, 0.9], text: '0', color: 'mint', size: 'md', layer: 6 },
        ],
        links: [
          { id: 'l1', from: 'rng', to: 'gen', kind: 'pipe' },
          { id: 'l2', from: 'gen', to: 'sum', kind: 'pipe' },
        ],
        focus: ['gen', 'sum', 'item'],
        timeline: {
          tracks: [
            ...[0, 1, 2, 3, 4].flatMap((x, i) => {
              const t = 300 + i * 1000;
              return [
                { target: 'item', do: 'set', prop: 'text', value: String(x), at: t },
                { target: 'item', do: 'move', path: [[-0.6, 3.4, 0.9], [3.2, -0.4, 1.1]], at: t, dur: 450 },
                { target: 'item', do: 'set', prop: 'text', value: String(x * x), at: t + 480 },
                { target: 'item', do: 'move', path: [[3.2, -0.4, 1.1], [7.2, -4.4, 0.9]], at: t + 500, dur: 450 },
              ];
            }),
            { target: 'sum', do: 'steps', prop: 'chipLabel', values: ['0', '0', '1', '5', '14', '30'], at: 250, dur: 6000 },
            { target: 'item', do: 'hide', at: 5300 },
            { target: 'sum', do: 'pulse', at: 5400 },
          ],
          duration: 6800,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Chain',
      kind: 'how',
      title: 'Chained stages pass items one at a time',
      learn: 2,
      body: [
        'Each stage below is a generator that reads from the one before. The `for` loop pulls on the last stage; that stage pulls on the previous one, and so on.',
        'So the **first item travels the whole pipeline** before the second one is even read. No stage ever builds a full intermediate list.',
      ],
      blocks: [
        { type: 'code', title: 'pipeline.py', code: PIPE_CODE.join('\n') },
        { type: 'output', text: 'ANT\nBEE' },
        { type: 'callout', tone: 'tip', text: 'Put a `print` inside each stage and you will see the order: strip, test, use — item by item.' },
      ],
      scene: {
        items: [
          { id: 'src', type: 'box', at: PIPE.src, w: 1.9, d: 1.4, h: 0.6, color: 'paper', label: 'raw', mono: true, labelSize: 13, title: 'list' },
          { id: 'strip', type: 'box', at: PIPE.strip, w: 2.2, d: 1.4, h: 0.8, color: 'lilac', label: 'w.strip()', mono: true, labelSize: 12 },
          { id: 'gate', type: 'diamond', at: PIPE.gate, text: 'if w', yes: 'keep', no: 'drop', w: 2.0, color: 'butter' },
          { id: 'upper', type: 'box', at: PIPE.upper, w: 2.2, d: 1.4, h: 0.8, color: 'lilac', label: 'w.upper()', mono: true, labelSize: 12 },
          screenOf('term', PIPE.out, ['ANT', 'BEE'], { w: 2.6, rows: 3 }),
          { id: 'item', type: 'chip', at: pAt('src'), text: '"  ant "', color: 'butter', size: 'sm', layer: 6 },
        ],
        links: [
          { id: 'l1', from: 'src', to: 'strip', kind: 'pipe' },
          { id: 'l2', from: 'strip', to: { id: 'gate', side: 'left' }, kind: 'pipe' },
          { id: 'l3', from: { id: 'gate', side: 'right' }, to: 'upper', kind: 'pipe' },
          { id: 'l4', from: 'upper', to: 'term', kind: 'pipe' },
        ],
        focus: ['item', 'gate', 'term'],
        timeline: {
          tracks: [
            ...pipeTracks(),
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['ANT'], ['ANT'], ['ANT', 'BEE']], at: 0, dur: 300 + P_TICK * 3 + 400 },
            { target: 'item', do: 'hide', at: 300 + P_TICK * 3 },
          ],
          duration: 300 + P_TICK * 3 + 1400,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Once',
      kind: 'problem',
      title: 'A generator can be used only once',
      learn: 3,
      body: [
        'A generator remembers where it stopped — including at the **end**. After `sum(g)` has drained it, `list(g)` gets nothing: an empty list, and no error.',
        'If you need the values twice, keep them in a list, or create a **fresh** generator each time.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> g = (x * x for x in range(5))', '>>> sum(g)', '30', '>>> list(g)', '[]'] }],
      scene: {
        items: [
          lzGen({ at: [3.6, 1.0], title: 'g · exhausted', opacity: 0.45 }),
          { id: 'sum', type: 'machine', at: [8.4, -2.4], w: 2.4, d: 2.4, h: 0.6, color: 'sand', label: 'sum(g)', chipLabel: '30', labelSize: 14 },
          { id: 'lst', type: 'machine', at: [8.4, 2.6], w: 2.4, d: 2.4, h: 0.6, color: 'sand', label: 'list(g)', chipLabel: '[ ]', labelSize: 14 },
          { id: 'r-sum', type: 'chip', at: [11.4, -1.2, 0.02], text: '30', color: 'mint', size: 'lg' },
          { id: 'r-lst', type: 'chip', at: [11.4, 3.8, 0.02], text: '[]', color: 'rose', size: 'lg' },
        ],
        links: [
          { id: 'l1', from: 'gen', to: 'sum', kind: 'flow', arrow: true, label: '0, 1, 4, 9, 16' },
          { id: 'l2', from: 'gen', to: 'lst', kind: 'dashed', arrow: true, label: 'nothing left' },
        ],
        focus: ['gen', 'r-sum', 'r-lst'],
        timeline: {
          tracks: [
            { target: 'gen', do: 'set', prop: 'opacity', value: 1, at: 0 },
            { target: 'gen', do: 'set', prop: 'title', value: 'g', at: 0 },
            { target: 'sum', do: 'pulse', at: 500 },
            { target: 'r-sum', do: 'show', at: 1600 },
            { target: 'gen', do: 'set', prop: 'opacity', value: 0.45, at: 1800 },
            { target: 'gen', do: 'set', prop: 'title', value: 'g · exhausted', at: 1800 },
            { target: 'lst', do: 'pulse', at: 2800 },
            { target: 'r-lst', do: 'show', at: 3400 },
            { target: 'r-lst', do: 'blink', times: 2, at: 3600, dur: 700 },
          ],
          duration: 5600,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Lazy pipelines, in short',
      body: ['A generator expression is a comprehension that waits. Chain them to process large or endless data one item at a time, in constant memory.'],
      blocks: [
        {
          type: 'checklist',
          items: ['`( … for … )` builds a generator, `[ … ]` a list', 'Values are made on demand, one per `next()`', 'Constant memory, whatever the length', 'Chained stages pass each item through the whole pipeline', 'A generator runs once; then it is exhausted'],
        },
      ],
      scene: {
        items: [lzCode(), lzList(), lzGen(), lzTaken()],
        links: [{ id: 'l-take', from: 'gen', to: 'taken', kind: 'flow', arrow: true }],
        timeline: {
          tracks: [
            { target: 'taken', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3], at: 300, dur: 3200 },
            { target: 'gen', do: 'pulse', at: 1100 },
            { target: 'gen', do: 'pulse', at: 1900 },
            { target: 'gen', do: 'pulse', at: 2700 },
          ],
          duration: 4600,
        },
      },
    },
  ],
};

/* ═════════════════════════ 7 · map, filter and reduce ═════════════════════════ */

const F_X0 = 3.0;
const F_Y = { items: -1.2, fn: 1.6, out: 4.4 };
const F_PITCH = 1.5;
const fRow = (id, y, values, extra = {}) => ({ id, type: 'cells', at: [F_X0, y], values, cellW: 1.3, gap: 0.2, fontSize: 15, ...extra });
const F_TICK = 1000;
const PARTS = ['"3"', '"1"', '"4"'];
/** One item per tick: from its input cell, through the function at the centre, to its output cell. */
const throughTracks = (inputs, outputs, { t0 = 300, outY = F_Y.out, nOut = outputs.length } = {}) =>
  inputs.flatMap((v, i) => {
    const x = cellX(i, inputs.length, F_X0, F_PITCH);
    const t = t0 + i * F_TICK;
    return [
      { target: 'probe', do: 'set', prop: 'text', value: v, at: t },
      { target: 'probe', do: 'set', prop: 'color', value: 'butter', at: t },
      { target: 'probe', do: 'move', path: [[x, F_Y.items, 0.5], [F_X0, F_Y.fn, 1.2]], at: t, dur: 420 },
      { target: 'probe', do: 'set', prop: 'text', value: outputs[i], at: t + 450 },
      { target: 'probe', do: 'set', prop: 'color', value: 'mint', at: t + 450 },
      { target: 'probe', do: 'move', path: [[F_X0, F_Y.fn, 1.2], [cellX(i, nOut, F_X0, F_PITCH), outY, 0.5]], at: t + 480, dur: 420 },
    ];
  });
const probe = (text = '"3"') => ({ id: 'probe', type: 'chip', at: [cellX(0, 3, F_X0, F_PITCH), F_Y.items, 0.5], text, color: 'butter', size: 'sm', layer: 6 });

const FILT_IN = ['3', '8', '5', '6', '2'];
const FILT_KEEP = ['8', '6', '2'];
const filterTracks = () => {
  let k = 0;
  return FILT_IN.flatMap((v, i) => {
    const x = cellX(i, 5, F_X0, F_PITCH);
    const t = 300 + i * F_TICK;
    const keep = Number(v) % 2 === 0;
    const tr = [
      { target: 'probe', do: 'set', prop: 'text', value: v, at: t },
      { target: 'probe', do: 'set', prop: 'color', value: 'mint', at: t },
      { target: 'probe', do: 'move', path: [[x, F_Y.items, 0.5], [F_X0, F_Y.fn, 1.0]], at: t, dur: 420 },
      { target: 'gate', do: 'set', prop: 'state', value: keep, at: t + 430 },
    ];
    if (keep) {
      tr.push({ target: 'probe', do: 'move', path: [[F_X0, F_Y.fn, 1.0], [cellX(k, 3, F_X0, F_PITCH), F_Y.out, 0.5]], at: t + 520, dur: 400 });
      k += 1;
    } else {
      tr.push({ target: 'probe', do: 'move', path: [[F_X0, F_Y.fn, 1.0], [F_X0 - 3.6, F_Y.fn + 1.2, 0.2]], at: t + 520, dur: 400 }, { target: 'probe', do: 'set', prop: 'color', value: 'gray', at: t + 520 });
    }
    return tr;
  });
};
const KEEP_REVEAL = [0, 1, 1, 2, 3];

const RED_IN = ['3', '1', '4', '1'];
const RED_ACC = ['0', '3', '4', '8', '9'];
const RED_ROWS = [['0', '3', '3'], ['3', '1', '4'], ['4', '4', '8'], ['8', '1', '9']];
const ACC_AT = [F_X0 + 4.4, F_Y.fn];

const mapFilterReduce = {
  id: 'map-filter-reduce',
  title: 'map, filter and reduce',
  summary:
    'Three classic tools of functional programming: map transforms every item, filter keeps some of them, reduce folds them into one value. map and filter are lazy iterators, like generators.',
  minutes: 9,
  learn: ['map applies a function to every item', 'filter keeps the items a test accepts', 'map and filter are lazy, one-pass iterators', 'reduce folds a sequence into one value'],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'map',
      kind: 'concept',
      title: 'map applies a function to every item',
      learn: 0,
      body: [
        '`map(f, items)` calls `f` on each item in turn and produces the results, in the same order. Here `int` turns each digit string into a number.',
        'Pass the function itself — `int`, not `int()`. Any function of one argument works, including a lambda.',
      ],
      blocks: [
        { type: 'code', title: 'map.py', code: 'parts = "3 1 4".split()\nnumbers = list(map(int, parts))\nprint(numbers)\nprint(list(map(lambda n: n * 10, numbers)))' },
        { type: 'output', text: '[3, 1, 4]\n[30, 10, 40]' },
      ],
      scene: {
        items: [
          fRow('in', F_Y.items, PARTS, { color: 'butter', label: 'parts', labelSide: 'left' }),
          fnBox('fn', [F_X0, F_Y.fn], 'int', { title: 'applied to each item' }),
          fRow('out', F_Y.out, ['3', '1', '4'], { color: 'mint', label: 'list(map(int, parts))', indices: false }),
          probe(),
        ],
        focus: ['fn', 'out', 'probe'],
        timeline: {
          tracks: [
            ...throughTracks(PARTS, ['3', '1', '4']),
            { target: 'in', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: F_TICK * 4 },
            { target: 'out', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3], at: 200, dur: F_TICK * 4 },
            { target: 'probe', do: 'hide', at: 300 + F_TICK * 3 },
            { target: 'out', do: 'pulse', at: 300 + F_TICK * 3 + 200 },
          ],
          duration: 300 + F_TICK * 3 + 1800,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Lazy',
      kind: 'how',
      title: 'map returns a lazy iterator',
      learn: 2,
      body: [
        '`map(...)` does no work when called. It returns a **map object**: an iterator that remembers the function and its position in the input. Each `next()` converts **one** item.',
        '`list(m)` pulls out the rest. Like a generator, the map object is then **exhausted**: a second `list(m)` is empty.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> m = map(int, ["3", "1", "4"])', '>>> m', '<map object at 0x1049a3f10>', '>>> next(m)', '3', '>>> list(m)', '[1, 4]', '>>> list(m)', '[]'] }],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [-1.8, -3.8], title: 'shell', lines: ['m = map(int, parts)', 'next(m)', 'list(m)', 'list(m)'], highlight: 4 },
          fRow('in', F_Y.items, PARTS, { color: 'butter', label: 'parts', labelSide: 'left' }),
          { id: 'fn', type: 'box', at: [F_X0, F_Y.fn], w: 2.2, d: 1.4, h: 0.8, color: 'lilac', label: 'map object', mono: true, labelSize: 12, title: 'int, position' },
          fRow('out', F_Y.out, ['3', '1', '4'], { color: 'mint', label: 'values pulled out', indices: false }),
          nameTag('n-pos', [F_X0 + 3.6, F_Y.items - 0.2], 'next', { id: 'in', cell: 2 }, { color: 'accent', lift: 64 }),
          { id: 'empty', type: 'chip', at: [F_X0 + 4.6, F_Y.out, 0.02], text: 'list(m) → []', color: 'rose', size: 'md' },
        ],
        links: [{ id: 'l-src', from: 'fn', to: 'in', kind: 'dashed' }],
        focus: ['fn', 'n-pos', 'out', 'empty'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4], at: 0, dur: 5600 },
            { target: 'fn', do: 'show', at: 300 },
            { target: 'n-pos', do: 'show', at: 1400 },
            { target: 'n-pos', do: 'steps', prop: 'to', values: [0, 0, 1, 2, 2].map((c) => ({ id: 'in', cell: c })), at: 1400, dur: 3500 },
            { target: 'out', do: 'steps', prop: 'reveal', values: [0, 1, 1, 2, 3], at: 0, dur: 4600 },
            { target: 'fn', do: 'pulse', at: 1900 },
            { target: 'fn', do: 'pulse', at: 3000 },
            { target: 'fn', do: 'pulse', at: 3700 },
            { target: 'n-pos', do: 'hide', at: 4400 },
            { target: 'empty', do: 'show', at: 4700 },
          ],
          duration: 6600,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'filter',
      kind: 'concept',
      title: 'filter keeps what passes a test',
      learn: 1,
      body: [
        '`filter(test, items)` calls `test` on each item and keeps the item only when the result is **true**. The kept items come out unchanged, in their original order.',
        'Like `map`, `filter` is a lazy iterator: wrap it in `list()` to see everything at once.',
      ],
      blocks: [
        { type: 'code', title: 'filter.py', code: 'numbers = [3, 8, 5, 6, 2]\nevens = filter(lambda n: n % 2 == 0, numbers)\nprint(list(evens))' },
        { type: 'output', text: '[8, 6, 2]' },
      ],
      scene: {
        items: [
          fRow('in', F_Y.items, FILT_IN, { color: 'mint', label: 'numbers', labelSide: 'left' }),
          { id: 'gate', type: 'diamond', at: [F_X0, F_Y.fn], text: 'n % 2 == 0', yes: 'keep', no: 'drop', w: 2.8, state: true },
          fRow('out', F_Y.out, FILT_KEEP, { color: 'mint', label: 'list(evens)', indices: false }),
          probe('3'),
        ],
        focus: ['gate', 'out', 'probe'],
        timeline: {
          tracks: [
            ...filterTracks(),
            { target: 'in', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, -1], at: 300, dur: F_TICK * 6 },
            { target: 'out', do: 'steps', prop: 'reveal', values: KEEP_REVEAL, at: 300 + 950, dur: F_TICK * 5 },
            { target: 'probe', do: 'hide', at: 300 + F_TICK * 5 },
          ],
          duration: 300 + F_TICK * 5 + 1500,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'vs [ ]',
      kind: 'tradeoff',
      title: 'Comprehensions say the same thing',
      body: [
        'A list comprehension can do both jobs in one readable line. Most Python programmers prefer it whenever `map` or `filter` would need a **lambda**.',
        '`map` reads best with a function that **already has a name**: `map(int, parts)`, `map(str.strip, lines)`.',
      ],
      blocks: [
        { type: 'table', head: ['map / filter', 'comprehension'], rows: [['`list(map(int, parts))`', '`[int(p) for p in parts]`'], ['`list(filter(lambda n: n % 2 == 0, ns))`', '`[n for n in ns if n % 2 == 0]`']] },
        { type: 'callout', tone: 'tip', text: 'Need it lazy? Use round brackets: `(int(p) for p in parts)` is a generator expression.' },
      ],
      scene: {
        items: [
          { id: 'c-fn', type: 'code', at: [-1.0, -2.6], title: 'map / filter', lines: ['list(map(int, parts))', 'list(filter(lambda n: n % 2 == 0, ns))'] },
          { id: 'c-comp', type: 'code', at: [5.4, -7.2], title: 'comprehension', lines: ['[int(p) for p in parts]', '[n for n in ns if n % 2 == 0]'] },
          { id: 'r1', type: 'cells', at: [3.6, 1.0], values: ['3', '1', '4'], color: 'mint', indices: false, label: 'same result' },
          { id: 'r2', type: 'cells', at: [6.6, -2.0], values: ['8', '6', '2'], color: 'mint', indices: false, label: 'same result' },
        ],
        links: [
          { id: 'l1', from: { id: 'c-fn', line: 1 }, to: 'r1', kind: 'flow', arrow: true },
          { id: 'l2', from: { id: 'c-comp', line: 2 }, to: 'r2', kind: 'flow', arrow: true },
        ],
        focus: ['c-fn', 'c-comp', 'r1', 'r2'],
        timeline: {
          tracks: [
            { target: 'c-fn', do: 'steps', prop: 'highlight', values: [1, 0, 2, 0], at: 300, dur: 4800 },
            { target: 'c-comp', do: 'steps', prop: 'highlight', values: [1, 0, 2, 0], at: 300, dur: 4800 },
            { target: 'r1', do: 'pulse', at: 900 },
            { target: 'r2', do: 'pulse', at: 3300 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'reduce',
      kind: 'how',
      title: 'reduce folds a sequence into one value',
      learn: 3,
      body: [
        '`functools.reduce(f, items, start)` keeps one **accumulator**. It starts as `start`; for each item, it becomes `f(accumulator, item)`. The final accumulator is the answer.',
        'Here `f` adds, so the fold computes a sum: 0 → 3 → 4 → 8 → 9.',
      ],
      blocks: [
        { type: 'code', title: 'reduce.py', code: 'from functools import reduce\n\ntotal = reduce(lambda acc, n: acc + n, [3, 1, 4, 1], 0)\nprint(total)' },
        { type: 'output', text: '9' },
        { type: 'callout', tone: 'warn', text: 'Without a start value, `reduce` on an empty list raises `TypeError: reduce() of empty iterable with no initial value`. For plain sums, `sum()` is simpler.' },
      ],
      scene: {
        items: [
          fRow('in', F_Y.items, RED_IN, { color: 'mint', label: 'items', labelSide: 'left' }),
          fnBox('fn', [F_X0, F_Y.fn], '<lambda>', { w: 2.3, title: 'acc + n' }),
          valBox('acc', ACC_AT, '9', 'accent', { w: 1.3, d: 1.3, title: 'accumulator' }),
          { id: 'trace', type: 'grid', at: [F_X0 + 6.2, -3.4], title: 'fold', head: ['acc', 'n', 'acc + n'], rows: RED_ROWS, color: 'mint' },
          probe('3'),
        ],
        links: [{ id: 'l-acc', from: 'acc', to: 'fn', kind: 'flow', arrow: true }],
        focus: ['acc', 'fn', 'trace', 'probe'],
        timeline: {
          tracks: [
            ...RED_IN.flatMap((v, i) => {
              const x = cellX(i, 4, F_X0, F_PITCH);
              const t = 300 + i * 1200;
              return [
                { target: 'probe', do: 'set', prop: 'text', value: v, at: t },
                { target: 'probe', do: 'move', path: [[x, F_Y.items, 0.5], [F_X0, F_Y.fn, 1.2]], at: t, dur: 500 },
                { target: 'fn', do: 'pulse', at: t + 550 },
                { target: 'probe', do: 'set', prop: 'text', value: RED_ACC[i + 1], at: t + 600 },
                { target: 'probe', do: 'move', path: [[F_X0, F_Y.fn, 1.2], [...ACC_AT, 1.0]], at: t + 600, dur: 450 },
              ];
            }),
            { target: 'acc', do: 'steps', prop: 'label', values: RED_ACC, at: 0, dur: 300 + 1200 * 4 + 300 },
            { target: 'in', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, -1], at: 300, dur: 1200 * 5 },
            { target: 'trace', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3, 4], at: 0, dur: 300 + 1200 * 4 + 300 },
            { target: 'trace', do: 'steps', prop: 'highlight', values: [-1, 0, 1, 2, 3], at: 0, dur: 300 + 1200 * 4 + 300 },
            { target: 'probe', do: 'hide', at: 300 + 1200 * 4 },
            { target: 'acc', do: 'pulse', at: 300 + 1200 * 4 + 200 },
          ],
          duration: 300 + 1200 * 4 + 1600,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Transform, select, fold',
      body: ['`map` transforms each item, `filter` selects items, `reduce` folds them into one value. All three take a **function as an argument** — the theme of this chapter.'],
      blocks: [
        {
          type: 'checklist',
          items: ['`map(f, xs)`: `f(x)` for every `x`', '`filter(test, xs)`: the `x` where `test(x)` is true', 'Both are lazy iterators, used up after one pass', '`reduce(f, xs, start)`: one accumulator, updated per item', 'A comprehension is often the clearer choice'],
        },
      ],
      scene: {
        items: [
          fRow('in', F_Y.items, FILT_IN, { color: 'mint', label: 'numbers', labelSide: 'left' }),
          { id: 'gate', type: 'diamond', at: [F_X0, F_Y.fn], text: 'n % 2 == 0', yes: 'keep', no: 'drop', w: 2.8, state: true },
          fRow('out', F_Y.out, FILT_KEEP, { color: 'mint', label: 'list(evens)', indices: false }),
          probe('3'),
        ],
        timeline: {
          tracks: [...filterTracks(), { target: 'out', do: 'steps', prop: 'reveal', values: KEEP_REVEAL, at: 300 + 950, dur: F_TICK * 5 }, { target: 'probe', do: 'hide', at: 300 + F_TICK * 5 }],
          duration: 300 + F_TICK * 5 + 1500,
        },
      },
    },
  ],
};

/* ═════════════════════════ 8 · Regular Expressions ═════════════════════════ */

const chars = (s) => [...s].map((c) => (c === ' ' ? '␣' : c));
const TXT = 'Room 42, floor 7';
const rxText = (text, extra = {}) => ({ id: 'txt', type: 'cells', at: [0, 0], values: chars(text), cellW: 0.62, gap: 0.08, fontSize: 15, color: 'butter', ...extra });
const rxPattern = (text, extra = {}) => ({ id: 'pat', type: 'chip', at: [-2.6, -3.0, 0.02], text, color: 'lilac', size: 'lg', title: 'pattern', ...extra });
const rxResult = (text, extra = {}) => ({ id: 'res', type: 'chip', at: [2.6, 3.0, 0.02], text, color: 'mint', size: 'md', ...extra });
const win = (from, to, label, color = 'accent', level) => ({ from, to, label, color, ...(level ? { level } : {}) });
const SCAN = [
  { span: win(0, 1, 'R?'), hl: [0], msg: "start 0: 'R' is not a digit" },
  { span: win(1, 2, 'o?'), hl: [1], msg: "start 1: 'o' is not a digit" },
  { span: win(2, 3, 'o?'), hl: [2], msg: "start 2: 'o' is not a digit" },
  { span: win(3, 4, 'm?'), hl: [3], msg: "start 3: 'm' is not a digit" },
  { span: win(4, 5, '␣?'), hl: [4], msg: "start 4: ' ' is not a digit" },
  { span: win(5, 6, '\\d'), hl: [5], msg: "start 5: '4' is a digit" },
  { span: win(5, 7, '\\d+'), hl: [5, 6], msg: "'2' too: keep going" },
  { span: win(5, 7, "match '42'", 'mint'), hl: [5, 6], msg: "',' is not: stop → match '42'" },
];
const SC_T = 650;
const RX_FUNCS = [['re.search(p, s)', 'first match anywhere', "<Match '42'>"], ['re.findall(p, s)', 'every match, as strings', "['42', '7']"], ['re.match(p, s)', 'a match at the very start', 'None'], ['re.fullmatch(p, s)', 'the whole string must match', 'None']];

const regularExpressions = {
  id: 'regular-expressions',
  title: 'Regular Expressions',
  summary:
    'A regular expression is a tiny pattern language for text. Python’s re module scans a string with the pattern and tells you whether, where and what it matched.',
  minutes: 10,
  learn: ['A pattern describes a set of strings', 'search, findall, match and fullmatch', 'Character classes and quantifiers', 'Groups capture parts of a match'],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Pattern',
      kind: 'concept',
      title: 'A pattern describes text',
      learn: 0,
      body: [
        'A **regular expression** describes what the text you want looks like. `\\d` means "any digit"; `+` means "one or more of the previous". So `\\d+` means "a run of digits".',
        '`re.search` returns a **Match** object for the first place the pattern fits — or `None` if it fits nowhere.',
      ],
      blocks: [
        { type: 'code', title: 'find.py', code: 'import re\n\nm = re.search(r"\\d+", "Room 42, floor 7")\nprint(m)\nprint(m.group(), m.span())' },
        { type: 'output', text: "<re.Match object; span=(5, 7), match='42'>\n42 (5, 7)" },
      ],
      scene: {
        items: [rxText(TXT, { highlight: [5, 6], span: win(5, 7, "match '42'", 'mint') }), rxPattern('\\d+'), rxResult('span=(5, 7)  match=\'42\'')],
        focus: ['txt', 'pat', 'res'],
        timeline: {
          tracks: [
            { target: 'pat', do: 'pulse', at: 300 },
            { target: 'txt', do: 'steps', prop: 'highlight', values: [[], [5, 6]], at: 0, dur: 2400 },
            { target: 'res', do: 'show', at: 1800 },
          ],
          duration: 4400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Scan',
      kind: 'how',
      title: 'The engine scans left to right',
      body: [
        'The regex engine tries to match at position 0. If that fails, it moves the start one character right and tries again, and so on.',
        'At position 5, `\\d` matches `4`. The `+` then **greedily** takes as many more digits as it can — `2` — and stops at `,`. The first success wins.',
      ],
      blocks: [{ type: 'sequence', items: ['Try a match starting at 0, 1, 2 …', 'At each start, walk the pattern piece by piece', 'Greedy `+`: take as many as possible', 'Report the first start that succeeds'] }],
      scene: {
        items: [rxText(TXT, { highlight: [5, 6], span: SCAN[7].span }), rxPattern('\\d+'), rxResult(SCAN[7].msg, { color: 'paper' })],
        focus: ['txt', 'res'],
        timeline: {
          tracks: [
            { target: 'txt', do: 'steps', prop: 'span', values: SCAN.map((s) => s.span), at: 300, dur: SC_T * SCAN.length },
            { target: 'txt', do: 'steps', prop: 'highlight', values: SCAN.map((s) => s.hl), at: 300, dur: SC_T * SCAN.length },
            { target: 'res', do: 'steps', prop: 'text', values: SCAN.map((s) => s.msg), at: 300, dur: SC_T * SCAN.length },
            { target: 'res', do: 'pulse', at: 300 + SC_T * 7 },
          ],
          duration: 300 + SC_T * SCAN.length + 1400,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Functions',
      kind: 'example',
      title: 'search, findall, match, fullmatch',
      learn: 1,
      body: [
        'The same pattern answers different questions. `findall` keeps scanning after each match and returns **all** of them as strings.',
        '`match` only tries position 0, and `fullmatch` demands that the pattern cover the **whole** string — handy for validating input.',
      ],
      blocks: [{ type: 'table', head: ['call', 'asks for', 'on "Room 42, floor 7"'], rows: RX_FUNCS.map(([c, a, r]) => [`\`${c}\``, a, `\`${r}\``]) }],
      scene: {
        items: [rxText(TXT, { highlight: [5, 6, 15], span: [win(5, 7, "'42'", 'mint'), win(15, 16, "'7'", 'mint')] }), rxPattern('\\d+'), rxResult("re.findall → ['42', '7']")],
        focus: ['txt', 'res'],
        timeline: {
          tracks: [
            { target: 'txt', do: 'steps', prop: 'span', values: [[win(5, 7, "'42'", 'mint')], [win(5, 7, "'42'", 'mint'), win(8, 9, '…', 'gray')], [win(5, 7, "'42'", 'mint'), win(12, 13, '…', 'gray')], [win(5, 7, "'42'", 'mint'), win(15, 16, "'7'", 'mint')]], at: 300, dur: 3200 },
            { target: 'txt', do: 'steps', prop: 'highlight', values: [[5, 6], [5, 6], [5, 6], [5, 6, 15]], at: 300, dur: 3200 },
            { target: 'res', do: 'show', at: 3000 },
          ],
          duration: 5000,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Classes',
      kind: 'concept',
      title: 'Character classes and quantifiers',
      learn: 2,
      body: [
        'A **character class** matches one character from a set: `\\d` a digit, `\\w` a letter, digit or `_`, `\\s` whitespace, `[aeiou]` any listed letter, `[A-Z]` a range, `.` anything but a newline.',
        'A **quantifier** says how many: `?` zero or one, `*` zero or more, `+` one or more, `{3}` exactly three, `{2,4}` two to four.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> re.fullmatch(r"\\d{3}-\\d{4}", "555-1234")', "<re.Match object; span=(0, 8), match='555-1234'>", '>>> re.fullmatch(r"\\d{3}-\\d{4}", "555-12345")', '>>> re.findall(r"colou?r", "color colour colr")', "['color', 'colour']"] },
      ],
      scene: {
        items: [
          rxText('555-1234', { cellW: 0.8, fontSize: 17, at: [0, 0], span: [win(0, 3, '\\d{3}'), win(3, 4, '-', 'lilac'), win(4, 8, '\\d{4}')] }),
          rxPattern('\\d{3}-\\d{4}', { at: [-2.0, -2.6, 0.02] }),
          rxResult('fullmatch ✓', { at: [2.0, 2.6, 0.02] }),
        ],
        focus: ['txt', 'pat', 'res'],
        timeline: {
          tracks: [
            { target: 'txt', do: 'steps', prop: 'span', values: [[], [win(0, 3, '\\d{3}')], [win(0, 3, '\\d{3}'), win(3, 4, '-', 'lilac')], [win(0, 3, '\\d{3}'), win(3, 4, '-', 'lilac'), win(4, 8, '\\d{4}')]], at: 300, dur: 3600 },
            { target: 'txt', do: 'steps', prop: 'highlight', values: [[], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3, 4, 5, 6, 7]], at: 300, dur: 3600 },
            { target: 'res', do: 'show', at: 3300 },
          ],
          duration: 5400,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Groups',
      kind: 'example',
      title: 'Groups capture parts of a match',
      learn: 3,
      body: [
        'Round brackets in a pattern make a **group**. The match remembers what each group matched: `group(1)`, `group(2)`, … in the order the brackets open. `group(0)` is the whole match.',
        'Here one search pulls the user name and the domain out of an address in a single step.',
      ],
      blocks: [
        { type: 'code', title: 'groups.py', code: 'import re\n\nm = re.search(r"(\\w+)@(\\w+)\\.com", "to ada@lab.com")\nprint(m.group(0))\nprint(m.group(1), m.group(2))' },
        { type: 'output', text: 'ada@lab.com\nada lab' },
      ],
      scene: {
        items: [
          rxText('to ada@lab.com', { cellW: 0.7, span: [win(3, 6, 'group(1)', 'sky'), win(7, 10, 'group(2)', 'sky'), win(3, 14, 'group(0)', 'accent', 2)] }),
          rxPattern('(\\w+)@(\\w+)\\.com', { at: [-3.6, -4.2, 0.02] }),
          rxResult("group(1) → 'ada'   group(2) → 'lab'", { at: [2.6, 3.0, 0.02] }),
        ],
        focus: ['txt', 'pat', 'res'],
        timeline: {
          tracks: [
            { target: 'txt', do: 'steps', prop: 'span', values: [[], [win(3, 14, 'group(0)', 'accent', 2)], [win(3, 6, 'group(1)', 'sky'), win(3, 14, 'group(0)', 'accent', 2)], [win(3, 6, 'group(1)', 'sky'), win(7, 10, 'group(2)', 'sky'), win(3, 14, 'group(0)', 'accent', 2)]], at: 300, dur: 4000 },
            { target: 'txt', do: 'steps', prop: 'highlight', values: [[], [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], [3, 4, 5], [7, 8, 9]], at: 300, dur: 4000 },
            { target: 'res', do: 'show', at: 3300 },
          ],
          duration: 5800,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Escaping',
      kind: 'problem',
      title: 'Dots and backslashes bite',
      body: [
        'In a pattern, `.` means **any character**, so `lab.com` happily matches `labxcom`. To match a real dot, escape it: `\\.`.',
        'Write patterns as **raw strings**, `r"…"`. In a normal string, Python itself reads the backslashes first: `"\\d"` triggers a `SyntaxWarning` in 3.12 and `"\\b"` silently becomes a backspace.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> re.search(r"lab.com", "labxcom")', "<re.Match object; span=(0, 7), match='labxcom'>", '>>> re.search(r"lab\\.com", "labxcom")', '>>> # None: no match'] },
        { type: 'callout', tone: 'tip', text: 'Make it a habit: every regex literal starts with `r"`.' },
      ],
      scene: {
        items: [
          rxText('labxcom', { id: 'txt', at: [0, -1.2], cellW: 0.8, fontSize: 17, highlight: [3], span: win(0, 7, 'lab.com matches!', 'rose') }),
          rxText('labxcom', { id: 'txt2', at: [3.6, 2.4], cellW: 0.8, fontSize: 17, indices: false, highlight: [], span: win(3, 4, '\\. needs a real dot', 'mint') }),
          { id: 'p1', type: 'chip', at: [-4.6, -1.2, 0.02], text: 'r"lab.com"', color: 'lilac', size: 'md' },
          { id: 'p2', type: 'chip', at: [-1.0, 2.4, 0.02], text: 'r"lab\\.com"', color: 'lilac', size: 'md' },
          { id: 'r2', type: 'chip', at: [8.0, 2.4, 0.02], text: 'None', color: 'gray', size: 'md' },
        ],
        focus: ['txt', 'txt2', 'r2'],
        timeline: {
          tracks: [
            { target: 'txt', do: 'steps', prop: 'highlight', values: [[], [3]], at: 300, dur: 1600 },
            { target: 'txt', do: 'pulse', at: 1200 },
            { target: 'r2', do: 'show', at: 3000 },
            { target: 'txt2', do: 'blink', times: 2, at: 2400, dur: 600 },
          ],
          duration: 4800,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Regular expressions, in short',
      body: ['A regex is a compact description of text. The `re` engine slides it along the string and reports where — and what — it matched.'],
      blocks: [
        {
          type: 'checklist',
          items: ['Write patterns as raw strings: `r"\\d+"`', '`search` finds the first match, `findall` all of them', '`match` checks the start, `fullmatch` the whole string', 'Classes `\\d \\w \\s [..] .` and quantifiers `? * + {n}`', 'Brackets make groups: `m.group(1)`'],
        },
      ],
      scene: {
        items: [rxText(TXT, { highlight: [5, 6], span: SCAN[7].span }), rxPattern('\\d+'), rxResult(SCAN[7].msg, { color: 'paper' })],
        timeline: {
          tracks: [
            { target: 'txt', do: 'steps', prop: 'span', values: SCAN.map((s) => s.span), at: 300, dur: SC_T * SCAN.length },
            { target: 'txt', do: 'steps', prop: 'highlight', values: SCAN.map((s) => s.hl), at: 300, dur: SC_T * SCAN.length },
            { target: 'res', do: 'steps', prop: 'text', values: SCAN.map((s) => s.msg), at: 300, dur: SC_T * SCAN.length },
          ],
          duration: 300 + SC_T * SCAN.length + 1400,
        },
      },
    },
  ],
};

export default {
  id: 'functional-python',
  number: 12,
  title: 'Functional Python',
  icon: 'function',
  summary: 'Functions as values, lambdas, map/filter/reduce and generators.',
  source: 'MOOC.fi part 12',
  lessons: [functionsAsValues, lambdaLesson, closures, decorators, generators, lazyPipelines, mapFilterReduce, regularExpressions],
};
