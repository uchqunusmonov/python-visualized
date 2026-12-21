// Chapter 08 — Objects & Classes. Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE2.md.
// Adapted (rewritten) from MOOC.fi programming-26, part 8 (CC BY-NC-SA 4.0).
// All outputs below were checked against CPython.
//
// OOP visual vocabulary (shared with chapters 09 and 10):
//   CLASS     a large lilac box (label = class name, sub "class") with an upright lilac table standing
//             on its back edge, titled "class Person", listing what the class holds: methods
//             (→ function) and class attributes.
//   INSTANCE  a smaller peach box (label = class name, sub "instance") with its own upright peach
//             table, its __dict__ (attribute → value), standing on its back edge.
//   __class__ a thin dashed gray link from the instance box to the class box.
//   CALL      a method call pushes a lilac frame zone on the floor ("Person.__init__ frame") and a
//             layer on the call stack; inside the frame, `self` is a sky tag pointing at the instance.
//   NAMES     sky tags (as in chapter 00): module-level names pin to the instance box.

/* ═════════════════════════ shared builders ═════════════════════════ */

// A class object: a large lilac box with its namespace table standing on its back edge.
const classBox = (id, at, name, extra = {}) => ({ id: `${id}-box`, type: 'box', at, w: 3.4, d: 1.8, h: 0.8, color: 'lilac', label: name, sub: 'class', mono: true, labelSize: 15, ...extra });
// Panel width that keeps the rows at full font size (a fixed `w` shrinks the font of long rows).
const rowsW = (rows, min) => {
  const len = (i) => Math.max(4, ...rows.map((r) => String(r[i] ?? '').length));
  return Math.max(min, ((len(0) + len(1)) * 13 * 0.6 + 40) / 40);
};
const classTable = (id, at, name, rows, extra = {}) => ({ id, type: 'table', at: [at[0], at[1] - 0.75, 0.8], title: `class ${name}`, titleCase: 'none', color: 'lilac', rows, w: rowsW(rows, 3.6), fontSize: 13, ...extra });
const klass = (id, at, name, rows, opts = {}) => [classBox(id, at, name, opts.box), classTable(id, at, name, rows, opts.table)];

// An instance: a smaller peach box with its own __dict__ table standing on its back edge.
const instBox = (id, at, cls, extra = {}) => ({ id, type: 'box', at, w: 2.4, d: 1.4, h: 0.6, color: 'peach', label: cls, sub: 'instance', mono: true, labelSize: 13, ...extra });
const instDict = (id, at, rows, extra = {}) => ({ id: `${id}-d`, type: 'table', at: [at[0], at[1] - 0.55, 0.6], title: '__dict__', color: 'peach', rows, minRows: 2, w: rowsW(rows, 2.6), fontSize: 13, ...extra });
const inst = (id, at, cls, rows, opts = {}) => [instBox(id, at, cls, opts.box), instDict(id, at, rows, opts.dict)];
const classLink = (from, to, extra = {}) => ({ id: `l-cls-${from}`, from, to: `${to}-box`, kind: 'dashed', color: 'gray', label: '__class__', ...extra });

// The code panel stands just left of the class group: its RIGHT edge sits at x − y = CODE_RIGHT
// (a little left of the class box), its base on the line x + y = CODE_T (level with the class).
const CODE_RIGHT = -4.4;
const CODE_T = 0.6;
const CLS_AT = [0, 1];
const codeW = (title, lines, extra) => {
  const maxLen = Math.max(8, ...lines.map((l) => l.length), title.length + 6);
  return Math.max(3, (maxLen * (extra.fontSize ?? 12.5) * 0.6 + 52 + (extra.marks ? 16 : 0)) / 40);
};
const codeAt = (title, lines, extra = {}) => {
  const s = CODE_RIGHT - codeW(title, lines, extra) / 2 / 0.866;
  return [(s + CODE_T) / 2, (CODE_T - s) / 2];
};
const codeP = (title, lines, extra = {}) => ({ id: 'code', type: 'code', at: codeAt(extra.title ?? title, extra.lines ?? lines, extra), title, lines, ...extra });
const tagN = (id, at, name, to, extra = {}) => ({ id, type: 'tag', at, name, to, color: 'sky', ...extra });
const frameZ = (label, at = [2.4, 6.4], extra = {}) => ({ id: 'frame', type: 'zone', at, w: 3.6, d: 3.2, color: 'lilac', label, fill: 0.22, ...extra });
const stackL = (labels, at = [2.1, -3.9], extra = {}) => ({
  id: 'calls', type: 'stack', at, w: 3.4, d: 1.4, layerH: 0.6, minLayers: 2, title: 'call stack', mono: true, labelSize: 13,
  layers: labels.map((l) => (l === '<module>' ? { label: l, color: 'sand' } : { label: l, color: 'lilac' })), ...extra,
});

// Results and errors are upright pills: readable on every color, in both themes.
const resBox = (id, text, at, color, extra = {}) => ({ id, type: 'chip', at, text, color, size: 'md', upright: true, ...extra });
const errChip = (text, at, extra = {}) => resBox('err', text, at, 'rose', extra);

/* ═════════════════════════ 1 · objects-and-methods ═════════════════════════ */

const LIST_ROWS = [['append', 'method'], ['count', 'method'], ['sort', 'method'], ['…', '']];
const listClass = (opts) => klass('cls', CLS_AT, 'list', LIST_ROWS, opts);
const NUMS_AT = [5.6, 1];
const numsCells = (values, extra = {}) => ({ id: 'nums', type: 'cells', at: NUMS_AT, values, color: 'peach', label: 'list object', ...extra });
const numsTag = (extra = {}) => tagN('t-nums', [3.4, 4], 'nums', 'nums', extra);
const listLink = (extra = {}) => ({ id: 'l-cls-nums', from: 'nums', to: 'cls-box', kind: 'dashed', color: 'gray', label: '__class__', ...extra });
const M_CODE = ['nums = [3, 1, 2]', 'nums.append(4)', 'nums.count(1)', 'len(nums)'];

const STR_ROWS = [['upper', 'method'], ['lower', 'method'], ['split', 'method'], ['…', '']];
const strBoxO = (id, at, text, extra = {}) => ({ id, type: 'box', at, w: 1.9, d: 1.2, h: 0.6, color: 'butter', label: text, sub: 'str', mono: true, labelSize: 14, ...extra });

const TYPE_OBJS = [
  { obj: { id: 'o-int', type: 'box', at: [3.6, 2.6], w: 1.3, d: 1.2, h: 0.6, color: 'mint', label: '3', mono: true }, cls: 'int', cat: [1.0, -2.4] },
  { obj: { id: 'o-str', type: 'box', at: [6.6, -0.4], w: 1.7, d: 1.2, h: 0.6, color: 'butter', label: '"hi"', mono: true }, cls: 'str', cat: [4.0, -5.4] },
  { obj: { id: 'o-list', type: 'cells', at: [9.6, -3.4], values: ['7', '8'], color: 'peach', indices: false }, cls: 'list', cat: [7.0, -8.4] },
];
const smallClass = (id, at, name) => ({ id, type: 'box', at, w: 2, d: 1.4, h: 0.8, color: 'lilac', label: name, sub: 'class', mono: true, labelSize: 15 });

