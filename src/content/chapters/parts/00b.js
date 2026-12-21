// Lessons for chapter 00, group b. Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE1.md.
// 6. names-and-objects · 7. frames-call-stack · 8. errors-at-each-stage
// All outputs below were checked against CPython 3.12.

/* ═════════════════════════ 6 · Names, Objects and Memory ═════════════════════════ */

// The shared world: a code panel and a namespace table at the back, a strip for
// names on the left, the heap of objects on the right.
const nsTable = (rows, extra = {}) => ({ id: 'ns', type: 'table', at: [5.6, -3], title: 'globals', color: 'sky', rows, minRows: 2, w: 3.8, ...extra });
const mainCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [0.2, -3], title: 'main.py', lines, w: 3.9, ...extra });
const namesZone = { id: 'names', type: 'zone', at: [0.6, 2.4], w: 2.6, d: 4.4, label: 'names', color: 'sky' };
const heapZone = { id: 'heap', type: 'zone', at: [6.4, 2.4], w: 7, d: 4.4, label: 'heap · objects', color: 'gray' };
const obj = (id, at, label, extra = {}) => ({ id, type: 'box', at, w: 1.3, d: 1.3, h: 0.9, color: 'mint', label, sub: 'int', ...extra });
const name = (id, at, n, to, extra = {}) => ({ id, type: 'tag', at, name: n, to, color: 'sky', ...extra });

const ALIAS_CODE = ['x = 300', 'y = x', 'x = x + 1'];
const RC = 1100; // ms per line in the refcount step
const REF_CODE = ['a = [1, 2]', 'b = a', 'del a', 'b = None'];
const REF_RUN = [
  { ns: [['a', '→ list']], count: 'refcount 1' },
  { ns: [['a', '→ list'], ['b', '→ list']], count: 'refcount 2' },
  { ns: [['b', '→ list']], count: 'refcount 1' },
  { ns: [['b', '→ None']], count: 'refcount 0' },
];
const CYCLE_CODE = ['import gc', 'a = []', 'b = [a]', 'a.append(b)', 'del a, b', 'gc.collect()   # 2'];