const objectsAndMethods = {
  id: 'objects-and-methods',
  title: 'Everything Has Methods',
  summary: 'Every value in Python is an object that bundles data with the operations that work on it. Those operations, methods, live on the object’s type, and every type is a class.',
  minutes: 8,
  learn: ['Objects bundle data and behaviour', 'How obj.method() finds its method', 'Methods versus plain functions', 'Every type is a class'],
  steps: [
    /* 1 */
    {
      short: 'Bundle',
      kind: 'concept',
      title: 'An object bundles data and behaviour',
      learn: 0,
      body: [
        'A list holds **data**: its items. It also comes with **behaviour**: things it knows how to do, like `append`, `count` and `sort`.',
        'Those operations are not copied into every list. They live once, on the list’s **type**, `list`. Each list object keeps a pointer to it.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'From now on we draw a **type** as a lilac box with a table of what it offers, and point every object at its type with a dashed `__class__` line.' }],
      scene: {
        items: [codeP('methods.py', M_CODE, { highlight: 1 }), ...listClass(), numsCells(['3', '1', '2']), numsTag()],
        links: [listLink()],
        focus: ['nums', 'cls', 'cls-box'],
        timeline: {
          tracks: [
            { target: 'nums', do: 'show', at: 300 },
            { target: 't-nums', do: 'show', at: 800 },
            { target: 'cls', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 1500, dur: 1600, ease: 'linear' },
            { target: 'cls-box', do: 'pulse', at: 3300 },
          ],
          duration: 5000,
        },
      },
    },

    /* 2 */
    {
      short: 'The dot',
      kind: 'how',
      title: 'The dot finds the method on the type',
      learn: 1,
      body: [
        '`nums.append(4)` is a **method call**. Python follows the object’s pointer to its type, finds `append` in the type’s table, and calls it on **this** list.',
        'The method changes the object it was called on: `nums` now holds four items. No new list is made.',
      ],
      blocks: [{ type: 'sequence', items: ['Evaluate `nums` → the list object', 'Look up `append` on its type, `list`', 'Call it with the list and `4`'] }],
      scene: {
        items: [codeP('methods.py', M_CODE, { highlight: 2 }), ...listClass({ table: { highlight: 'append' } }), numsCells(['3', '1', '2', '4'], { highlight: 3 }), numsTag()],
        links: [listLink({ kind: 'flow', color: 'accent', label: '.append' })],
        focus: ['nums', 'cls'],
        timeline: {
          tracks: [
            { target: 'cls', do: 'steps', prop: 'highlight', values: [-1, 'append'], at: 300, dur: 1600 },
            { target: 'nums', do: 'steps', prop: 'values', values: [['3', '1', '2'], ['3', '1', '2', '4']], at: 300, dur: 3000 },
            { target: 'nums', do: 'steps', prop: 'highlight', values: [-1, 3], at: 300, dur: 3000 },
          ],
          duration: 4800,
        },
      },
    },

    /* 3 */
    {
      short: 'New result',
      kind: 'example',
      title: 'String methods return new objects',
      body: [
        'Strings have methods too, on the type `str`. But a string can never change, so `s.upper()` cannot modify `s`.',
        'Instead it builds a **new** string and returns it. To keep the result, bind a name to it.',
      ],
      blocks: [
        { type: 'code', title: 'upper.py', code: 's = "hello"\nt = s.upper()\nprint(s, t)' },
        { type: 'output', text: 'hello HELLO' },
      ],
      scene: {
        items: [
          codeP('upper.py', ['s = "hello"', 't = s.upper()', 'print(s, t)'], { highlight: 2 }),
          ...klass('cls', CLS_AT, 'str', STR_ROWS, { table: { highlight: 'upper' } }),
          strBoxO('o-s', [5.6, 1], '"hello"'),
          strBoxO('o-t', [9.6, -1.4], '"HELLO"'),
          tagN('t-s', [3.4, 4], 's', 'o-s'),
          tagN('t-t', [12.8, 0.4], 't', 'o-t', { lift: 40 }),
        ],
        links: [
          { id: 'l-cls-s', from: 'o-s', to: 'cls-box', kind: 'dashed', color: 'gray', label: '__class__' },
          { id: 'l-new', from: 'o-s', to: 'o-t', kind: 'flow', arrow: true, label: '.upper()' },
        ],
        focus: ['o-s', 'o-t', 't-t'],
        timeline: {
          tracks: [
            { target: 'o-t', do: 'show', at: 1200 },
            { target: 't-t', do: 'show', at: 2000 },
            { target: 'o-s', do: 'pulse', at: 2800 },
          ],
          duration: 4600,
        },
      },
    },

    /* 4 */
    {
      short: 'Function?',
      kind: 'tradeoff',
      title: 'Methods versus plain functions',
      learn: 2,
      body: [
        'A **function** like `len` stands on its own: you pass the object in, `len(nums)`. A **method** belongs to a type and is reached through the object, `nums.count(1)`.',
        'Both are code that works on the object. The difference is where the code lives and how you reach it.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Function', items: ['`len(nums)`', 'defined on its own', 'object passed in the brackets'] }, right: { title: 'Method', items: ['`nums.count(1)`', 'defined on the type', 'object written before the dot'] } },
        { type: 'terminal', lines: ['>>> nums.count(1)', '1', '>>> len(nums)', '4'] },
      ],
      scene: {
        items: [
          codeP('methods.py', M_CODE, { highlight: 4 }),
          ...listClass({ table: { highlight: 'count' } }),
          numsCells(['3', '1', '2', '4']),
          numsTag(),
          { id: 'fn-len', type: 'box', at: [10, -1.8], w: 1.6, d: 1.2, h: 0.7, color: 'lilac', label: 'len', sub: 'function', mono: true, title: 'built-in function' },
        ],
        links: [
          listLink({ kind: 'flow', color: 'accent', label: '.count' }),
          { id: 'l-len', from: 'fn-len', to: 'nums', kind: 'flow', arrow: true, label: 'len(nums)' },
        ],
        focus: ['fn-len', 'nums', 'cls'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4], at: 0, dur: 3600 },
            { target: 'cls', do: 'steps', prop: 'highlight', values: ['count', -1], at: 0, dur: 3600 },
            { target: 'fn-len', do: 'show', at: 1800 },
            { target: 'fn-len', do: 'pulse', at: 2400 },
          ],
          duration: 5200,
        },
      },
    },

    /* 5 */
    {
      short: 'Types',
      kind: 'concept',
      title: 'Every type is a class',
      learn: 3,
      body: [
        'Ask any object for its type and Python answers with a **class**: `<class \'int\'>`, `<class \'str\'>`, `<class \'list\'>`.',
        '*Type* and *class* mean the same thing in Python 3. In this chapter you will write your own classes, and they work exactly like the built-in ones.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> type(3)', "<class 'int'>", '>>> type("hi")', "<class 'str'>", '>>> type([7, 8])', "<class 'list'>"] }],
      scene: {
        items: [...TYPE_OBJS.map((t) => t.obj), ...TYPE_OBJS.map((t) => smallClass(`c-${t.cls}`, t.cat, t.cls))],
        links: TYPE_OBJS.map((t) => ({ id: `l-${t.cls}`, from: t.obj.id, to: `c-${t.cls}`, kind: 'dashed', color: 'gray', label: '__class__' })),
        focus: TYPE_OBJS.map((t) => `c-${t.cls}`),
        timeline: {
          tracks: TYPE_OBJS.flatMap((t, i) => [
            { target: t.obj.id, do: 'pulse', at: 400 + i * 1000 },
            { target: `c-${t.cls}`, do: 'show', at: 700 + i * 1000 },
          ]),
          duration: 5000,
        },
      },
    },

    /* 6 */
    {
      short: 'None back',
      kind: 'problem',
      title: 'A method that changes returns None',
      body: [
        '`words.sort()` sorts the list **in place**. Like `append`, it returns nothing useful: the value `None`.',
        'So `result = words.sort()` binds `result` to `None`, a classic surprise. Call the method on its own line, then use `words`.',
      ],
      blocks: [
        { type: 'code', title: 'sort.py', code: 'words = ["pear", "apple"]\nresult = words.sort()\nprint(result)\nprint(words)' },
        { type: 'terminal', lines: ['None', "['apple', 'pear']"] },
      ],
      scene: {
        items: [
          codeP('sort.py', ['words = ["pear", "apple"]', 'result = words.sort()', 'print(result)', 'print(words)'], { highlight: 2 }),
          ...listClass({ table: { highlight: 'sort' } }),
          numsCells(['"apple"', '"pear"']),
          tagN('t-nums', [3.4, 4], 'words', 'nums'),
          { id: 'none', type: 'box', at: [9.4, 4], w: 1.4, d: 1.2, h: 0.6, color: 'gray', label: 'None', mono: true, labelSize: 13 },
          tagN('t-res', [7.4, 6.2], 'result', 'none'),
        ],
        links: [listLink({ kind: 'flow', color: 'accent', label: '.sort' })],
        focus: ['nums', 't-res', 'none'],
        timeline: {
          tracks: [
            { target: 'nums', do: 'steps', prop: 'values', values: [['"pear"', '"apple"'], ['"apple"', '"pear"']], at: 300, dur: 2000 },
            { target: 'none', do: 'show', at: 1800 },
            { target: 't-res', do: 'show', at: 2400 },
            { target: 't-res', do: 'blink', at: 3000, times: 2 },
          ],
          duration: 5000,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Objects and methods, in short',
      body: ['Every value is an object with data and a type. The type, a class, holds the methods; the dot reaches them through the object.'],
      blocks: [{ type: 'checklist', items: ['Objects bundle **data** and **behaviour**', '`obj.method()` looks the method up on the object’s type', 'Functions take the object as an argument; methods are reached through it', '`type(x)` is always a class'] }],
      scene: {
        items: [codeP('methods.py', M_CODE, { highlight: 0 }), ...listClass(), numsCells(['3', '1', '2', '4']), numsTag()],
        links: [listLink()],
        timeline: {
          tracks: [
            { target: 'cls', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: 3600 },
          ],
          duration: 5000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 2 · classes-blueprints ═════════════════════════ */

const BP_CODE = ['class Person:', '    pass', '', 'p = Person()', 'p.name = "Ada"', 'q = Person()', 'q.name = "Alan"'];
const P_AT = [5.6, 2.4];
const Q_AT = [6.8, -1.8];
const bpClass = (opts) => klass('cls', CLS_AT, 'Person', [], { ...opts, table: { minRows: 1, ...(opts && opts.table) } });
const pTag = () => tagN('t-p', [4, 5.2], 'p', 'p');
const qTag = () => tagN('t-q', [9.4, 1.6], 'q', 'q');

const classesBlueprints = {
  id: 'classes-blueprints',
  title: 'Classes and Instances',
  summary: 'A class statement creates a class object. Calling the class creates instances, and each instance carries its own table of attributes.',
  minutes: 8,
  learn: ['class creates a class object', 'Calling a class creates an instance', 'Each instance has its own attributes', 'type() and isinstance()'],
  steps: [
    /* 1 */
    {
      short: 'class',
      kind: 'concept',
      title: 'A class statement makes a class object',
      learn: 0,
      body: [
        'A **class** is a blueprint for a new kind of object. The `class` statement runs like `def`: it builds a **class object** and binds the name `Person` to it.',
        '`pass` means "nothing here yet". This class is empty, but it already works.',
      ],
      blocks: [
        { type: 'code', title: 'person.py', code: 'class Person:\n    pass' },
        { type: 'callout', tone: 'tip', text: 'Class names use **CapitalizedWords**: `Person`, `BankAccount`. Functions and variables stay lowercase.' },
      ],
      scene: {
        items: [codeP('person.py', BP_CODE.slice(0, 2), { highlight: 1 }), ...bpClass(), tagN('t-cls', [0.4, 4.2], 'Person', 'cls-box')],
        focus: ['cls-box', 'cls', 't-cls'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [[1, 2], 0], at: 300, dur: 3000 },
            { target: 'cls-box', do: 'show', at: 700 },
            { target: 'cls', do: 'show', at: 1100 },
            { target: 't-cls', do: 'show', at: 1900 },
          ],
          duration: 4600,
        },
      },
    },

    /* 2 */
    {
      short: 'Instance',
      kind: 'how',
      title: 'Calling the class makes an instance',
      learn: 1,
      body: [
        '`Person()` calls the class like a function. Each call builds a fresh object, an **instance** of `Person`, and returns it.',
        'The instance points back at its class through `__class__`. Its own attribute table, `__dict__`, starts empty.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> p = Person()', '>>> p', '<__main__.Person object at 0x1046f0980>'] }],
      scene: {
        items: [codeP('person.py', BP_CODE, { highlight: 4 }), ...bpClass(), ...inst('p', P_AT, 'Person', []), pTag()],
        links: [classLink('p', 'cls')],
        focus: ['p', 'p-d', 't-p'],
        timeline: {
          tracks: [
            { target: 'cls-box', do: 'pulse', at: 300 },
            { target: 'p', do: 'show', at: 800 },
            { target: 'p-d', do: 'show', at: 1200 },
            { target: 't-p', do: 'show', at: 2000 },
          ],
          duration: 4400,
        },
      },
    },

    /* 3 */
    {
      short: 'Attribute',
      kind: 'example',
      title: 'Attributes live in the instance',
      learn: 2,
      body: [
        '`p.name = "Ada"` stores an **attribute**: a name–value pair inside the object. A row appears in `p.__dict__`.',
        'Reading `p.name` looks the attribute up in that table. The class is not changed at all.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> p.name = "Ada"', '>>> p.name', "'Ada'", '>>> p.__dict__', "{'name': 'Ada'}"] }],
      scene: {
        items: [codeP('person.py', BP_CODE, { highlight: 5 }), ...bpClass(), ...inst('p', P_AT, 'Person', [['name', "'Ada'"]], { dict: { highlight: 0 } }), pTag()],
        links: [classLink('p', 'cls')],
        focus: ['p-d', 'code'],
        timeline: {
          tracks: [
            { target: 'p-d', do: 'tween', prop: 'reveal', from: 0, to: 1, at: 1000, dur: 400 },
            { target: 'p-d', do: 'pulse', at: 1600 },
          ],
          duration: 4000,
        },
      },
    },

    /* 4 */
    {
      short: 'Two',
      kind: 'how',
      title: 'Each instance has its own table',
      learn: 2,
      body: [
        'A second call, `q = Person()`, builds a **second instance** with its own empty `__dict__`. Setting `q.name` touches only that table.',
        'One class, many instances. They share the class, but never their attributes.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> q = Person()', '>>> q.name = "Alan"', '>>> p.name, q.name', "('Ada', 'Alan')", '>>> p is q', 'False'] }],
      scene: {
        items: [
          codeP('person.py', BP_CODE, { highlight: 7 }),
          ...bpClass(),
          ...inst('p', P_AT, 'Person', [['name', "'Ada'"]]),
          pTag(),
          ...inst('q', Q_AT, 'Person', [['name', "'Alan'"]], { dict: { highlight: 0 } }),
          qTag(),
        ],
        links: [classLink('p', 'cls'), classLink('q', 'cls')],
        focus: ['q', 'q-d', 'p-d'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [6, 7], at: 0, dur: 2800 },
            { target: 'q', do: 'show', at: 500 },
            { target: 'q-d', do: 'show', at: 800 },
            { target: 't-q', do: 'show', at: 1100 },
            { target: 'q-d', do: 'tween', prop: 'reveal', from: 0, to: 1, at: 1800, dur: 400 },
          ],
          duration: 4400,
        },
      },
    },

    /* 5 */
    {
      short: 'Missing',
      kind: 'problem',
      title: 'A missing attribute is an error',
      body: [
        '`q.age` was never set. Python looks in `q`’s own table, then in its class. Neither has `age`, so it raises an **AttributeError**.',
        'Setting attributes one by one is easy to forget. The next lesson fixes that with a constructor.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> q.age', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "AttributeError: 'Person' object has no attribute 'age'"] }],
      scene: {
        items: [
          codeP('person.py', [...BP_CODE, 'print(q.age)'], { highlight: 8, marks: { 8: 'error' } }),
          ...bpClass(),
          ...inst('p', P_AT, 'Person', [['name', "'Ada'"]]),
          pTag(),
          ...inst('q', Q_AT, 'Person', [['name', "'Alan'"]]),
          qTag(),
          errChip('AttributeError', [9.0, 3.6]),
        ],
        links: [classLink('p', 'cls'), classLink('q', 'cls', { kind: 'flow', color: 'rose', label: 'age?' })],
        focus: ['q-d', 'cls', 'err'],
        timeline: {
          tracks: [
            { target: 'q-d', do: 'blink', at: 400, times: 2 },
            { target: 'cls', do: 'blink', at: 1500, times: 2 },
            { target: 'err', do: 'show', at: 2600 },
            { target: 'err', do: 'pulse', at: 3000 },
          ],
          duration: 4800,
        },
      },
    },

    /* 6 */
    {
      short: 'type()',
      kind: 'depth',
      title: 'Asking an object for its class',
      learn: 3,
      body: [
        '`type(p)` follows the `__class__` pointer and returns the class object itself. `isinstance(p, Person)` asks the same question as a yes/no test.',
        'Your class is a real type now, just like `int` or `list`.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> type(p)', "<class '__main__.Person'>", '>>> type(p) is Person', 'True', '>>> isinstance(q, Person)', 'True'] }],
      scene: {
        items: [
          codeP('person.py', BP_CODE, { highlight: 0 }),
          ...bpClass(),
          tagN('t-cls', [0.4, 4.2], 'Person', 'cls-box'),
          ...inst('p', P_AT, 'Person', [['name', "'Ada'"]]),
          pTag(),
          ...inst('q', Q_AT, 'Person', [['name', "'Alan'"]]),
          qTag(),
        ],
        links: [classLink('p', 'cls', { kind: 'flow', color: 'accent', label: 'type(p)' }), classLink('q', 'cls', { kind: 'flow', color: 'accent', label: 'isinstance' })],
        focus: ['cls-box', 't-cls'],
        timeline: {
          tracks: [
            { target: 'p', do: 'pulse', at: 300 },
            { target: 'cls-box', do: 'pulse', at: 1200 },
            { target: 'q', do: 'pulse', at: 2200 },
            { target: 'cls-box', do: 'pulse', at: 3100 },
          ],
          duration: 4800,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Classes and instances, in short',
      body: ['A class is an object that makes objects. Every instance remembers its class and keeps its own attributes.'],
      blocks: [{ type: 'checklist', items: ['`class Person:` binds `Person` to a new class object', '`Person()` returns a new instance', '`obj.attr = value` writes into that instance’s `__dict__`', '`type(obj)` and `isinstance(obj, C)` ask about the class'] }],
      scene: {
        items: [codeP('person.py', BP_CODE, { highlight: 0 }), ...bpClass(), ...inst('p', P_AT, 'Person', [['name', "'Ada'"]]), pTag(), ...inst('q', Q_AT, 'Person', [['name', "'Alan'"]]), qTag()],
        links: [classLink('p', 'cls'), classLink('q', 'cls')],
        timeline: {
          tracks: [
            { target: 'p', do: 'pulse', at: 400 },
            { target: 'q', do: 'pulse', at: 1200 },
            { target: 'cls-box', do: 'pulse', at: 2200 },
          ],
          duration: 4200,
        },
      },
    },
  ],
};

/* ═════════════════════════ 3 · constructors ═════════════════════════ */

const INIT_CODE = [
  'class Person:',
  '    def __init__(self, name, age):',
  '        self.name = name',
  '        self.age = age',
  '',
  'ada = Person("Ada", 36)',
];
const initCode = (extra = {}) => codeP('person.py', INIT_CODE, extra);
const PERSON_ROWS = [['__init__', '→ function']];
const personClass = (opts) => klass('cls', CLS_AT, 'Person', PERSON_ROWS, opts);
const INST_AT = [5.8, 1];
const ADA_ROWS = [['name', "'Ada'"], ['age', '36']];
const ARGS = [
  { id: 'a-name', type: 'chip', at: [6.6, 4.2, 0], text: '"Ada"', color: 'butter', size: 'md', upright: true },
  { id: 'a-age', type: 'chip', at: [5.0, 6.6, 0], text: '36', color: 'mint', size: 'md', upright: true },
];

const constructors = {
  id: 'constructors',
  title: 'The Constructor __init__',
  summary: 'What really happens in Person("Ada", 36): Python makes an empty object, runs __init__ with self bound to it, fills in the attributes, and hands the object back.',
  minutes: 9,
  learn: ['Why classes have an __init__ method', 'The four moves of Person("Ada", 36)', 'self is the new object', 'Forgetting self. creates only a local'],
  steps: [
    /* 1 */
    {
      short: 'Call',
      kind: 'concept',
      title: 'Person("Ada", 36) builds an object',
      learn: 0,
      body: [
        'Most classes define a special method, `__init__`, called the **constructor**. It sets up every new object the same way, so no instance is ever half-built.',
        'You never call `__init__` by name. You call the **class**, with arguments, and four things happen inside. This lesson slows them down.',
      ],
      blocks: [
        { type: 'code', title: 'person.py', code: INIT_CODE.join('\n') + '\nprint(ada.name, ada.age)' },
        { type: 'output', text: 'Ada 36' },
      ],
      scene: {
        items: [initCode({ highlight: 6 }), ...personClass()],
        focus: ['code', 'cls'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [[1, 2, 3, 4], 6], at: 300, dur: 2600 },
            { target: 'cls', do: 'pulse', at: 1000 },
          ],
          duration: 4400,
        },
      },
    },

    /* 2 */
    {
      short: 'Empty',
      kind: 'how',
      title: 'Move 1: an empty instance appears',
      learn: 1,
      body: [
        'First, Python makes a **new instance** of `Person`. It has no attributes yet: its own table, its `__dict__`, is empty.',
        'It already knows its class, though. Every instance keeps a pointer to the class it came from, `__class__`.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'This step is done by a method called `__new__`, inherited from `object`. You almost never write it yourself.' }],
      scene: {
        items: [initCode({ highlight: 6 }), ...personClass(), ...inst('ada', INST_AT, 'Person', [])],
        links: [classLink('ada', 'cls')],
        focus: ['ada', 'ada-d'],
        timeline: {
          tracks: [
            { target: 'ada', do: 'show', at: 400 },
            { target: 'ada-d', do: 'show', at: 900 },
            { target: 'ada', do: 'pulse', at: 1500 },
            { target: 'cls', do: 'pulse', at: 2400 },
          ],
          duration: 4200,
        },
      },
    },

    /* 3 */
    {
      short: 'self',
      kind: 'how',
      title: 'Move 2: __init__ runs with self',
      learn: 2,
      body: [
        'Next, Python calls `__init__` and pushes a **frame** for it. The first parameter, `self`, is bound to the new instance. `name` and `age` are bound to the arguments.',
        'So `self` is not magic. It is a parameter like any other, and its value is the object being built.',
      ],
      blocks: [{ type: 'table', head: ['Parameter', 'Bound to'], rows: [['`self`', 'the new, empty instance'], ['`name`', '`"Ada"`'], ['`age`', '`36`']] }],
      scene: {
        items: [
          initCode({ highlight: 2 }),
          ...personClass({ table: { highlight: 0 } }),
          ...inst('ada', INST_AT, 'Person', []),
          frameZ('Person.__init__ frame'),
          stackL(['<module>', 'Person.__init__']),
          ...ARGS,
          tagN('t-self', [1.4, 5.0], 'self', 'ada'),
          tagN('t-name', [1.4, 6.3], 'name', 'a-name'),
          tagN('t-age', [1.4, 7.6], 'age', 'a-age'),
        ],
        links: [classLink('ada', 'cls')],
        focus: ['frame', 't-self', 'ada'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [6, 2], at: 0, dur: 1600 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[{ label: '<module>', color: 'sand' }], [{ label: '<module>', color: 'sand' }, { label: 'Person.__init__', color: 'lilac' }]], at: 0, dur: 1600 },
            { target: 'frame', do: 'show', at: 800 },
            { target: 't-self', do: 'show', at: 1400 },
            { target: 't-self', do: 'pulse', at: 1900 },
            { target: 't-name', do: 'show', at: 2400 },
            { target: 't-age', do: 'show', at: 2800 },
          ],
          duration: 4800,
        },
      },
    },

    /* 4 */
    {
      short: 'Attributes',
      kind: 'how',
      title: 'Move 3: attributes go into the instance',
      learn: 2,
      body: [
        '`self.name = name` means: in the object `self` refers to, store the attribute `name`. A row appears in the instance’s `__dict__`.',
        '`self.age = age` adds a second row. The parameters are local to the frame; the **attributes** live in the object.',
      ],
      blocks: [{ type: 'terminal', title: 'after __init__', lines: ['>>> ada.__dict__', "{'name': 'Ada', 'age': 36}"] }],
      scene: {
        items: [
          initCode({ highlight: 4 }),
          ...personClass(),
          ...inst('ada', INST_AT, 'Person', ADA_ROWS),
          frameZ('Person.__init__ frame'),
          stackL(['<module>', 'Person.__init__']),
          ...ARGS,
          tagN('t-self', [1.4, 5.0], 'self', 'ada'),
          tagN('t-name', [1.4, 6.3], 'name', 'a-name'),
          tagN('t-age', [1.4, 7.6], 'age', 'a-age'),
        ],
        links: [classLink('ada', 'cls')],
        focus: ['ada', 'ada-d', 't-self'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4], at: 300, dur: 2800 },
            { target: 'ada-d', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 300, dur: 2800, ease: 'linear' },
            { target: 'ada-d', do: 'steps', prop: 'highlight', values: [0, 1, -1], at: 300, dur: 3900 },
            { target: 'a-name', do: 'pulse', at: 900 },
            { target: 'a-age', do: 'pulse', at: 2300 },
          ],
          duration: 5200,
        },
      },
    },

    /* 5 */
    {
      short: 'Return',
      kind: 'how',
      title: 'Move 4: the frame pops, the name pins',
      learn: 1,
      body: [
        '`__init__` reaches its end and returns `None`. Its frame is **popped**, and `self`, `name` and `age` vanish with it.',
        'The object stays: the call `Person("Ada", 36)` evaluates to **the instance**, and the assignment pins the name `ada` to it.',
      ],
      blocks: [
        { type: 'sequence', items: ['Make an empty instance', 'Call `__init__(instance, "Ada", 36)`', 'Store attributes in the instance', 'Return the instance; bind `ada`'] },
        { type: 'callout', tone: 'warn', text: '`__init__` must not return a value. `return 1` inside it raises `TypeError: __init__() should return None, not \'int\'`.' },
      ],
      scene: {
        items: [
          initCode({ highlight: 6 }),
          ...personClass(),
          ...inst('ada', INST_AT, 'Person', ADA_ROWS),
          stackL(['<module>']),
          ...ARGS,
          tagN('t-ada', [8.8, 3.4], 'ada', 'ada', { note: 'global' }),
        ],
        links: [classLink('ada', 'cls')],
        focus: ['t-ada', 'ada', 'calls'],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[{ label: '<module>', color: 'sand' }, { label: 'Person.__init__', color: 'lilac' }], [{ label: '<module>', color: 'sand' }]], at: 0, dur: 1600 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [4, 6], at: 0, dur: 1600 },
            { target: 't-ada', do: 'show', at: 1800 },
            { target: 'ada', do: 'pulse', at: 2400 },
          ],
          duration: 4600,
        },
      },
    },

    /* 6 */
    {
      short: 'Forget self',
      kind: 'problem',
      title: 'Without self., nothing is stored',
      learn: 3,
      body: [
        'A common slip: writing `name = name` instead of `self.name = name`. That only rebinds the **local** parameter inside the frame.',
        'When the frame pops, the value is gone. The instance’s `__dict__` stays empty, and reading `ada.name` raises an **AttributeError**.',
      ],
      blocks: [
        { type: 'code', title: 'oops.py', code: 'class Person:\n    def __init__(self, name, age):\n        name = name      # local only!\n        age = age\n\nada = Person("Ada", 36)\nprint(ada.name)', highlight: 3 },
        { type: 'terminal', lines: ['Traceback (most recent call last):', '  File "oops.py", line 7, in <module>', "AttributeError: 'Person' object has no attribute 'name'"] },
      ],
      scene: {
        items: [
          { ...initCode({ title: 'oops.py', lines: ['class Person:', '    def __init__(self, name, age):', '        name = name', '        age = age', '', 'ada = Person("Ada", 36)', 'print(ada.name)'], marks: { 7: 'error' } }) },
          ...personClass(),
          ...inst('ada', INST_AT, 'Person', []),
          frameZ('Person.__init__ frame'),
          ...ARGS,
          tagN('t-name', [1.4, 6.3], 'name', 'a-name'),
          tagN('t-ada', [8.8, 3.4], 'ada', 'ada', { note: 'global' }),
          errChip('AttributeError', [3.6, -3.4]),
        ],
        links: [classLink('ada', 'cls')],
        focus: ['ada-d', 'frame', 'err'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4, 7], at: 0, dur: 3000 },
            { target: 't-name', do: 'pulse', at: 400 },
            { target: 'frame', do: 'hide', at: 2000 },
            { target: 't-name', do: 'hide', at: 2000 },
            { target: 'ada-d', do: 'blink', at: 2400, times: 2 },
            { target: 'err', do: 'show', at: 3200 },
          ],
          duration: 5200,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Constructors, in short',
      body: ['Calling a class makes an empty instance, runs `__init__` on it with `self` bound to it, and returns the filled-in object.'],
      blocks: [
        { type: 'checklist', items: ['`__init__` sets up every new instance the same way', '`Person("Ada", 36)`: new object → `__init__` → attributes → returned', '`self` is the first parameter: the object being built', 'Attributes need `self.`; plain names are locals'] },
      ],
      scene: {
        items: [
          initCode({ highlight: 0 }),
          ...personClass(),
          ...inst('ada', INST_AT, 'Person', ADA_ROWS),
          stackL(['<module>']),
          tagN('t-ada', [8.8, 3.4], 'ada', 'ada', { note: 'global' }),
        ],
        links: [classLink('ada', 'cls')],
        timeline: {
          tracks: [
            { target: 'ada-d', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 400, dur: 1400, ease: 'linear' },
            { target: 't-ada', do: 'pulse', at: 2200 },
          ],
          duration: 4000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 4 · defining-methods ═════════════════════════ */

const METH_CODE = [
  'class Person:',
  '    def __init__(self, name, age):',
  '        self.name = name',
  '        self.age = age',
  '',
  '    def add_years(self, years):',
  '        self.age += years',
  '',
  'ada = Person("Ada", 36)',
  'ada.add_years(2)',
];
const methCode = (extra = {}) => codeP('person.py', METH_CODE, extra);
const METH_ROWS = [['__init__', '→ function'], ['add_years', '→ function']];
const methClass = (opts) => klass('cls', CLS_AT, 'Person', METH_ROWS, opts);
const ada = (age, opts) => inst('ada', INST_AT, 'Person', [['name', "'Ada'"], ['age', String(age)]], opts);
const adaTag = () => tagN('t-ada', [8.8, 3.4], 'ada', 'ada');
const yearsChip = { id: 'a-years', type: 'chip', at: [6.2, 5.2, 0], text: '2', color: 'mint', size: 'md', upright: true };
const AY = (n) => ({ label: n, color: 'lilac' });
const MOD = { label: '<module>', color: 'sand' };

const definingMethods = {
  id: 'defining-methods',
  title: 'Defining Methods',
  summary: 'A method is a function stored in the class. Calling it through an instance passes that instance in as self: obj.m(x) is the same call as Class.m(obj, x).',
  minutes: 10,
  learn: ['A method is a function in the class', 'self is just the first parameter', 'obj.m(x) is Class.m(obj, x)', 'Methods change their own object’s state'],
  steps: [
    /* 1 */
    {
      short: 'def in class',
      kind: 'concept',
      title: 'A method is a function in the class',
      learn: 0,
      body: [
        'A `def` inside the class body creates an ordinary **function object** and stores it in the class’s table, under the name `add_years`.',
        'There is only **one** copy, on the class. Instances do not carry their own methods; their `__dict__` holds only data.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> Person.add_years', '<function Person.add_years at 0x104e8c040>', '>>> ada.__dict__', "{'name': 'Ada', 'age': 36}"] }],
      scene: {
        items: [methCode({ highlight: [6, 7] }), ...methClass({ table: { highlight: 'add_years' } }), ...ada(36), adaTag()],
        links: [classLink('ada', 'cls')],
        focus: ['cls', 'cls-box'],
        timeline: {
          tracks: [
            { target: 'cls', do: 'tween', prop: 'reveal', from: 1, to: 2, at: 800, dur: 400 },
            { target: 'cls', do: 'pulse', at: 1400 },
            { target: 'ada-d', do: 'pulse', at: 2600 },
          ],
          duration: 4400,
        },
      },
    },

    /* 2 */
    {
      short: 'Lookup',
      kind: 'how',
      title: 'ada.add_years finds the class’s function',
      learn: 1,
      body: [
        'For `ada.add_years`, Python first looks in `ada.__dict__`. No `add_years` there, so it follows `__class__` and finds the **function** in `Person`.',
        'Reached through an instance, the function comes back **bound** to that instance. Calling it fills in `self` for you.',
      ],
      blocks: [{ type: 'sequence', items: ['Look in `ada.__dict__` → not found', 'Look in `Person` → the function `add_years`', 'Bind it to `ada` → a bound method'] }],
      scene: {
        items: [methCode({ highlight: 10 }), ...methClass({ table: { highlight: 'add_years' } }), ...ada(36), adaTag()],
        links: [classLink('ada', 'cls', { kind: 'flow', color: 'accent', label: 'add_years?' })],
        focus: ['ada-d', 'cls'],
        timeline: {
          tracks: [
            { target: 'ada-d', do: 'blink', at: 300, times: 2 },
            { target: 'cls', do: 'steps', prop: 'highlight', values: [-1, 'add_years'], at: 300, dur: 2600 },
            { target: 'cls', do: 'pulse', at: 1700 },
          ],
          duration: 4400,
        },
      },
    },

    /* 3 */
    {
      short: 'self',
      kind: 'how',
      title: 'self is the object before the dot',
      learn: 1,
      body: [
        'The call pushes a frame for `add_years`. `self` is bound to `ada`, the **object before the dot**, and `years` to `2`.',
        '`self.age += years` reads and writes the **instance’s** table: `age` goes from 36 to 38. The change lives in the object, so it **outlives the frame**.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> ada.add_years(2)', '>>> ada.age', '38'] }],
      scene: {
        items: [
          methCode({ highlight: 7 }),
          ...methClass(),
          ...ada(38),
          adaTag(),
          frameZ('Person.add_years frame'),
          stackL(['<module>', 'Person.add_years']),
          yearsChip,
          tagN('t-self', [1.4, 5.0], 'self', 'ada'),
          tagN('t-years', [1.4, 6.6], 'years', 'a-years'),
        ],
        links: [classLink('ada', 'cls')],
        focus: ['t-self', 'ada-d', 'frame'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [10, 6, 7], at: 0, dur: 2700 },
            { target: 'calls', do: 'steps', prop: 'layers', values: [[MOD], [MOD, AY('Person.add_years')]], at: 0, dur: 1600 },
            { target: 'frame', do: 'show', at: 800 },
            { target: 't-self', do: 'show', at: 1200 },
            { target: 't-years', do: 'show', at: 1500 },
            { target: 'ada-d', do: 'steps', prop: 'rows', values: [[['name', "'Ada'"], ['age', '36']], [['name', "'Ada'"], ['age', '38']]], at: 1800, dur: 1800 },
            { target: 'ada-d', do: 'steps', prop: 'highlight', values: [-1, 'age'], at: 1800, dur: 1800 },
          ],
          duration: 5200,
        },
      },
    },

    /* 4 */
    {
      short: 'Same call',
      kind: 'concept',
      title: 'obj.m(x) is Class.m(obj, x)',
      learn: 2,
      body: [
        'A method call is a shorthand. `ada.add_years(2)` does exactly what `Person.add_years(ada, 2)` does: call the class’s function, passing the instance **first**.',
        'That is the whole secret of `self`: it is the first argument, written before the dot instead of inside the brackets.',
      ],
      blocks: [
        { type: 'code', title: 'same.py', runnable: false, code: 'ada.add_years(2)            # usual way\nPerson.add_years(ada, 2)    # same call, spelled out' },
        { type: 'callout', tone: 'info', text: 'The name `self` is only a convention. Python binds the first parameter, whatever it is called. Stick to `self`.' },
      ],
      scene: {
        items: [
          codeP('same.py', ['ada.add_years(2)', 'Person.add_years(ada, 2)'], { highlight: 1, fontSize: 14 }),
          ...methClass({ table: { highlight: 'add_years' } }),
          ...ada(38),
          frameZ('Person.add_years frame'),
          yearsChip,
          tagN('t-self', [1.4, 5.0], 'self', 'ada'),
          tagN('t-years', [1.4, 6.6], 'years', 'a-years'),
        ],
        links: [
          { id: 'l-call', from: { id: 'code', line: 1, side: 'left' }, to: 'frame', kind: 'flow', arrow: true, via: [[-3.4, 4.6]] },
          classLink('ada', 'cls'),
        ],
        focus: ['code', 'frame', 't-self'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 1, 2], at: 0, dur: 5200 },
            { target: 'l-call', do: 'steps', prop: 'from', values: [1, 2, 1, 2].map((line) => ({ id: 'code', line, side: 'left' })), at: 0, dur: 5200 },
            { target: 't-self', do: 'pulse', at: 600 },
            { target: 't-self', do: 'pulse', at: 1900 },
            { target: 't-self', do: 'pulse', at: 3200 },
            { target: 't-self', do: 'pulse', at: 4500 },
          ],
          duration: 6200,
        },
      },
    },

    /* 5 */
    {
      short: 'Bound',
      kind: 'depth',
      title: 'A bound method remembers its object',
      body: [
        '`ada.add_years` without brackets is a **bound method** object. It pairs the class’s function (`__func__`) with the instance (`__self__`).',
        'You can store it and call it later: `m(1)` still knows that `self` is `ada`.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> m = ada.add_years', '>>> m', '<bound method Person.add_years of <__main__.Person object at 0x1046f0980>>', '>>> m(1)', '>>> ada.age', '39'] }],
      scene: {
        items: [
          codeP('bound.py', ['m = ada.add_years', 'm(1)'], { highlight: 1, fontSize: 14 }),
          ...methClass(),
          ...ada(39),
          { id: 'bm', type: 'box', at: [3.6, 6.4], w: 2.4, d: 1.3, h: 0.6, color: 'lilac', label: 'bound method', mono: true, labelSize: 12 },
          tagN('t-m', [1, 7.6], 'm', 'bm'),
        ],
        links: [
          classLink('ada', 'cls'),
          { id: 'l-self', from: 'bm', to: 'ada', kind: 'dashed', color: 'accent', label: '__self__' },
          { id: 'l-func', from: 'bm', to: { id: 'cls', row: 'add_years', side: 'left' }, kind: 'dashed', color: 'lilac', label: '__func__' },
        ],
        focus: ['bm', 't-m'],
        timeline: {
          tracks: [
            { target: 'bm', do: 'show', at: 400 },
            { target: 't-m', do: 'show', at: 1000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 4000 },
            { target: 'ada-d', do: 'steps', prop: 'rows', values: [[['name', "'Ada'"], ['age', '38']], [['name', "'Ada'"], ['age', '39']]], at: 2000, dur: 1600 },
            { target: 'ada-d', do: 'steps', prop: 'highlight', values: [-1, 'age'], at: 2000, dur: 1600 },
          ],
          duration: 5200,
        },
      },
    },

    /* 6 */
    {
      short: 'Own state',
      kind: 'example',
      title: 'A method changes only its own object',
      learn: 3,
      body: [
        'Two people, one class, one `add_years` function. `ada.add_years(1)` binds `self` to `ada`, so only `ada`’s table changes.',
        'This is the point of methods: the code is shared, the **state** is per object.',
      ],
      blocks: [
        { type: 'code', title: 'two.py', runnable: false, code: 'ada = Person("Ada", 36)\nalan = Person("Alan", 41)\nada.add_years(1)\nprint(ada.age, alan.age)' },
        { type: 'output', text: '37 41' },
      ],
      scene: {
        items: [
          codeP('two.py', ['ada = Person("Ada", 36)', 'alan = Person("Alan", 41)', 'ada.add_years(1)', 'print(ada.age, alan.age)'], { highlight: 3, fontSize: 14 }),
          ...methClass(),
          ...ada(37),
          adaTag(),
          ...inst('alan', [6.8, -3], 'Person', [['name', "'Alan'"], ['age', '41']]),
          tagN('t-alan', [9.6, -0.6], 'alan', 'alan'),
        ],
        links: [classLink('ada', 'cls', { kind: 'flow', color: 'accent', label: 'self' }), classLink('alan', 'cls')],
        focus: ['ada-d', 'alan-d'],
        timeline: {
          tracks: [
            { target: 'ada-d', do: 'steps', prop: 'rows', values: [[['name', "'Ada'"], ['age', '36']], [['name', "'Ada'"], ['age', '37']]], at: 600, dur: 2000 },
            { target: 'ada-d', do: 'steps', prop: 'highlight', values: [-1, 'age'], at: 600, dur: 2000 },
            { target: 'alan-d', do: 'pulse', at: 2600 },
          ],
          duration: 4600,
        },
      },
    },

    /* 7 */
    {
      short: 'No self',
      kind: 'problem',
      title: 'Forgetting self in the def',
      body: [
        'If the `def` line leaves out `self`, the method has one parameter too few. Python still passes the instance first, so the call has **one argument too many**.',
        'The error message counts the hidden argument: "takes 1 positional argument but 2 were given".',
      ],
      blocks: [
        { type: 'code', title: 'oops.py', runnable: false, code: 'class Person:\n    def add_years(years):     # self missing\n        ...\n\nada.add_years(2)' },
        { type: 'terminal', lines: ['TypeError: Person.add_years() takes 1 positional argument but 2 were given'] },
      ],
      scene: {
        items: [
          codeP('oops.py', ['class Person:', '    def add_years(years):', '        ...', '', 'ada.add_years(2)'], { highlight: 2, marks: { 5: 'error' }, fontSize: 14 }),
          ...methClass(),
          ...ada(36),
          adaTag(),
          { id: 'args', type: 'cells', at: [2.4, 5.4], labelSide: 'left', values: [{ v: 'ada', color: 'peach' }, { v: '2', color: 'mint' }], cellW: 1.5, indices: false, label: 'arguments passed', fontSize: 16 },
          { id: 'params', type: 'cells', at: [5.6, 8.6], labelSide: 'left', values: [{ v: 'years', color: 'sky' }, { v: '', empty: true }], cellW: 1.5, indices: false, label: 'parameters', fontSize: 16 },
          errChip('TypeError', [10.6, 6.4]),
        ],
        links: [
          classLink('ada', 'cls'),
          { id: 'l-a0', from: { id: 'args', cell: 0 }, to: { id: 'params', cell: 0 }, kind: 'flow', arrow: true, color: 'accent' },
          { id: 'l-a1', from: { id: 'args', cell: 1 }, to: { id: 'params', cell: 1 }, kind: 'dashed', arrow: true, color: 'rose', label: 'no slot' },
        ],
        focus: ['args', 'params', 'err'],
        timeline: {
          tracks: [
            { target: 'args', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 300, dur: 1200, ease: 'linear' },
            { target: 'params', do: 'show', at: 1700 },
            { target: 'l-a0', do: 'show', at: 1900 },
            { target: 'l-a1', do: 'show', at: 2500 },
            { target: 'args', do: 'steps', prop: 'highlight', values: [1], at: 2500, dur: 400 },
            { target: 'err', do: 'show', at: 3000 },
          ],
          duration: 5000,
        },
      },
    },

    /* 8 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Methods, in short',
      body: ['Methods are functions that live in the class. The instance before the dot becomes their first argument, `self`.'],
      blocks: [{ type: 'checklist', items: ['A `def` in a class stores a function in the class', '`self` is the first parameter: the object before the dot', '`obj.m(x)` ≡ `Class.m(obj, x)`', 'Methods read and change their own object’s attributes'] }],
      scene: {
        items: [methCode({ highlight: 0 }), ...methClass(), ...ada(38), adaTag()],
        links: [classLink('ada', 'cls')],
        timeline: {
          tracks: [
            { target: 'cls', do: 'steps', prop: 'highlight', values: [-1, 'add_years', -1], at: 300, dur: 3000 },
            { target: 'ada-d', do: 'steps', prop: 'highlight', values: [-1, -1, 'age'], at: 300, dur: 3000 },
          ],
          duration: 4600,
        },
      },
    },
  ],
};

/* ═════════════════════════ 5 · encapsulation-basics ═════════════════════════ */