const namesAndObjects = {
  id: 'names-and-objects',
  title: 'Names, Objects and Memory',
  summary:
    'What a variable really is: a name in a table, pointing at an object in memory. How assignment moves names, how objects die, and why the is operator is not the same as ==.',
  minutes: 9,
  learn: [
    'Every value is an object: identity, type, value',
    'Names are references stored in a namespace',
    'Assignment moves a name; it never changes an object',
    'Reference counts, garbage collection, and `is`',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Objects',
      kind: 'concept',
      title: 'Every value is an object',
      learn: 0,
      body: [
        'When the PVM runs `x = 300`, the value 300 already exists as an **object**: a small record in memory that holds the number.',
        'Every object has an **identity** (which object it is), a **type** (what it can do) and a **value**. Identity and type never change while the object lives.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> x = 300', '>>> id(x)', '4371652304', '>>> type(x)', "<class 'int'>"] },
        { type: 'callout', tone: 'info', text: 'In CPython, `id()` is simply the object’s **memory address**. Run it again tomorrow and you get another number.' },
      ],
      scene: {
        items: [
          mainCode(ALIAS_CODE, { highlight: 1, reveal: 1 }),
          heapZone,
          obj('o300', [5, 1.6], '300'),
          { id: 'anatomy', type: 'table', at: [9.2, -0.6], title: 'one object', color: 'mint', rows: [['identity', '4371652304'], ['type', 'int'], ['value', '300']] },
        ],
        links: [{ id: 'l-anat', from: 'o300', to: 'anatomy', kind: 'dashed', route: 'xy' }],
        focus: ['o300', 'anatomy'],
        timeline: {
          tracks: [
            { target: 'o300', do: 'show', at: 300 },
            { target: 'o300', do: 'pulse', at: 900 },
            { target: 'anatomy', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 1400, dur: 2100, ease: 'linear' },
            { target: 'anatomy', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 1400, dur: 3400 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Names',
      kind: 'how',
      title: 'A name is a row in a namespace',
      learn: 1,
      body: [
        'The name `x` is not the object. It is a **reference**: an entry in a **namespace**, a dict-like table from names to objects.',
        'Names at the top level of a file live in the **globals** namespace. Storing `x` writes one row: the key `x` and a pointer to the object.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> x = 300', ">>> globals()['x']", '300'] },
        { type: 'callout', tone: 'tip', text: 'We draw a name as a **tag** on a string tied to its object. The table row and the tag show the same fact.' },
      ],
      scene: {
        items: [
          mainCode(ALIAS_CODE, { highlight: 1, reveal: 1 }),
          nsTable([['x', '→ int 300']]),
          namesZone,
          heapZone,
          obj('o300', [5, 1.6], '300'),
          name('n-x', [0.6, 1.4], 'x', 'o300'),
        ],
        links: [{ id: 'l-ns', from: 'ns', to: 'n-x', kind: 'dashed', route: 'yx' }],
        focus: ['ns', 'n-x', 'o300'],
        timeline: {
          tracks: [
            { target: 'ns', do: 'steps', prop: 'rows', values: [[], [['x', '→ int 300']]], at: 0, dur: 1800 },
            { target: 'ns', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 1800 },
            { target: 'n-x', do: 'show', at: 1300 },
            { target: 'o300', do: 'pulse', at: 2200 },
          ],
          duration: 4600,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Aliases',
      kind: 'example',
      title: 'Two names, one object',
      body: [
        '`y = x` copies nothing. Python looks up the object `x` refers to and stores a **second reference** to it under the key `y`.',
        'Now two tags hang on one object. The `is` operator compares **identity** — are these the very same object? — so `x is y` is `True`.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> y = x', '>>> x is y', 'True', '>>> id(x) == id(y)', 'True'] }],
      scene: {
        items: [
          mainCode(ALIAS_CODE, { highlight: 2, reveal: 2 }),
          nsTable([['x', '→ int 300'], ['y', '→ int 300']], { highlight: 1 }),
          namesZone,
          heapZone,
          obj('o300', [5, 1.6], '300'),
          name('n-x', [0.6, 1.4], 'x', 'o300'),
          name('n-y', [0.6, 3.4], 'y', 'o300'),
          { id: 'q-is', type: 'chip', at: [8.2, 1.0, 0.02], text: 'x is y  →  True', color: 'accent', size: 'md' },
        ],
        focus: ['n-y', 'o300', 'ns'],
        timeline: {
          tracks: [
            { target: 'ns', do: 'steps', prop: 'rows', values: [[['x', '→ int 300']], [['x', '→ int 300'], ['y', '→ int 300']]], at: 0, dur: 1600 },
            { target: 'n-y', do: 'show', at: 900 },
            { target: 'o300', do: 'pulse', at: 1600 },
            { target: 'q-is', do: 'show', at: 2400 },
          ],
          duration: 4800,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Rebind',
      kind: 'example',
      title: 'Rebinding moves the tag',
      learn: 2,
      body: [
        '`x = x + 1` reads the object `x` refers to, computes 301 and gets a **new** int object. Then it moves the tag `x` onto it.',
        'The object 300 is untouched: ints are **immutable**. `y` still refers to it. Assignment never changes an object; it changes which object a name refers to.',
      ],
      blocks: [
        { type: 'sequence', items: ['Evaluate `x + 1` → a new object `301`', 'Rebind `x` in the namespace', '`y` still refers to `300`'] },
        { type: 'terminal', title: 'Python shell', lines: ['>>> x = x + 1', '>>> x, y', '(301, 300)', '>>> x is y', 'False'] },
      ],
      scene: {
        items: [
          mainCode(ALIAS_CODE, { highlight: 3 }),
          nsTable([['x', '→ int 301'], ['y', '→ int 300']], { highlight: 0 }),
          namesZone,
          heapZone,
          obj('o300', [5, 1.6], '300'),
          obj('o301', [8, 3.4], '301'),
          name('n-x', [0.6, 1.4], 'x', 'o301'),
          name('n-y', [0.6, 3.4], 'y', 'o300'),
        ],
        focus: ['o301', 'n-x', 'ns'],
        timeline: {
          tracks: [
            { target: 'o301', do: 'show', at: 700 },
            { target: 'n-x', do: 'steps', prop: 'to', values: ['o300', 'o301'], at: 0, dur: 3200 },
            { target: 'ns', do: 'steps', prop: 'rows', values: [[['x', '→ int 300'], ['y', '→ int 300']], [['x', '→ int 301'], ['y', '→ int 300']]], at: 0, dur: 3200 },
            { target: 'n-x', do: 'pulse', at: 1700 },
            { target: 'o300', do: 'pulse', at: 2800 },
          ],
          duration: 5200,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Refcount',
      kind: 'how',
      title: 'Objects die when nothing refers to them',
      learn: 3,
      body: [
        'Every CPython object carries a **reference count**: how many references point at it. Binding a name adds one; `del` or rebinding the name removes one.',
        'When the count reaches **0**, nothing can reach the object any more, so CPython frees its memory immediately.',
      ],
      blocks: [
        { type: 'code', title: 'refcount.py', code: 'a = [1, 2]   # count 1\nb = a        # count 2\ndel a        # count 1\nb = None     # count 0: freed' },
        { type: 'callout', tone: 'info', text: '`del a` deletes the **name**, not the object. `sys.getrefcount(b)` reports one extra: its own argument is a temporary reference.' },
      ],
      scene: {
        items: [
          mainCode(REF_CODE, { title: 'refcount.py', highlight: 4 }),
          nsTable(REF_RUN[3].ns),
          namesZone,
          heapZone,
          { id: 'lst', type: 'cells', at: [5.4, 1.8, 0.02], values: ['1', '2'], label: 'list', color: 'peach', indices: false },
          { id: 'none', type: 'box', at: [8.6, 3.4], w: 1.2, d: 1.2, h: 0.7, color: 'gray', label: 'None', labelSize: 13 },
          { id: 'rc', type: 'chip', at: [5.4, 3.0, 0.02], text: 'refcount 0', color: 'accent', size: 'sm' },
          name('n-a', [0.6, 1.4], 'a', 'lst'),
          name('n-b', [0.6, 3.4], 'b', 'none'),
        ],
        focus: ['lst', 'rc', 'code'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4], at: 0, dur: RC * 4 },
            { target: 'ns', do: 'steps', prop: 'rows', values: REF_RUN.map((r) => r.ns), at: 0, dur: RC * 4 },
            { target: 'rc', do: 'steps', prop: 'text', values: REF_RUN.map((r) => r.count), at: 0, dur: RC * 4 },
            { target: 'n-b', do: 'steps', prop: 'to', values: ['lst', 'lst', 'lst', 'none'], at: 0, dur: RC * 4 },
            { target: 'n-b', do: 'show', at: RC },
            { target: 'n-a', do: 'hide', at: RC * 2 },
            { target: 'rc', do: 'pulse', at: RC * 3 + 100 },
            { target: 'lst', do: 'blink', times: 2, at: RC * 3 + 500, dur: 700 },
            { target: 'lst', do: 'hide', at: RC * 3 + 1200, dur: 500 },
          ],
          duration: RC * 4 + 1800,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Cycles',
      kind: 'depth',
      title: 'Cycles need the garbage collector',
      body: [
        'Two objects can refer to each other. After `del a, b`, each list still has a count of 1 — from the other list — yet no name can reach either.',
        'Counting alone never frees such a **cycle**. CPython’s **cyclic garbage collector** runs from time to time, finds groups nothing outside can reach, and frees them.',
      ],
      blocks: [
        { type: 'code', title: 'cycle.py', code: CYCLE_CODE.join('\n'), highlight: [5, 6] },
        { type: 'callout', tone: 'tip', text: '`gc.collect()` runs a collection now and returns how many unreachable objects it found: here, the 2 lists.' },
      ],
      scene: {
        items: [
          mainCode(CYCLE_CODE, { title: 'cycle.py', highlight: 6 }),
          nsTable([]),
          namesZone,
          heapZone,
          { id: 'la', type: 'box', at: [5, 1.6], w: 1.3, d: 1.3, h: 0.8, color: 'peach', label: '[b]', sub: 'list', title: 'refcount 1' },
          { id: 'lb', type: 'box', at: [8, 3.4], w: 1.3, d: 1.3, h: 0.8, color: 'peach', label: '[a]', sub: 'list', title: 'refcount 1' },
          { id: 'gc', type: 'machine', at: [11.2, 1.2], w: 2, d: 2, h: 0.5, chipLabel: 'gc', busy: true },
          name('n-a', [0.6, 1.4], 'a', 'la'),
          name('n-b', [0.6, 3.4], 'b', 'lb'),
        ],
        links: [
          { id: 'l-ab', from: 'la', to: 'lb', kind: 'line', route: 'xy', arrow: true, color: 'peach', z: 0.45 },
          { id: 'l-ba', from: 'lb', to: 'la', kind: 'line', route: 'xy', arrow: true, color: 'peach', z: 0.45 },
          { id: 'l-gc', from: 'gc', to: 'lb', kind: 'dashed', route: 'yx' },
        ],
        focus: ['la', 'lb', 'gc'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3, 4, 5, 6], at: 0, dur: 5000 },
            { target: 'ns', do: 'steps', prop: 'rows', values: [[['a', '→ list']], [['a', '→ list'], ['b', '→ list']], [['a', '→ list'], ['b', '→ list']], [], []], at: 0, dur: 5000 },
            { target: 'la', do: 'steps', prop: 'title', values: ['refcount 1', 'refcount 2', 'refcount 2', 'refcount 1', 'refcount 1'], at: 0, dur: 5000 },
            { target: 'lb', do: 'steps', prop: 'title', values: ['', 'refcount 1', 'refcount 2', 'refcount 1', 'refcount 1'], at: 0, dur: 5000 },
            { target: 'la', do: 'steps', prop: 'label', values: ['[]', '[]', '[b]'], at: 0, dur: 3000 },
            { target: 'lb', do: 'show', at: 1000 },
            { target: 'n-b', do: 'show', at: 1000 },
            { target: 'l-ab', do: 'show', at: 2000 },
            { target: 'l-ba', do: 'show', at: 1000 },
            { target: 'n-a', do: 'hide', at: 3000 },
            { target: 'n-b', do: 'hide', at: 3000 },
            { target: 'gc', do: 'pulse', at: 4100 },
            { target: 'la', do: 'hide', at: 4600, dur: 500 },
            { target: 'lb', do: 'hide', at: 4600, dur: 500 },
            { target: 'l-ab', do: 'hide', at: 4600, dur: 500 },
            { target: 'l-ba', do: 'hide', at: 4600, dur: 500 },
          ],
          duration: 6600,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'is vs ==',
      kind: 'problem',
      title: 'Same value is not same object',
      body: [
        '`==` asks: **equal values**? `is` asks: **the same object**? Two different objects can hold equal values.',
        'CPython creates the ints **−5 to 256** once, at startup, and reuses them. So `is` seems to work for small numbers, then "breaks" at 257. Compare values with `==`; keep `is` for `None`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> a = int("256"); b = int("256")', '>>> a is b', 'True', '>>> c = int("257"); d = int("257")', '>>> c is d', 'False', '>>> c == d', 'True'] },
        { type: 'callout', tone: 'warn', text: 'Writing `x is 257` with a literal makes Python 3.12 print a **SyntaxWarning**: `"is" with \'int\' literal. Did you mean "=="?`' },
      ],
      scene: {
        items: [
          { id: 'cache', type: 'zone', at: [1.6, 1.6], w: 5.4, d: 2.6, color: 'mint' },
          { id: 'cache-l', type: 'label', at: [-1, -0.4], text: 'small-int cache: −5 … 256', size: 13, upper: true },
          { id: 's-5', type: 'box', at: [-0.4, 1.6], w: 0.8, d: 0.8, h: 0.5, color: 'mint', label: '-5', labelSize: 12 },
          { id: 's-dots', type: 'box', at: [0.7, 1.6], w: 0.8, d: 0.8, h: 0.5, color: 'mint', label: '…', labelSize: 12, opacity: 0.6 },
          { id: 's255', type: 'box', at: [1.8, 1.6], w: 0.8, d: 0.8, h: 0.5, color: 'mint', label: '255', labelSize: 11 },
          { id: 's256', type: 'box', at: [3.1, 1.6], w: 1, d: 1, h: 0.7, color: 'mint', label: '256', labelSize: 13 },
          { id: 'c1', type: 'box', at: [7.2, 0.6], w: 1.1, d: 1.1, h: 0.7, color: 'mint', label: '257', sub: 'int', labelSize: 13 },
          { id: 'c2', type: 'box', at: [9.2, 0.6], w: 1.1, d: 1.1, h: 0.7, color: 'mint', label: '257', sub: 'int', labelSize: 13 },
          name('n-a', [2, 4.6], 'a', 's256'),
          name('n-b', [3.6, 4.6], 'b', 's256'),
          name('n-c', [7.2, 3.4], 'c', 'c1'),
          name('n-d', [9.2, 3.4], 'd', 'c2'),
          { id: 'r1', type: 'chip', at: [2.8, 6.2, 0.02], text: 'a is b  →  True', color: 'mint', size: 'sm' },
          { id: 'r2', type: 'chip', at: [8.2, 5, 0.02], text: 'c is d  →  False', color: 'rose', size: 'sm' },
          { id: 'r3', type: 'chip', at: [8.2, 6.5, 0.02], text: 'c == d  →  True', color: 'mint', size: 'sm' },
        ],
        focus: ['s256', 'c1', 'c2', 'r1', 'r2', 'r3'],
        timeline: {
          tracks: [
            { target: 'n-a', do: 'show', at: 300 },
            { target: 'n-b', do: 'show', at: 800 },
            { target: 's256', do: 'pulse', at: 1300 },
            { target: 'r1', do: 'show', at: 1700 },
            { target: 'c1', do: 'show', at: 2600 },
            { target: 'n-c', do: 'show', at: 2600 },
            { target: 'c2', do: 'show', at: 3200 },
            { target: 'n-d', do: 'show', at: 3200 },
            { target: 'r2', do: 'show', at: 4000 },
            { target: 'r3', do: 'show', at: 4800 },
          ],
          duration: 6600,
        },
      },
    },

    /* 8 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Names point, objects live',
      body: [
        'A Python variable is a **name** in a namespace that refers to an **object** in memory. Assignment binds names; an object lives as long as something refers to it.',
      ],
      blocks: [
        {
          type: 'checklist',
          items: ['Every value is an object: identity, type, value', 'A name is a reference stored in a namespace (a dict)', 'Assignment moves a name; it never copies or changes an object', 'Refcount 0 frees an object; the cyclic GC frees cycles', '`==` compares values, `is` compares identity'],
        },
      ],
      scene: {
        items: [
          mainCode(ALIAS_CODE),
          nsTable([['x', '→ int 301'], ['y', '→ int 300']]),
          namesZone,
          heapZone,
          obj('o300', [5, 1.6], '300', { title: 'refcount 1' }),
          obj('o301', [8, 3.4], '301', { title: 'refcount 1' }),
          name('n-x', [0.6, 1.4], 'x', 'o301'),
          name('n-y', [0.6, 3.4], 'y', 'o300'),
        ],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 0], at: 0, dur: 4800 },
            { target: 'ns', do: 'steps', prop: 'rows', values: [[['x', '→ int 300']], [['x', '→ int 300'], ['y', '→ int 300']], [['x', '→ int 301'], ['y', '→ int 300']], [['x', '→ int 301'], ['y', '→ int 300']]], at: 0, dur: 4800 },
            { target: 'n-x', do: 'steps', prop: 'to', values: ['o300', 'o300', 'o301'], at: 0, dur: 3600 },
            { target: 'n-y', do: 'show', at: 1200 },
            { target: 'o301', do: 'show', at: 2400 },
            { target: 'o300', do: 'steps', prop: 'title', values: ['refcount 1', 'refcount 2', 'refcount 1'], at: 0, dur: 3600 },
          ],
          duration: 6400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 7 · Frames and the Call Stack ═════════════════════════ */

const CALL_CODE = [
  'def square(n):',
  '    return n * n',
  '',
  'def sum_squares(a, b):',
  '    return square(a) + square(b)',
  '',
  'total = sum_squares(3, 4)',
  'print(total)',
];
const callCode = (extra = {}) => ({ id: 'code', type: 'code', at: [0, -3], title: 'calls.py', lines: CALL_CODE, ...extra });
const callStack = (layers, extra = {}) => ({ id: 'calls', type: 'stack', at: [5, 2.2], w: 3.2, d: 1.6, layerH: 0.6, title: 'call stack', layers, minLayers: 3, mono: true, labelSize: 13, ...extra });
const globalsT = (rows, extra = {}) => ({ id: 'glob', type: 'table', at: [7.6, -3], title: 'globals', color: 'sky', rows, minRows: 3, ...extra });
const localsT = (title, rows, extra = {}) => ({ id: 'loc', type: 'table', at: [10.6, 1], title, color: 'peach', rows, minRows: 2, ...extra });

const F = {
  mod: { label: '<module>', color: 'sand' },
  ss: { label: 'sum_squares', color: 'peach', sub: 'a=3 b=4' },
  sq3: { label: 'square', color: 'accent', sub: 'n=3' },
  sq4: { label: 'square', color: 'accent', sub: 'n=4' },
};
const GLOB_DEFS = [['square', '→ function'], ['sum_squares', '→ function']];

// Step 4: square(3), then square(4), each pushed on top of sum_squares and popped again.
const NT = 1000;
const NEST = [
  { stack: [F.mod, F.ss], hl: 5, loc: ['sum_squares locals', [['a', '3'], ['b', '4']]], ret: 'square(a) + square(b)' },
  { stack: [F.mod, F.ss, F.sq3], hl: 2, loc: ['square locals', [['n', '3']]], ret: 'square(a) + square(b)' },
  { stack: [F.mod, F.ss], hl: 5, loc: ['sum_squares locals', [['a', '3'], ['b', '4']]], ret: '9 + square(b)' },
  { stack: [F.mod, F.ss, F.sq4], hl: 2, loc: ['square locals', [['n', '4']]], ret: '9 + square(b)' },
  { stack: [F.mod, F.ss], hl: 5, loc: ['sum_squares locals', [['a', '3'], ['b', '4']]], ret: '9 + 16' },
  { stack: [F.mod, F.ss], hl: 5, loc: ['sum_squares locals', [['a', '3'], ['b', '4']]], ret: '25' },
];

const DOWN = (n) => ({ label: `down(n=${n})`, color: 'peach' });
const REC_LAYERS = [
  [F.mod],
  [F.mod, DOWN(0)],
  [F.mod, DOWN(0), DOWN(1)],
  [F.mod, DOWN(0), DOWN(1), DOWN(2)],
  [F.mod, DOWN(0), DOWN(1), DOWN(2), { label: '⋮', color: 'peach' }],
  [F.mod, DOWN(0), DOWN(1), DOWN(2), { label: '⋮', color: 'peach' }, { label: 'down(n=…)', color: 'rose' }],
];

const framesCallStack = {
  id: 'frames-call-stack',
  title: 'Frames and the Call Stack',
  summary:
    'Each function call gets its own frame — its own locals, its own value stack, its own place in the code. Frames pile up on the call stack and come off when a function returns.',
  minutes: 8,
  learn: [
    'Each call creates a frame',
    'What a frame holds',
    'Returning pops the frame and drops its locals',
    'Deep recursion and RecursionError',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Module',
      kind: 'concept',
      title: 'Code always runs inside a frame',
      body: [
        'The PVM never runs bytecode on its own. It runs it inside a **frame**: a record of one running piece of code.',
        'Running `calls.py` creates the first frame, for the module itself, `<module>`. Its names live in **globals**. The two `def` lines run first: each makes a function object and binds its name.',
      ],
      blocks: [{ type: 'code', title: 'calls.py', code: CALL_CODE.join('\n'), highlight: [1, 4] }],
      scene: {
        items: [
          callCode({ highlight: 1 }),
          globalsT(GLOB_DEFS),
          callStack([F.mod]),
        ],
        links: [{ id: 'l-glob', from: 'calls', to: 'glob', kind: 'dashed', route: 'yx' }],
        focus: ['calls', 'glob'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[], [F.mod]], at: 0, dur: 1000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 4, 0], at: 1000, dur: 3000 },
            { target: 'glob', do: 'steps', prop: 'rows', values: [[GLOB_DEFS[0]], GLOB_DEFS, GLOB_DEFS], at: 1000, dur: 3000 },
          ],
          duration: 5200,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Call',
      kind: 'how',
      title: 'A call pushes a new frame',
      learn: 0,
      body: [
        'Line 7 calls `sum_squares(3, 4)`. The PVM creates a **new frame** for it and puts it on top of the **call stack**, above `<module>`.',
        'The new frame has its own **locals**: `a` is bound to 3 and `b` to 4. Then the PVM starts running the function’s bytecode in that frame.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'Only the **top** frame is running. The frames below are paused, each waiting at the call it made.' }],
      scene: {
        items: [
          callCode({ highlight: 5 }),
          globalsT(GLOB_DEFS),
          callStack([F.mod, F.ss]),
          localsT('sum_squares locals', [['a', '3'], ['b', '4']]),
        ],
        links: [{ id: 'l-loc', from: 'calls', to: 'loc', kind: 'dashed', route: 'xy' }],
        focus: ['calls', 'loc', 'code'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [7, 5], at: 0, dur: 2400 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[F.mod], [F.mod, F.ss]], at: 0, dur: 2400 },
            { target: 'loc', do: 'show', at: 1300 },
            { target: 'loc', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 1500, dur: 900, ease: 'linear' },
          ],
          duration: 4600,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Inside',
      kind: 'depth',
      title: 'What a frame holds',
      learn: 1,
      body: [
        'A frame bundles everything one call needs: the **code object** it runs, its **locals**, its own **value stack**, the position of the **next instruction**, and a **back pointer** to the caller’s frame.',
        'The back pointer is how `return` knows where to go: control resumes in the caller, right after its call.',
      ],
      blocks: [
        { type: 'table', head: ['Part', 'In sum_squares, before calling square(a)'], rows: [['code', 'the bytecode of `sum_squares`'], ['locals', '`a = 3`, `b = 4`'], ['value stack', '`square`, `3`'], ['next instruction', '`CALL 1`'], ['back', 'the `<module>` frame']] },
        { type: 'callout', tone: 'info', text: 'Since 3.11, CPython keeps frames in a compact internal form and builds a full frame object only when asked — by a traceback or `sys._getframe()`.' },
      ],
      scene: {
        items: [
          callStack([F.mod, F.ss]),
          { id: 'frame', type: 'table', at: [11.4, -1.0], title: 'frame · sum_squares', color: 'peach', rows: [['code', 'sum_squares'], ['locals', 'a = 3, b = 4'], ['value stack', 'square, 3'], ['next instr', 'CALL 1'], ['back', '→ <module> frame']] },
        ],
        links: [
          { id: 'l-frame', from: 'frame', to: 'calls', kind: 'dashed', label: 'top frame' },
        ],
        focus: ['frame', 'calls'],
        timeline: {
          tracks: [
            { target: 'frame', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 300, dur: 2500, ease: 'linear' },
            { target: 'frame', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, -1], at: 300, dur: 4200 },
            { target: 'calls', do: 'pulse', at: 3400 },
          ],
          duration: 6000,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Nesting',
      kind: 'example',
      title: 'Frames stack up and come off',
      body: [
        '`square(a)` pushes a third frame, with its own `n = 3`. It returns 9 and its frame is **popped**. Then `square(b)` pushes a **fresh** frame with `n = 4`, returns 16, and is popped too.',
        'The two `n`s never meet: each lived in a different frame. This is why local variables of different calls cannot clash.',
      ],
      blocks: [{ type: 'sequence', items: ['push `square` (n=3) → returns 9 → pop', 'push `square` (n=4) → returns 16 → pop', '`sum_squares` computes 9 + 16'] }],
      scene: {
        items: [
          callCode({ highlight: 5 }),
          callStack([F.mod, F.ss]),
          localsT('sum_squares locals', [['a', '3'], ['b', '4']]),
          { id: 'expr', type: 'chip', at: [4.6, 5.8, 0.02], text: '25', color: 'accent', size: 'md', mono: true },
        ],
        links: [
          { id: 'l-loc', from: 'calls', to: 'loc', kind: 'dashed', route: 'xy' },
          { id: 'l-expr', from: 'calls', to: 'expr', kind: 'flow', arrow: true },
        ],
        focus: ['calls', 'loc', 'expr', 'code'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: NEST.map((s) => s.stack), at: 0, dur: NT * NEST.length },
            { target: 'code', do: 'steps', prop: 'highlight', values: NEST.map((s) => s.hl), at: 0, dur: NT * NEST.length },
            { target: 'loc', do: 'steps', prop: 'title', values: NEST.map((s) => s.loc[0]), at: 0, dur: NT * NEST.length },
            { target: 'loc', do: 'steps', prop: 'rows', values: NEST.map((s) => s.loc[1]), at: 0, dur: NT * NEST.length },
            { target: 'expr', do: 'steps', prop: 'text', values: NEST.map((s) => s.ret), at: 0, dur: NT * NEST.length },
            { target: 'expr', do: 'pulse', at: NT * 5 + 100 },
          ],
          duration: NT * NEST.length + 1600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Return',
      kind: 'how',
      title: 'Return pops the frame',
      learn: 2,
      body: [
        '`sum_squares` returns 25. Its frame is **popped**, and its locals `a` and `b` go with it. The return value is handed back to the waiting caller.',
        '`<module>` resumes on line 7, binds `total` in globals and moves on to `print(total)`. When `<module>` finishes too, the stack is empty and the program ends.',
      ],
      blocks: [
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 calls.py', '25'] },
        { type: 'callout', tone: 'tip', text: 'Each call starts with **fresh** locals. Nothing from the last call of `square` survives into the next one.' },
      ],
      scene: {
        items: [
          callCode({ highlight: 8 }),
          globalsT([...GLOB_DEFS, ['total', '25']], { highlight: 2 }),
          callStack([F.mod]),
          { id: 'ret', type: 'chip', at: [5, 2.2, 2.1], text: '25', color: 'mint', size: 'md' },
          { id: 'term', type: 'screen', at: [11.4, 3.2], w: 3.6, rows: 3, lines: ['$ python3 calls.py', '25'] },
        ],
        links: [{ id: 'l-glob', from: 'calls', to: 'glob', kind: 'dashed', route: 'yx' }],
        focus: ['calls', 'glob', 'term', 'ret'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[F.mod, F.ss], [F.mod]], at: 0, dur: 2000 },
            { target: 'ret', do: 'move', path: [[5, 2.2, 2.1], [5, 2.2, 1.0], [7.6, -2.4, 1.6]], at: 1000, dur: 1600 },
            { target: 'ret', do: 'hide', at: 2600, dur: 300 },
            { target: 'glob', do: 'steps', prop: 'rows', values: [GLOB_DEFS, [...GLOB_DEFS, ['total', '25']]], at: 0, dur: 5200 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [5, 7, 8], at: 0, dur: 4200 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['$ python3 calls.py'], ['$ python3 calls.py', '25']], at: 0, dur: 6400 },
            { target: 'term', do: 'pulse', at: 3300 },
          ],
          duration: 5400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Recursion',
      kind: 'problem',
      title: 'Recursion without an end',
      learn: 3,
      body: [
        'A function may call itself; each call pushes another frame. If nothing ever stops it, the stack keeps growing.',
        'CPython refuses to grow it forever. At a depth of **1000** frames (the default **recursion limit**) it raises `RecursionError` instead of making a new frame.',
      ],
      blocks: [
        { type: 'code', title: 'down.py', code: 'def down(n):\n    return down(n + 1)\n\ndown(0)' },
        { type: 'terminal', title: 'Terminal (shortened)', lines: ['$ python3 down.py', 'Traceback (most recent call last):', '  ...', '  [Previous line repeated 996 more times]', 'RecursionError: maximum recursion depth exceeded'] },
        { type: 'callout', tone: 'info', text: '`sys.getrecursionlimit()` returns 1000. A recursive function needs a **base case** that returns without calling itself.' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [-0.4, -3.4], title: 'down.py', lines: ['def down(n):', '    return down(n + 1)', '', 'down(0)'], highlight: 2 },
          callStack(REC_LAYERS[5], { at: [6.4, 2.4] }),
          { id: 'depth', type: 'chip', at: [6.4, 5.6, 0.02], text: 'depth 1000', color: 'rose', size: 'md' },
          { id: 'term', type: 'screen', at: [11.6, -0.6], w: 6.6, rows: 3, lines: ['$ python3 down.py', 'RecursionError: maximum recursion', '  depth exceeded'] },
        ],
        links: [{ id: 'l-rec', from: 'calls', to: 'term', kind: 'flow', arrow: true }],
        focus: ['calls', 'depth', 'term'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: REC_LAYERS, at: 0, dur: 4200 },
            { target: 'depth', do: 'count', from: 1, to: 1000, format: 'depth {n}', at: 0, dur: 4200, ease: 'in' },
            { target: 'term', do: 'steps', prop: 'lines', values: [['$ python3 down.py'], ['$ python3 down.py', 'RecursionError: maximum recursion', '  depth exceeded']], at: 0, dur: 8800 },
            { target: 'depth', do: 'blink', times: 2, at: 4300, dur: 600 },
          ],
          duration: 6400,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'One frame per call',
      body: [
        'Every running function has a frame on the **call stack**. A call **pushes**; a return **pops**. The top frame is the one running; the others wait at their calls.',
      ],
      blocks: [
        { type: 'checklist', items: ['Module code runs in the `<module>` frame', 'Each call creates a new frame with fresh locals', 'A frame holds code, locals, value stack, next instruction, back pointer', 'Return pops the frame and hands back a value', 'Unbounded recursion hits the limit of 1000 frames'] },
      ],
      scene: {
        items: [
          callCode({ highlight: 5 }),
          globalsT(GLOB_DEFS),
          callStack([F.mod, F.ss, F.sq3]),
          localsT('square locals', [['n', '3']]),
        ],
        links: [{ id: 'l-loc', from: 'calls', to: 'loc', kind: 'dashed', route: 'xy' }],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[F.mod], [F.mod, F.ss], [F.mod, F.ss, F.sq3], [F.mod, F.ss], [F.mod, F.ss, F.sq4], [F.mod, F.ss], [F.mod]], at: 0, dur: 6300 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [7, 5, 2, 5, 2, 5, 8], at: 0, dur: 6300 },
            { target: 'loc', do: 'steps', prop: 'rows', values: [[], [['a', '3'], ['b', '4']], [['n', '3']], [['a', '3'], ['b', '4']], [['n', '4']], [['a', '3'], ['b', '4']], []], at: 0, dur: 6300 },
            { target: 'loc', do: 'steps', prop: 'title', values: ['locals', 'sum_squares locals', 'square locals', 'sum_squares locals', 'square locals', 'sum_squares locals', 'locals'], at: 0, dur: 6300 },
          ],
          duration: 7600,
        },
      },
    },
  ],
};