const BANK_ROWS = [['__init__', '→ function'], ['withdraw', '→ function']];
const bankClass = (opts) => klass('cls', CLS_AT, 'BankAccount', BANK_ROWS, opts);
const acctRows = (bal) => [['owner', "'Ada'"], ['balance', String(bal)]];
const acct = (bal, opts) => inst('acct', INST_AT, 'BankAccount', acctRows(bal), { box: { labelSize: 11 }, ...opts });
const acctTag = () => tagN('t-acct', [8.8, 3.4], 'acct', 'acct');
const ruleChip = (extra = {}) => ({ id: 'rule', type: 'bubble', at: [5.8, 0.45, 2.2], to: { id: 'acct-d', row: 'balance' }, text: 'rule: balance ≥ 0', tone: 'accent', offset: [70, -70], size: 14, ...extra });
const WD_CODE = ['def withdraw(self, amount):', '    if amount > self.balance:', '        return False', '    self.balance -= amount', '    return True'];
const GATE_AT = [2.4, 6.4];
const gate = (extra = {}) => ({ id: 'gate', type: 'diamond', at: GATE_AT, text: 'amount > self.balance', yes: 'True', no: 'False', w: 3.6, ...extra });
const yesChip = (text = 'return False', extra = {}) => resBox('out-yes', text, [7, 6], 'gray', extra);
const noChip = resBox('out-no', 'balance -= amount', [3.2, 10], 'mint');
const gateLinks = [
  { id: 'l-yes', from: { id: 'gate', side: 'right' }, to: 'out-yes', kind: 'flow', arrow: true },
  { id: 'l-no', from: { id: 'gate', side: 'left' }, to: 'out-no', kind: 'flow', arrow: true },
];
const TRACE = [['withdraw(30)', 'False', '70', 'True'], ['withdraw(500)', 'True', '70', 'False']];