/* ═════════════════════════ 8 · When Things Go Wrong ═════════════════════════ */

const STATS = [
  'def average(nums):',
  '    return sum(nums) / len(nums)',
  '',
  'def report(scores):',
  '    print("avg:", average(scores))',
  '',
  'report([])',
];
const STATS_TB = [
  'Traceback (most recent call last):',
  '  File "stats.py", line 7, in <module>',
  '    report([])',
  '  File "stats.py", line 5, in report',
  '    print("avg:", average(scores))',
  '                  ^^^^^^^^^^^^^^^',
  '  File "stats.py", line 2, in average',
  '    return sum(nums) / len(nums)',
  '           ~~~~~~~~~~^~~~~~~~~~~',
  'ZeroDivisionError: division by zero',
];
const SAFE = [
  'def average(nums):',
  '    return sum(nums) / len(nums)',
  '',
  'def report(scores):',
  '    try:',
  '        print("avg:", average(scores))',
  '    except ZeroDivisionError:',
  '        print("no scores")',
  '',
  'report([])',
  'print("done")',
];

const E = {
  mod: { label: '<module>', color: 'sand' },
  rep: { label: 'report', color: 'peach' },
  avg: { label: 'average', color: 'peach' },
};
const hot = (f, color = 'rose') => ({ ...f, color });