const encapsulationBasics = {
  id: 'encapsulation-basics',
  title: 'Keeping Objects Valid',
  summary: 'A class can promise a rule about its objects, such as "the balance is never negative". Methods keep that promise by checking before they change anything, and __init__ checks from the start.',
  minutes: 9,
  learn: ['What an invariant is', 'Methods guard the object’s state', 'Validating in __init__', 'Return False or raise an error?'],
  steps: [
    /* 1 */
    {
      short: 'Rule',
      kind: 'concept',
      title: 'An object can promise a rule',
      learn: 0,
      body: [
        'A bank account has one firm rule: its **balance is never negative**. A rule that must hold for the whole life of an object is called an **invariant**.',
        'If every change goes through the class’s own methods, the class can check the rule in one place.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'Bundling data with the methods that protect it is called **encapsulation**.' }],
      scene: {
        items: [codeP('bank.py', ['acct = BankAccount("Ada", 100)'], { highlight: 1 }), ...bankClass(), ...acct(100), acctTag(), ruleChip()],
        links: [classLink('acct', 'cls')],
        focus: ['acct-d', 'rule'],
        timeline: {
          tracks: [
            { target: 'acct-d', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 300, dur: 1200, ease: 'linear' },
            { target: 'rule', do: 'show', at: 1800 },
            { target: 'rule', do: 'pulse', at: 2400 },
          ],
          duration: 4400,
        },
      },
    },

    /* 2 */
    {
      short: 'Bypass',
      kind: 'problem',
      title: 'Writing the attribute directly breaks it',
      body: [
        'Nothing stops outside code from writing `acct.balance -= 500`. The attribute is just a row in the table, and the row now says **-400**.',
        'The rule is broken, and no method had a chance to object. That is why we change state through methods.',
      ],
      blocks: [
        { type: 'code', title: 'bypass.py', runnable: false, code: 'acct = BankAccount("Ada", 100)\nacct.balance -= 500       # bypasses every check\nprint(acct.balance)' },
        { type: 'output', text: '-400' },
      ],
      scene: {
        items: [
          codeP('bank.py', ['acct = BankAccount("Ada", 100)', 'acct.balance -= 500', 'print(acct.balance)'], { highlight: 2, marks: { 2: 'error' } }),
          ...bankClass(),
          ...acct(-400, { dict: { highlight: 'balance' } }),
          acctTag(),
          ruleChip({ tone: 'dark', text: 'rule broken: -400 < 0' }),
        ],
        links: [classLink('acct', 'cls')],
        focus: ['acct-d', 'rule'],
        timeline: {
          tracks: [
            { target: 'acct-d', do: 'steps', prop: 'rows', values: [acctRows(100), acctRows(-400)], at: 300, dur: 2000 },
            { target: 'rule', do: 'show', at: 2000 },
            { target: 'acct-d', do: 'blink', at: 2400, times: 2 },
          ],
          duration: 4600,
        },
      },
    },

    /* 3 */
    {
      short: 'Guard',
      kind: 'how',
      title: 'A method checks before it changes',
      learn: 1,
      body: [
        '`withdraw` tests the request **before** touching the balance. If the amount is larger than the balance, it refuses and returns `False`.',
        'Only when the test passes does it subtract. Every path through the method leaves the rule intact.',
      ],
      blocks: [{ type: 'code', title: 'bank.py', runnable: false, code: WD_CODE.join('\n'), highlight: 2 }],
      scene: {
        items: [codeP('bank.py', WD_CODE, { highlight: 2 }), ...bankClass({ table: { highlight: 'withdraw' } }), ...acct(100), gate(), yesChip(), noChip],
        links: [classLink('acct', 'cls'), ...gateLinks],
        focus: ['gate', 'out-yes', 'out-no'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, [2, 3], [2, 4]], at: 0, dur: 4000 },
            { target: 'gate', do: 'show', at: 800 },
            { target: 'out-yes', do: 'show', at: 1800 },
            { target: 'out-no', do: 'show', at: 2800 },
          ],
          duration: 5200,
        },
      },
    },

    /* 4 */
    {
      short: 'Trace',
      kind: 'example',
      title: 'Tracing two withdrawals',
      learn: 1,
      body: [
        '`withdraw(30)`: 30 is not more than 100, so the balance drops to **70** and the method returns `True`.',
        '`withdraw(500)`: 500 is more than 70. The method returns `False` and the balance **stays 70**. The rule holds.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> acct.withdraw(30)', 'True', '>>> acct.withdraw(500)', 'False', '>>> acct.balance', '70'] }],
      scene: {
        items: [
          codeP('bank.py', WD_CODE, { highlight: 3 }),
          ...bankClass(),
          ...acct(70),
          gate({ state: true }),
          yesChip(),
          noChip,
          { id: 'trace', type: 'grid', at: [-2.1, -4.1], title: 'trace', head: ['call', 'test', 'balance', 'returns'], rows: TRACE, highlight: 1, fontSize: 12.5 },
        ],
        links: [classLink('acct', 'cls'), ...gateLinks],
        focus: ['gate', 'acct-d', 'trace'],
        timeline: {
          tracks: [
            { target: 'gate', do: 'steps', prop: 'state', values: [false, true], at: 300, dur: 4000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [[2, 4, 5], [2, 3]], at: 300, dur: 4000 },
            { target: 'acct-d', do: 'steps', prop: 'rows', values: [acctRows(70), acctRows(70)], at: 300, dur: 4000 },
            { target: 'acct-d', do: 'steps', prop: 'highlight', values: ['balance', -1], at: 300, dur: 4000 },
            { target: 'trace', do: 'steps', prop: 'reveal', values: [1, 2], at: 300, dur: 4000 },
            { target: 'trace', do: 'steps', prop: 'highlight', values: [0, 1], at: 300, dur: 4000 },
            { target: 'out-no', do: 'pulse', at: 1000 },
            { target: 'out-yes', do: 'pulse', at: 3000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 */
    {
      short: '__init__',
      kind: 'how',
      title: 'Validate in __init__, too',
      learn: 2,
      body: [
        'The rule must hold from the very first moment. So `__init__` checks its arguments and **raises** a `ValueError` if the starting balance is negative.',
        'The exception escapes the call before the assignment runs. The half-built object is thrown away and `bob` is **never bound**.',
      ],
      blocks: [
        { type: 'code', title: 'bank.py', runnable: false, code: 'def __init__(self, owner, balance):\n    if balance < 0:\n        raise ValueError("balance cannot be negative")\n    self.owner = owner\n    self.balance = balance' },
        { type: 'terminal', lines: ['>>> bob = BankAccount("Bob", -50)', 'ValueError: balance cannot be negative', '>>> bob', "NameError: name 'bob' is not defined"] },
      ],
      scene: {
        items: [
          codeP('bank.py', ['def __init__(self, owner, balance):', '    if balance < 0:', '        raise ValueError(...)', '    self.owner = owner', '    self.balance = balance'], { highlight: 3, marks: { 3: 'error' } }),
          ...bankClass({ table: { highlight: '__init__' } }),
          ...inst('acct', INST_AT, 'BankAccount', [], { box: { labelSize: 11, opacity: 0.4 }, dict: { opacity: 0.4 } }),
          gate({ text: 'balance < 0', w: 2.8, state: true }),
          errChip('ValueError', [6.4, 5.4]),
          { id: 't-bob', type: 'tag', at: [8.8, 3.4], name: 'bob', note: 'never bound', dashed: true, color: 'rose' },
        ],
        links: [classLink('acct', 'cls'), { id: 'l-yes', from: { id: 'gate', side: 'right' }, to: 'err', kind: 'flow', arrow: true, color: 'rose' }],
        focus: ['gate', 'err', 't-bob'],
        timeline: {
          tracks: [
            { target: 'acct', do: 'show', at: 300 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 300, dur: 2400 },
            { target: 'gate', do: 'set', prop: 'state', value: true, at: 1400 },
            { target: 'err', do: 'show', at: 2300 },
            { target: 'acct', do: 'tween', prop: 'opacity', from: 1, to: 0.4, at: 2800, dur: 600 },
            { target: 't-bob', do: 'show', at: 3400 },
          ],
          duration: 5400,
        },
      },
    },

    /* 6 */
    {
      short: 'False or raise',
      kind: 'tradeoff',
      title: 'Return False, or raise an error?',
      learn: 3,
      body: [
        'Returning `False` treats a refused withdrawal as a **normal outcome**; the caller is expected to check it. But a caller can silently ignore it.',
        'Raising an exception treats it as an **error**: the program stops unless someone handles it. Pick one convention per class and document it.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'return False', items: ['refusal is an expected result', 'easy to test with `if`', 'easy to ignore by mistake'] }, right: { title: 'raise ValueError', items: ['refusal is an error', 'cannot pass unnoticed', 'caller needs `try`/`except`'] } },
      ],
      scene: {
        items: [
          ...bankClass(),
          ...acct(70),
          gate({ state: true }),
          yesChip('return False', { at: [9.2, 3.8] }),
          errChip('raise ValueError', [6.6, 10.4]),
        ],
        links: [
          classLink('acct', 'cls'),
          { id: 'l-yes', from: { id: 'gate', side: 'right' }, to: 'out-yes', kind: 'flow', arrow: true, label: 'option A' },
          { id: 'l-err', from: { id: 'gate', side: 'right' }, to: 'err', kind: 'flow', arrow: true, color: 'rose', label: 'option B' },
        ],
        focus: ['out-yes', 'err', 'gate'],
        timeline: {
          tracks: [
            { target: 'gate', do: 'pulse', at: 300 },
            { target: 'out-yes', do: 'pulse', at: 1200 },
            { target: 'err', do: 'pulse', at: 2600 },
          ],
          duration: 4600,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Keeping objects valid, in short',
      body: ['A class states rules about its objects and enforces them in its methods, starting in `__init__`.'],
      blocks: [{ type: 'checklist', items: ['An **invariant** is a rule that always holds for an object', 'Methods check before they change state', '`__init__` rejects bad starting values with an exception', 'Refusals are either a return value or an exception: choose one'] }],
      scene: {
        items: [codeP('bank.py', WD_CODE, { highlight: 0 }), ...bankClass(), ...acct(70), acctTag(), ruleChip()],
        links: [classLink('acct', 'cls')],
        timeline: {
          tracks: [{ target: 'rule', do: 'pulse', at: 600 }, { target: 'acct-d', do: 'pulse', at: 1600 }],
          duration: 4000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 6 · printing-objects ═════════════════════════ */

const PR_CODE_AT = [-1.35, -5.15];
const prCode = (lines, extra = {}) => ({ ...codeP('person.py', lines, extra), at: PR_CODE_AT });
const OBJ_AT = [-5, 1];
const objectClass = (opts = {}) => klass('ocls', OBJ_AT, 'object', [['__str__', '→ default'], ['__repr__', '→ default']], { box: { w: 2.8 }, table: opts.table });
const baseLink = { id: 'l-base', from: 'cls-box', to: 'ocls-box', kind: 'line', color: 'gray', arrow: true, label: 'built on' };
const prPerson = (rows, opts) => klass('cls', CLS_AT, 'Person', rows, opts);
const ADDR = '<__main__.Person object at 0x1046f0980>';
const prScreen = (lines, extra = {}) => ({ id: 'term', type: 'screen', at: [10.55, -1.05], w: 6, rows: 3, lines, title: 'Output', fontSize: 12.5, ...extra });
const prAda = () => inst('ada', INST_AT, 'Person', ADA_ROWS);
const STR_DEF = ['def __str__(self):', '    return f"{self.name} ({self.age})"'];
const REPR_DEF = ['def __repr__(self):', '    return f"Person({self.name!r}, {self.age})"'];

const printingObjects = {
  id: 'printing-objects',
  title: 'Printing Objects',
  summary: 'print() turns an object into text by calling its __str__ method; the shell and containers use __repr__. Define them and your objects describe themselves.',
  minutes: 8,
  learn: ['Why print(obj) shows an address', 'print() calls __str__', '__repr__ for the shell and containers', 'Choosing between __str__ and __repr__'],
  steps: [
    /* 1 */
    {
      short: 'Default',
      kind: 'problem',
      title: 'print(ada) shows a memory address',
      learn: 0,
      body: [
        'Printing a fresh object gives something like `<__main__.Person object at 0x1046f0980>`: the class name and where the object lives.',
        'It is honest but useless to a reader. Python does not know which attributes matter, so it cannot describe the object for you.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> ada = Person("Ada", 36)', '>>> print(ada)', ADDR] }],
      scene: {
        items: [prCode(['ada = Person("Ada", 36)', 'print(ada)'], { highlight: 2 }), ...prPerson(PERSON_ROWS), ...prAda(), prScreen([])],
        links: [classLink('ada', 'cls')],
        focus: ['term', 'ada'],
        timeline: {
          tracks: [
            { target: 'term', do: 'steps', prop: 'lines', values: [[], [ADDR]], at: 0, dur: 1600 },
            { target: 'ada', do: 'pulse', at: 2400 },
          ],
          duration: 4400,
        },
      },
    },

    /* 2 */
    {
      short: 'Lookup',
      kind: 'how',
      title: 'print() asks the class for __str__',
      learn: 1,
      body: [
        '`print(ada)` calls `str(ada)`, which looks up a **special method** named `__str__` on the object’s class. `Person` has none.',
        'Every class is quietly built on the class `object`, which supplies a **default** `__str__`. It calls `__repr__`, whose default produces the address text.',
      ],
      blocks: [{ type: 'sequence', items: ['`print(ada)` → `str(ada)`', 'Look for `__str__` in `Person` → not there', 'Use `object`’s default → `<__main__.Person object at …>`'] }],
      scene: {
        items: [prCode(['ada = Person("Ada", 36)', 'print(ada)'], { highlight: 2 }), ...prPerson(PERSON_ROWS), ...objectClass({ table: { highlight: '__str__' } }), ...prAda(), prScreen([ADDR])],
        links: [classLink('ada', 'cls', { kind: 'flow', color: 'accent', label: '__str__?' }), { ...baseLink, kind: 'flow', color: 'accent' }],
        focus: ['cls', 'ocls'],
        timeline: {
          tracks: [
            { target: 'cls', do: 'blink', at: 500, times: 2 },
            { target: 'ocls-box', do: 'show', at: 1300 },
            { target: 'ocls', do: 'show', at: 1500 },
            { target: 'ocls', do: 'pulse', at: 2400 },
          ],
          duration: 4600,
        },
      },
    },

    /* 3 */
    {
      short: '__str__',
      kind: 'example',
      title: 'Define __str__ to describe the object',
      learn: 1,
      body: [
        'Add a `__str__` method that **returns** a string. Now the lookup stops at `Person`, and `print` shows exactly what you wrote.',
        'The same method serves `str(ada)` and f-strings like `f"{ada}"`. It must return the text, not print it.',
      ],
      blocks: [
        { type: 'code', title: 'person.py', runnable: false, code: 'class Person:\n    ...\n    def __str__(self):\n        return f"{self.name} ({self.age})"' },
        { type: 'output', text: 'Ada (36)' },
      ],
      scene: {
        items: [prCode([...STR_DEF, '', 'print(ada)'], { highlight: [1, 2] }), ...prPerson([...PERSON_ROWS, ['__str__', '→ function']], { table: { highlight: '__str__' } }), ...objectClass(), ...prAda(), prScreen(['Ada (36)'])],
        links: [classLink('ada', 'cls', { kind: 'flow', color: 'accent', label: '__str__?' }), baseLink],
        focus: ['cls', 'term'],
        timeline: {
          tracks: [
            { target: 'cls', do: 'tween', prop: 'reveal', from: 1, to: 2, at: 500, dur: 400 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [[1, 2], 4], at: 0, dur: 3000 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['Ada (36)']], at: 1500, dur: 1800 },
          ],
          duration: 4600,
        },
      },
    },

    /* 4 */
    {
      short: 'Containers',
      kind: 'how',
      title: 'The shell and lists use __repr__',
      learn: 2,
      body: [
        'Python has a second text method, `__repr__`, meant for **developers**. The shell uses it to echo a value, and a list prints its items with it.',
        'We only defined `__str__`, so `print([ada])` still falls through to `object`’s default `__repr__`.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> print(ada)', 'Ada (36)', '>>> print([ada])', '[<__main__.Person object at 0x1046f0980>]'] }],
      scene: {
        items: [
          prCode(['print(ada)', 'print([ada])'], { highlight: 2 }),
          ...prPerson([...PERSON_ROWS, ['__str__', '→ function']]),
          ...objectClass({ table: { highlight: '__repr__' } }),
          ...prAda(),
          prScreen(['Ada (36)', `[${ADDR}]`]),
        ],
        links: [classLink('ada', 'cls', { kind: 'flow', color: 'accent', label: '__repr__?' }), { ...baseLink, kind: 'flow', color: 'accent' }],
        focus: ['ocls', 'term'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 2400 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['Ada (36)'], ['Ada (36)', `[${ADDR}]`]], at: 0, dur: 2400 },
            { target: 'ocls', do: 'pulse', at: 1600 },
          ],
          duration: 4400,
        },
      },
    },

    /* 5 */
    {
      short: '__repr__',
      kind: 'example',
      title: 'Define __repr__ to look like code',
      learn: 2,
      body: [
        'A good `__repr__` returns text that looks like the expression that would rebuild the object: `Person(\'Ada\', 36)`. The `!r` adds the quotes.',
        'With `__repr__` defined, the shell and lists show it too. And if a class has **no** `__str__`, `str()` falls back to `__repr__`.',
      ],
      blocks: [
        { type: 'code', title: 'person.py', runnable: false, code: 'def __repr__(self):\n    return f"Person({self.name!r}, {self.age})"' },
        { type: 'terminal', lines: ['>>> print([ada])', "[Person('Ada', 36)]", '>>> ada', "Person('Ada', 36)"] },
      ],
      scene: {
        items: [
          prCode([...REPR_DEF, '', 'print([ada])'], { highlight: [1, 2] }),
          ...prPerson([...PERSON_ROWS, ['__str__', '→ function'], ['__repr__', '→ function']], { table: { highlight: '__repr__' } }),
          ...objectClass(),
          ...prAda(),
          prScreen(['Ada (36)', "[Person('Ada', 36)]"]),
        ],
        links: [classLink('ada', 'cls', { kind: 'flow', color: 'accent', label: '__repr__?' }), baseLink],
        focus: ['cls', 'term'],
        timeline: {
          tracks: [
            { target: 'cls', do: 'tween', prop: 'reveal', from: 2, to: 3, at: 500, dur: 400 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [[1, 2], 4], at: 0, dur: 3000 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['Ada (36)'], ['Ada (36)', "[Person('Ada', 36)]"]], at: 1500, dur: 1800 },
          ],
          duration: 4600,
        },
      },
    },

    /* 6 */
    {
      short: 'Which one',
      kind: 'tradeoff',
      title: '__str__ for people, __repr__ for programmers',
      learn: 3,
      body: [
        '`__str__` is for **end users**: short and friendly. `__repr__` is for **developers**: precise and unambiguous, ideally valid Python.',
        'If you write only one, write `__repr__`. It covers the shell, lists and debugging, and `print` falls back to it.',
      ],
      blocks: [{ type: 'table', head: ['Who calls it', 'Method'], rows: [['`print(x)`, `str(x)`, `f"{x}"`', '`__str__` (else `__repr__`)'], ['the shell, `repr(x)`, items inside lists', '`__repr__`']] }],
      scene: {
        items: [
          ...prPerson([...PERSON_ROWS, ['__str__', '→ function'], ['__repr__', '→ function']]),
          ...prAda(),
          { id: 'c-print', type: 'chip', at: [4.2, -4.6, 0], text: 'print(ada)', color: 'sky', size: 'md', upright: true },
          { id: 'c-shell', type: 'chip', at: [5.6, -2.8, 0], text: '>>> [ada]', color: 'sky', size: 'md', upright: true },
          prScreen(['Ada (36)', "[Person('Ada', 36)]"]),
        ],
        links: [
          classLink('ada', 'cls'),
          { id: 'l-str', from: 'c-print', to: { id: 'cls', row: '__str__' }, kind: 'flow', arrow: true, color: 'accent' },
          { id: 'l-repr', from: 'c-shell', to: { id: 'cls', row: '__repr__' }, kind: 'flow', arrow: true, color: 'lilac' },
        ],
        focus: ['c-print', 'c-shell', 'cls'],
        timeline: {
          tracks: [
            { target: 'cls', do: 'steps', prop: 'highlight', values: ['__str__', '__repr__', -1], at: 300, dur: 4200 },
            { target: 'term', do: 'steps', prop: 'highlight', values: [[1], [2], []], at: 300, dur: 4200 },
          ],
          duration: 5200,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Printing objects, in short',
      body: ['Text for an object comes from two methods on its class. Define them and every print, shell echo and list display improves.'],
      blocks: [{ type: 'checklist', items: ['Without them, objects print as `<…object at 0x…>`', '`print`, `str()` and f-strings call `__str__`', 'The shell and containers call `__repr__`', 'No `__str__`? `str()` falls back to `__repr__`'] }],
      scene: {
        items: [prCode([...STR_DEF, ...REPR_DEF], { highlight: 0 }), ...prPerson([...PERSON_ROWS, ['__str__', '→ function'], ['__repr__', '→ function']]), ...objectClass(), ...prAda(), prScreen(['Ada (36)', "[Person('Ada', 36)]"])],
        links: [classLink('ada', 'cls'), baseLink],
        timeline: {
          tracks: [{ target: 'term', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 400, dur: 1600, ease: 'linear' }],
          duration: 4000,
        },
      },
    },
  ],
};

export default {
  id: 'objects-classes',
  number: 8,
  title: 'Objects & Classes',
  icon: 'box',
  summary: 'Defining classes, creating objects, attributes and methods.',
  source: 'MOOC.fi part 8',
  lessons: [objectsAndMethods, classesBlueprints, constructors, definingMethods, encapsulationBasics, printingObjects],
};