// Pipeline world for steps 1–3 and the recap.
const pyFile = (name, extra = {}) => ({ id: 'src', type: 'file', at: [-0.8, 1.6], name, ...extra });
const compiler = (extra = {}) => ({ id: 'compiler', type: 'machine', at: [3, 1.6], w: 2.6, d: 2.6, label: 'compile', chipLabel: 'parse', labelSize: 15, ...extra });
const pvm = (extra = {}) => ({ id: 'pvm', type: 'machine', at: [7.4, 1.6], w: 2.6, d: 2.6, label: 'run', chipLabel: 'PVM', labelSize: 15, ...extra });
const pipeLinks = [
  { id: 'p1', from: 'src', to: 'compiler', kind: 'pipe' },
  { id: 'p2', from: 'compiler', to: 'pvm', kind: 'pipe', label: 'bytecode' },
];

const errorsAtEachStage = {
  id: 'errors-at-each-stage',
  title: 'When Things Go Wrong',
  summary:
    'Errors happen at two moments: while CPython compiles your file, or while the PVM runs it. Learn which is which, how an exception travels down the call stack, and how to read a traceback.',
  minutes: 9,
  learn: [
    'Syntax errors stop the program before it runs',
    'Runtime exceptions happen while the PVM runs',
    'An exception unwinds frames until it is handled',
    'How to read a traceback, bottom-up',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Two moments',
      kind: 'concept',
      title: 'Errors happen at two moments',
      body: [
        'CPython handles your file in two phases. First it **compiles** the whole file: tokenize, parse, make bytecode. Only then does the PVM **run** that bytecode.',
        'An error can come from either phase. Which one tells you a lot: whether *any* of your code ran, and where to look.',
      ],
      blocks: [{ type: 'compare', left: { title: 'At compile time', items: ['`SyntaxError`', '`IndentationError`', 'nothing has run yet'] }, right: { title: 'At run time', items: ['`NameError`, `TypeError`', '`ZeroDivisionError`, …', 'earlier lines already ran'] } }],
      scene: {
        items: [
          pyFile('prog.py'),
          compiler({ busy: true }),
          pvm({ busy: true }),
          { id: 'e-syn', type: 'chip', at: [3, 4.2, 0.02], text: 'SyntaxError', color: 'rose', size: 'md' },
          { id: 'e-run', type: 'chip', at: [7.4, 4.2, 0.02], text: 'NameError, TypeError, …', color: 'rose', size: 'sm' },
          { id: 'ph1', type: 'label', at: [3, 6.9], text: '1 · before running', size: 13, upper: true, anchor: 'middle' },
          { id: 'ph2', type: 'label', at: [7.4, 6.9], text: '2 · while running', size: 13, upper: true, anchor: 'middle' },
        ],
        links: pipeLinks,
        focus: ['compiler', 'pvm', 'e-syn', 'e-run'],
        timeline: {
          tracks: [
            { target: 'compiler', do: 'pulse', at: 300 },
            { target: 'e-syn', do: 'show', at: 800 },
            { target: 'e-syn', do: 'move', path: [[3, 1.6, 0.9], [3, 4.2, 0.02]], at: 800, dur: 700, ease: 'out' },
            { target: 'pvm', do: 'pulse', at: 2200 },
            { target: 'e-run', do: 'show', at: 2700 },
            { target: 'e-run', do: 'move', path: [[7.4, 1.6, 0.9], [7.4, 4.2, 0.02]], at: 2700, dur: 700, ease: 'out' },
          ],
          duration: 5000,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'SyntaxError',
      kind: 'problem',
      title: 'A SyntaxError means nothing ran',
      learn: 0,
      body: [
        'Line 2 is missing its colon. The **parser** finds this while reading the file, so CPython raises `SyntaxError` and stops. The PVM never starts.',
        'That is why `start` is **not** printed, even though line 1 is perfectly fine. The caret `^` marks where the parser gave up.',
      ],
      blocks: [
        { type: 'code', title: 'demo.py', code: 'print("start")\nif total > 10\n    print("big")', highlight: 2 },
        { type: 'callout', tone: 'info', text: '`IndentationError` is a kind of `SyntaxError`, found at the same moment — e.g. *expected an indented block after function definition on line 1*.' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.6, -2.6], title: 'demo.py', lines: ['print("start")', 'if total > 10', '    print("big")'], highlight: 2 },
          pyFile('demo.py'),
          compiler({ busy: true }),
          pvm({ busy: false, opacity: 0.45, sub: 'never started' }),
          { id: 'e-syn', type: 'chip', at: [3, 4.2, 0.02], text: 'SyntaxError', color: 'rose', size: 'md' },
          { id: 'term', type: 'screen', at: [10.8, -1.6], w: 5.8, rows: 5, lines: ['$ python3 demo.py', '  File "demo.py", line 2', '    if total > 10', '                 ^', "SyntaxError: expected ':'"] },
        ],
        links: [
          pipeLinks[0],
          { id: 'p2', from: 'compiler', to: 'pvm', kind: 'dashed', label: 'never reached' },
          { id: 'l-err', from: 'compiler', to: 'term', kind: 'flow', route: 'yx', color: 'rose', arrow: true },
        ],
        focus: ['compiler', 'e-syn', 'term', 'code'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 1600 },
            { target: 'e-syn', do: 'show', at: 1000 },
            { target: 'e-syn', do: 'blink', times: 2, at: 1300, dur: 600 },
            { target: 'term', do: 'tween', prop: 'reveal', from: 1, to: 5, at: 2000, dur: 1400, ease: 'linear' },
          ],
          duration: 5200,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Runtime',
      kind: 'problem',
      title: 'Runtime errors stop a running program',
      learn: 1,
      body: [
        'This file has no syntax errors, so it compiles and starts running. Line 2 prints `start`. Line 3 asks for a name that does not exist, so the PVM raises a `NameError` — **mid-run**.',
        'Nothing after the failing line runs: `end` is never printed.',
      ],
      blocks: [
        { type: 'code', title: 'run.py', code: 'total = 5\nprint("start")\nprint(totl)\nprint("end")', highlight: 3 },
        { type: 'table', head: ['Code', 'Exception'], rows: [['`print(totl)`', '`NameError`'], ['`"1" + 1`', '`TypeError`'], ['`10 / 0`', '`ZeroDivisionError`'], ['`int("abc")`', '`ValueError`']] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.6, -2.6], title: 'run.py', lines: ['total = 5', 'print("start")', 'print(totl)', 'print("end")'], highlight: 3 },
          pyFile('run.py'),
          compiler({ busy: false, opacity: 0.7 }),
          pvm({ busy: true }),
          { id: 'e-run', type: 'chip', at: [7.4, 4.2, 0.02], text: 'NameError', color: 'rose', size: 'md' },
          { id: 'term', type: 'screen', at: [11.6, -1.8], w: 7.2, rows: 8, fontSize: 11.5, lines: ['$ python3 run.py', 'start', 'Traceback (most recent call last):', '  File "run.py", line 3, in <module>', '    print(totl)', '          ^^^^', "NameError: name 'totl' is not defined.", "Did you mean: 'total'?"] },
        ],
        links: [...pipeLinks, { id: 'l-err', from: 'pvm', to: 'term', kind: 'flow', route: 'yx', color: 'rose', arrow: true }],
        focus: ['pvm', 'e-run', 'term', 'code'],
        timeline: {
          tracks: [
            { target: 'compiler', do: 'pulse', at: 100 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 500, dur: 2700 },
            { target: 'term', do: 'steps', prop: 'reveal', values: [1, 1, 2], at: 500, dur: 2700 },
            { target: 'e-run', do: 'show', at: 2600 },
            { target: 'e-run', do: 'blink', times: 2, at: 2800, dur: 600 },
            { target: 'term', do: 'tween', prop: 'reveal', from: 2, to: 8, at: 3500, dur: 1300, ease: 'linear' },
          ],
          duration: 6400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Unwinding',
      kind: 'how',
      title: 'An exception unwinds the stack',
      learn: 2,
      body: [
        '`average([])` divides by `len([])`, which is 0, and raises `ZeroDivisionError` in the top frame. `average` has no handler, so its frame is **abandoned** and the exception passes to its caller.',
        '`report` has no handler either, nor does `<module>`. With the stack empty, Python prints a **traceback** and the program stops.',
      ],
      blocks: [{ type: 'code', title: 'stats.py', code: STATS.join('\n'), highlight: 2 }],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.2, -2.8], title: 'stats.py', lines: STATS, highlight: 2 },
          callStack([], { at: [6.6, 2.4] }),
          { id: 'exc', type: 'chip', at: [2.6, 2.4, 2.1], text: 'ZeroDivisionError', color: 'rose', size: 'sm', face: 'front' },
          { id: 'term', type: 'screen', at: [12, -1.6], w: 7, rows: 6, fontSize: 11, lineH: 0.44, lines: ['$ python3 stats.py', ...STATS_TB.slice(0, 2), '  …', STATS_TB[9]] },
        ],
        links: [{ id: 'l-tb', from: 'calls', to: 'term', kind: 'flow', color: 'rose', arrow: true }],
        focus: ['calls', 'exc', 'term'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[E.mod], [E.mod, E.rep], [E.mod, E.rep, E.avg], [E.mod, E.rep, hot(E.avg)], [E.mod, hot(E.rep)], [hot(E.mod)], []], at: 0, dur: 7000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [7, 5, 2, 2, 5, 7, 0], at: 0, dur: 7000 },
            { target: 'exc', do: 'show', at: 3000 },
            { target: 'exc', do: 'move', path: [[2.6, 2.4, 2.1], [2.6, 2.4, 1.45], [2.6, 2.4, 0.8], [2.6, 2.4, 0.2]], at: 3400, dur: 2600, ease: 'linear' },
            { target: 'exc', do: 'hide', at: 6000, dur: 300 },
            { target: 'term', do: 'steps', prop: 'reveal', values: [1, 5], at: 0, dur: 12600 },
            { target: 'term', do: 'pulse', at: 6400 },
          ],
          duration: 8200,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Handled',
      kind: 'example',
      title: 'A handler stops the unwinding',
      body: [
        'Now `report` wraps the call in `try … except ZeroDivisionError`. The exception still leaves `average`, but the unwinding **stops** at the first frame with a **matching handler**.',
        'The `except` block runs, prints `no scores`, and the program carries on normally to `done`.',
      ],
      blocks: [
        { type: 'code', title: 'stats.py', code: SAFE.join('\n'), highlight: [5, 7, 8] },
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 stats.py', 'no scores', 'done'] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.2, -3.2], title: 'stats.py', lines: SAFE, highlight: 8, fontSize: 12, lineH: 0.44 },
          callStack([E.mod], { at: [6.6, 2.4] }),
          { id: 'exc', type: 'chip', at: [2.6, 2.4, 2.1], text: 'ZeroDivisionError', color: 'rose', size: 'sm', face: 'front' },
          { id: 'term', type: 'screen', at: [11.6, -1.6], w: 4, rows: 4, lines: ['$ python3 stats.py', 'no scores', 'done'] },
        ],
        links: [{ id: 'l-tb', from: 'calls', to: 'term', kind: 'flow', color: 'mint', arrow: true }],
        focus: ['calls', 'exc', 'term'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[E.mod], [E.mod, E.rep], [E.mod, E.rep, E.avg], [E.mod, E.rep, hot(E.avg)], [E.mod, hot(E.rep, 'mint')], [E.mod, hot(E.rep, 'mint')], [E.mod]], at: 0, dur: 7000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [10, 6, 2, 2, 7, 8, 11], at: 0, dur: 7000 },
            { target: 'exc', do: 'show', at: 3000 },
            { target: 'exc', do: 'move', path: [[2.6, 2.4, 2.1], [2.6, 2.4, 1.45]], at: 3400, dur: 900, ease: 'out' },
            { target: 'exc', do: 'hide', at: 4400, dur: 400 },
            { target: 'term', do: 'steps', prop: 'reveal', values: [1, 1, 1, 1, 1, 2, 3], at: 0, dur: 7000 },
          ],
          duration: 8400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Traceback',
      kind: 'how',
      title: 'Read a traceback bottom-up',
      learn: 3,
      body: [
        'A traceback lists the frames the exception passed through, **oldest first** — "most recent call last". So **start at the bottom**.',
        'The last line says **what** went wrong. The entry just above it is **where**: the deepest frame. Each entry above that is a **caller**, all the way up to `<module>`.',
      ],
      blocks: [
        { type: 'sequence', items: ['Last line: the exception type and message', 'Entry above: the line that raised it', 'Keep going up: who called whom'] },
        { type: 'callout', tone: 'tip', text: 'Since 3.11, `^^^` and `~~~^~~~` mark the exact expression that failed on each line.' },
      ],
      scene: {
        items: [
          { id: 'term', type: 'screen', at: [2.6, -1.6], w: 7.4, rows: 11, fontSize: 11.5, lineH: 0.42, lines: STATS_TB, title: 'Traceback · python3 stats.py' },
          callStack([E.mod, E.rep, E.avg], { at: [9.6, 2.2] }),
          { id: 'read', type: 'chip', at: [9.6, 5.4, 0.02], text: 'what: ZeroDivisionError', color: 'accent', size: 'md' },
        ],
        links: [{ id: 'l-tb', from: 'term', to: 'calls', kind: 'dashed', route: 'xy', label: 'same frames' }],
        focus: ['term', 'calls', 'read'],
        timeline: {
          tracks: [
            { target: 'read', do: 'steps', prop: 'text', values: ['what: ZeroDivisionError', 'where: average, line 2', 'called by: report, line 5', 'started at: <module>, line 7'], at: 400, dur: 5600 },
            {
              target: 'calls',
              do: 'steps',
              prop: 'layers',
              values: [
                [E.mod, E.rep, hot(E.avg)],
                [E.mod, E.rep, hot(E.avg, 'accent')],
                [E.mod, hot(E.rep, 'accent'), E.avg],
                [hot(E.mod, 'accent'), E.rep, E.avg],
              ],
              at: 400,
              dur: 5600,
            },
            { target: 'read', do: 'pulse', at: 1800 },
            { target: 'read', do: 'pulse', at: 3200 },
            { target: 'read', do: 'pulse', at: 4600 },
          ],
          duration: 7400,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Where an error comes from',
      body: [
        'Ask two questions of every error. **When** did it happen — while compiling, or while running? And **where** — which frame, which line? The error type and the traceback answer both.',
      ],
      blocks: [
        { type: 'checklist', items: ['`SyntaxError` / `IndentationError`: found at compile time, nothing runs', 'Runtime exceptions stop the program mid-run', 'An exception unwinds frames until a matching `except`', 'No handler: a traceback is printed and the program ends', 'Read the traceback from the bottom up'] },
      ],
      scene: {
        items: [
          pyFile('prog.py'),
          compiler({ busy: true }),
          pvm({ busy: true }),
          callStack([E.mod, E.rep, E.avg], { at: [11.6, 1.6], w: 2.8 }),
          { id: 'e-syn', type: 'chip', at: [3, 4.2, 0.02], text: 'SyntaxError', color: 'rose', size: 'md' },
          { id: 'exc', type: 'chip', at: [11.6, 4.4, 0.02], text: 'ZeroDivisionError', color: 'rose', size: 'sm' },
        ],
        links: [...pipeLinks, { id: 'l-run', from: 'pvm', to: 'calls', kind: 'line', label: 'runs frames' }],
        timeline: {
          tracks: [
            { target: 'e-syn', do: 'pulse', at: 400 },
            { target: 'pvm', do: 'pulse', at: 1400 },
            { target: 'exc', do: 'show', at: 1800 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[E.mod, E.rep, E.avg], [E.mod, E.rep], [E.mod], []], at: 2200, dur: 2600 },
          ],
          duration: 6400,
        },
      },
    },
  ],
};

export default [namesAndObjects, framesCallStack, errorsAtEachStage];
