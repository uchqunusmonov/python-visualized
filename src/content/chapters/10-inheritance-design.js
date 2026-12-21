// Chapter 10 — Inheritance & Design
// Adapted from MOOC.fi programming-26, part 10 (CC BY-NC-SA 4.0), rewritten.
//
// Shared OOP picture (same as chapters 08 and 09):
//   class object  = lilac table panel "class Name" listing what lives on the class (methods)
//   instance      = peach table panel "Name object" listing its own attributes (__dict__)
//   instance → class = dashed "class" link;  subclass → base = solid "base" link
//   a method lookup = an accent chip that walks instance → class → base … and stops at the
//   first table that has the name.

/* ───────── shared helpers ───────── */

// Place by screen direction: u → right, v → down (iso x = (u+v)/2, y = (v−u)/2).
const P = (u, v, z) => (z === undefined ? [(u + v) / 2, (v - u) / 2] : [(u + v) / 2, (v - u) / 2, z]);
// Mirrored (u → left): used where a chain of classes runs, so base classes sit to the LEFT of
// their subclasses and `object` is leftmost (as in chapter 08).
const Q = (u, v, z) => P(-u, v, z);
// A point just in front of a panel placed with P(u, v): where a lookup chip "visits" it.
const AT = (u, v, z = 0.35) => P(u, v + 1.3, z);

// CLASS: a lilac box (label = class name, sub "class") with its namespace table standing on its
// back edge. INSTANCE: a smaller peach box (sub "instance") with its own __dict__ table.
// Ids: the table is `id`, the box is `${id}-box`.
const CLS_H = 0.8;
const INST_H = 0.6;
const klass = (id, name, rows, at, extra = {}) => {
  const { box, ...table } = extra;
  return [
    { id: `${id}-box`, type: 'box', at, w: 3.4, d: 1.8, h: CLS_H, color: 'lilac', label: name, sub: 'class', mono: true, labelSize: 15, ...box },
    { id, type: 'table', at: [at[0], at[1] - 0.75, CLS_H], title: `class ${name}`, titleCase: 'none', color: 'lilac', rows, fontSize: 13, ...table },
  ];
};
const inst = (id, cls, rows, at, extra = {}) => {
  const { box, ...table } = extra;
  return [
    { id: `${id}-box`, type: 'box', at, w: 2.4, d: 1.4, h: INST_H, color: 'peach', label: cls, sub: 'instance', mono: true, labelSize: 13, ...box },
    { id, type: 'table', at: [at[0], at[1] - 0.55, INST_H], title: '__dict__', color: 'peach', rows, minRows: 2, fontSize: 13, ...table },
  ];
};
// Focus a table together with its box.
const fx = (...ids) => ids.flatMap((i) => (/^[co]-/.test(i) ? [i, `${i}-box`] : [i]));
// Where a lookup pill "lands" on an object: on the box top, in front of its table.
const visit = (at, h = CLS_H) => [at[0] + 0.2, at[1] + 0.45, h];
const baseLink = (id, from, to, extra = {}) => ({ id, from: `${from}-box`, to: `${to}-box`, kind: 'line', arrow: true, label: 'built on', color: 'gray', ...extra });
const classLink = (id, from, to, extra = {}) => ({ id, from: `${from}-box`, to: `${to}-box`, kind: 'dashed', arrow: true, label: '__class__', color: 'gray', ...extra });

// Results, errors and signals: small boxes with the text on the front face (as chapter 08's resBox).
const signal = (id, text, at, extra = {}) => ({ id, type: 'box', at, w: Math.max(1.4, text.length * 0.2 + 0.6), d: 0.9, h: 0.8, color: 'rose', label: text, mono: true, labelSize: 15, dim: false, ...extra });
// The name being looked up: an upright pill on a short stem that travels from table to table.
const chip = (id, text, at, extra = {}) => ({ id, type: 'tag', at, name: text, color: 'accent', lift: 14, dim: false, ...extra });

/* ═══════════════════════ Lesson 1 — Inheritance ═══════════════════════ */

const L1 = { per: Q(2.8, -3.4), stu: Q(-2.6, 2), tea: Q(8.2, 2), ada: Q(-9.4, 5.4) };
const ADA = [['name', "'Ada'"], ['email', "'ada@uni.fi'"], ['credits', '30']];
const PER_ROWS = [['__init__', 'sets name, email'], ['update_email', 'changes email']];
const PER_ROWS3 = [...PER_ROWS, ['describe', 'name <email>']];

const l1Per = (rows = PER_ROWS, extra) => klass('c-per', 'Person', rows, L1.per, extra);
const l1Stu = (rows, extra) => klass('c-stu', 'Student', rows, L1.stu, extra);
const l1Tea = (rows = [['__init__', 'adds room']], extra) => klass('c-tea', 'Teacher', rows, L1.tea, extra);
const l1Ada = (rows = ADA, extra, at = L1.ada) => inst('o-ada', 'Student', rows, at, extra);
const l1Tag = () => ({ id: 'n-ada', type: 'tag', at: Q(-12.6, 8), name: 'ada', to: 'o-ada-box', color: 'sky' });
const l1Links = (withTeacher = true) => [
  baseLink('b-stu', 'c-stu', 'c-per'),
  ...(withTeacher ? [baseLink('b-tea', 'c-tea', 'c-per')] : []),
  classLink('k-ada', 'o-ada', 'c-stu'),
];

// A lookup chip that climbs ada → Student → Person; `stops` = how many panels it visits (1–3).
const climb = (id, text, stops, t0 = 600, leg = 1100) => {
  const pts = [visit(L1.ada, INST_H), visit(L1.stu), visit(L1.per)].slice(0, stops);
  const tracks = [];
  for (let k = 1; k < pts.length; k++) tracks.push({ target: id, do: 'move', path: [pts[k - 1], pts[k]], at: t0 + (k - 1) * leg + 400, dur: leg - 400 });
  return { item: chip(id, text, pts[0]), tracks, end: t0 + (pts.length - 1) * leg };
};

const STU_SRC = [
  'class Person:',
  '    def __init__(self, name, email):',
  '        self.name = name',
  '        self.email = email',
  '',
  'class Student(Person):',
  '    def __init__(self, name, email, credits):',
  '        super().__init__(name, email)',
  '        self.credits = credits',
  '',
  'ada = Student("Ada", "ada@uni.fi", 30)',
];
// [line, frames above <module>, ada rows, ada exists]
const INIT_RUN = [
  [11, [], 0, false],
  [7, ['Student.__init__'], 0, true],
  [8, ['Student.__init__'], 0, true],
  [2, ['Student.__init__', 'Person.__init__'], 0, true],
  [3, ['Student.__init__', 'Person.__init__'], 1, true],
  [4, ['Student.__init__', 'Person.__init__'], 2, true],
  [9, ['Student.__init__'], 3, true],
  [11, [], 3, true],
];
const ITICK = 850;
const frameColor = (f) => (f.startsWith('Person') ? 'lilac' : 'peach');

const inheritance = {
  id: 'inheritance',
  title: 'Inheritance',
  summary:
    'A subclass starts from everything its base class already has and adds or replaces only what is different. See where inherited methods are found, how overriding works, and why super().__init__ matters.',
  minutes: 10,
  learn: [
    'A subclass extends a base class',
    'Inherited methods are found on the base class',
    'super() runs the base class version',
    'Overriding: the subclass version wins',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Repetition',
      kind: 'concept',
      title: 'Two classes, the same code twice',
      body: [
        'A school program needs a `Student` class and a `Teacher` class. Both store a **name** and an **email**, and both need a method that changes the email domain.',
        'Written separately, that method exists **twice**. Fix a bug in one copy and the other copy keeps it. This **repetition** is the problem inheritance solves.',
      ],
      blocks: [
        {
          type: 'code',
          title: 'school.py (outline)',
          code: 'class Student:\n    def __init__(self, name, email, credits): ...\n    def update_email(self, domain): ...\n\nclass Teacher:\n    def __init__(self, name, email, room): ...\n    def update_email(self, domain): ...',
          highlight: [3, 7],
        },
      ],
      scene: {
        items: [
          ...l1Stu([['__init__', 'name, email, credits'], ['update_email', 'changes email']], { highlight: 1 }),
          ...l1Tea([['__init__', 'name, email, room'], ['update_email', 'changes email']], { highlight: 1 }),
          { id: 'b-dup', type: 'bubble', at: Q(2.8, 0.4, 2.4), text: 'the same method, twice', offset: [0, -70], tone: 'accent' },
        ],
        links: [
          { id: 'l-dup', from: { id: 'c-tea', row: 1 }, to: { id: 'c-stu', row: 1, side: 'left' }, kind: 'dashed', color: 'rose', label: 'copy' },
        ],
        focus: fx('c-stu', 'c-tea'),
        timeline: {
          tracks: [
            { target: 'c-stu', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 200, dur: 900, ease: 'linear' },
            { target: 'c-tea', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 900, dur: 900, ease: 'linear' },
            { target: 'c-stu', do: 'set', prop: 'highlight', value: 1, at: 2000 },
            { target: 'c-tea', do: 'set', prop: 'highlight', value: 1, at: 2000 },
            { target: 'l-dup', do: 'show', at: 2200 },
            { target: 'b-dup', do: 'show', at: 2400 },
          ],
          duration: 5400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Base class',
      kind: 'concept',
      title: 'Shared code moves into a base class',
      learn: 0,
      body: [
        'Put what both classes share into a **base class** `Person`. Then write `class Student(Person):` — the name in parentheses makes `Student` a **subclass** of `Person`.',
        'A subclass **inherits** everything its base class has. `Student` and `Teacher` keep only what makes them different.',
      ],
      blocks: [
        {
          type: 'code',
          title: 'school.py (outline)',
          code: 'class Person:\n    def __init__(self, name, email): ...\n    def update_email(self, domain): ...\n\nclass Student(Person):\n    def __init__(self, name, email, credits): ...\n\nclass Teacher(Person):\n    def __init__(self, name, email, room): ...',
          highlight: [1, 5, 8],
        },
        { type: 'callout', tone: 'info', text: 'Other names for the same idea: base class = **parent** or **superclass**; subclass = **child** or **derived class**.' },
      ],
      scene: {
        items: [
          ...l1Per(PER_ROWS, { highlight: 1 }),
          ...l1Stu([['__init__', 'adds credits']], { minRows: 2 }),
          ...l1Tea([['__init__', 'adds room']], { minRows: 2 }),
          chip('m-up1', 'update_email', visit(L1.stu), { color: 'lilac' }),
          chip('m-up2', 'update_email', visit(L1.tea), { color: 'lilac' }),
        ],
        links: [baseLink('b-stu', 'c-stu', 'c-per'), baseLink('b-tea', 'c-tea', 'c-per')],
        focus: fx('c-per', 'c-stu', 'c-tea'),
        timeline: {
          tracks: [
            { target: 'c-per', do: 'show', at: 200 },
            { target: 'c-per', do: 'show', at: 200 },
            { target: 'c-per', do: 'tween', prop: 'reveal', from: 1, to: 2, at: 2300, dur: 200 },
            { target: 'm-up1', do: 'move', path: [visit(L1.stu), visit(L1.per)], at: 800, dur: 1500 },
            { target: 'm-up2', do: 'move', path: [visit(L1.tea), visit(L1.per)], at: 800, dur: 1500 },
            { target: 'm-up1', do: 'hide', at: 2300, dur: 300 },
            { target: 'm-up2', do: 'hide', at: 2300, dur: 300 },
            { target: 'c-per', do: 'pulse', at: 2500 },
          ],
          duration: 4800,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    (() => {
      const c = climb('look', 'ada.update_email', 3);
      return {
        short: 'Inherited',
        kind: 'how',
        title: 'An inherited method is found on the base',
        learn: 1,
        body: [
          'Calling `ada.update_email("uni.edu")` makes Python **look up** the name `update_email`: first in the object’s own `__dict__`, then in its class `Student`, then in the base class `Person`. The first table that has the name wins.',
          'The method is **not copied** into `Student`. It lives once, on `Person`, and `self` is still `ada`.',
        ],
        blocks: [
          { type: 'terminal', title: 'Python shell', lines: ['>>> ada.update_email("uni.edu")', '>>> ada.email', "'ada@uni.edu'", ">>> 'update_email' in Student.__dict__", 'False'] },
        ],
        scene: {
          items: [
            ...l1Per(PER_ROWS),
            ...l1Stu([['__init__', 'adds credits']], { minRows: 2 }),
            ...l1Ada(),
            l1Tag(),
            c.item,
          ],
          links: l1Links(false),
          focus: fx('o-ada', 'c-stu', 'c-per', 'look'),
          timeline: {
            tracks: [
              ...c.tracks,
              { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'rose', 'accent', 'rose', 'accent', 'mint'], at: 400, dur: c.end - 200 },
              { target: 'c-per', do: 'set', prop: 'highlight', value: 1, at: c.end },
              { target: 'c-per', do: 'pulse', at: c.end },
              { target: 'o-ada', do: 'set', prop: 'rows', value: [ADA[0], ['email', "'ada@uni.edu'"], ADA[2]], at: c.end + 700 },
              { target: 'o-ada', do: 'set', prop: 'highlight', value: 1, at: c.end + 700 },
            ],
            duration: c.end + 2400,
          },
        },
      };
    })(),

    /* 4 ─────────────────────────────── */
    {
      short: 'super()',
      kind: 'how',
      title: 'super().__init__ runs the base setup',
      learn: 2,
      body: [
        '`Student` needs its own `__init__` for `credits`, but `name` and `email` are `Person`’s job. The call `super().__init__(name, email)` runs the **base class** version on the **same object**.',
        'Watch the stack: `Student.__init__` pushes `Person.__init__` on top. Both frames have `self` pinned to the one new object, so both fill the same `__dict__`.',
      ],
      blocks: [
        { type: 'sequence', items: ['`Student(...)` creates an empty object', '`Student.__init__` runs with `self` = that object', '`super().__init__` runs `Person.__init__`: name, email', 'Back in `Student.__init__`: credits'] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: Q(-5.6, -1.2), title: 'school.py', lines: STU_SRC, highlight: 11, fontSize: 12.5 },
          { id: 'calls', type: 'stack', at: Q(2.2, 3.4), w: 3.6, d: 1.5, title: 'call stack', minLayers: 3, mono: true, labelSize: 13,
            layers: [{ label: '<module>' }] },
          ...l1Ada(ADA, { minRows: 3 }, Q(7.8, 0.4)),
          { id: 'n-self', type: 'tag', at: Q(6.4, 4.4), name: 'self', to: 'o-ada-box', color: 'sky', note: 'both frames' },
          { id: 'n-ada', type: 'tag', at: Q(11.6, 2.4), name: 'ada', to: 'o-ada-box', color: 'sky' },
        ],
        focus: fx('code', 'calls', 'o-ada', 'n-self'),
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: INIT_RUN.map((r) => r[0]), at: 0, dur: ITICK * INIT_RUN.length },
            { target: 'calls', do: 'steps', prop: 'layers', values: INIT_RUN.map((r) => [{ label: '<module>' }, ...r[1].map((f) => ({ label: f, color: frameColor(f) }))]), at: 0, dur: ITICK * INIT_RUN.length },
            { target: 'o-ada', do: 'steps', prop: 'rows', values: INIT_RUN.map((r) => ADA.slice(0, r[2])), at: 0, dur: ITICK * INIT_RUN.length },
            { target: 'o-ada', do: 'steps', prop: 'highlight', values: INIT_RUN.map((r, i) => (i > 0 && r[2] > INIT_RUN[i - 1][2] ? r[2] - 1 : -1)), at: 0, dur: ITICK * INIT_RUN.length },
            { target: 'o-ada', do: 'show', at: ITICK },
            { target: 'o-ada-box', do: 'show', at: ITICK },
            { target: 'n-self', do: 'steps', prop: 'opacity', values: INIT_RUN.map((r) => (r[1].length ? 1 : 0)), at: 0, dur: ITICK * INIT_RUN.length },
            { target: 'n-ada', do: 'show', at: ITICK * 7 },
          ],
          duration: ITICK * INIT_RUN.length + 1600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    (() => {
      const c = climb('look', 'ada.describe', 2);
      return {
        short: 'Override',
        kind: 'how',
        title: 'Overriding: the nearest version wins',
        learn: 3,
        body: [
          'Now both `Person` and `Student` define `describe`. The lookup for `ada.describe` stops at `Student` — the **first** table that has the name. `Person.describe` is never reached.',
          'Defining a method with the same name as one in the base class is called **overriding**. The base class is not changed: a plain `Person` still uses its own version.',
        ],
        blocks: [
          { type: 'code', title: 'override', code: 'class Student(Person):\n    def describe(self):\n        return f"Student {self.name}"', runnable: false },
          { type: 'terminal', lines: ['>>> ada.describe()', "'Student Ada'", '>>> Person("Eva", "eva@uni.fi").describe()', "'Eva <eva@uni.fi>'"] },
        ],
        scene: {
          items: [
            ...l1Per(PER_ROWS3),
            ...l1Stu([['__init__', 'adds credits'], ['describe', 'own version']]),
            ...l1Ada(),
            l1Tag(),
            c.item,
            { id: 'b-skip', type: 'bubble', at: Q(5.2, -4.4, 1.4), to: { id: 'c-per', row: 2, side: 'left' }, text: 'not reached', offset: [-90, 20], tone: 'light', size: 13 },
          ],
          links: l1Links(false),
          focus: fx('o-ada', 'c-stu', 'look'),
          timeline: {
            tracks: [
              ...c.tracks,
              { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'rose', 'accent', 'mint'], at: 400, dur: c.end - 200 },
              { target: 'c-stu', do: 'set', prop: 'highlight', value: 1, at: c.end },
              { target: 'c-stu', do: 'pulse', at: c.end },
              { target: 'b-skip', do: 'show', at: c.end + 600 },
            ],
            duration: c.end + 2600,
          },
        },
      };
    })(),

    /* 6 ─────────────────────────────── */
    (() => {
      const t0 = 600;
      return {
        short: 'Extend',
        kind: 'example',
        title: 'Extend the base version with super()',
        learn: 2,
        body: [
          'An override does not have to start from scratch. Inside `Student.describe`, the call `super().describe()` **continues** the lookup **above** `Student` and runs `Person.describe` on the same `self`.',
          'The subclass then adds its own part. The shared logic still lives in one place.',
        ],
        blocks: [
          { type: 'code', title: 'extend', code: 'class Student(Person):\n    def describe(self):\n        base = super().describe()\n        return base + f", {self.credits} cr"', highlight: 3, runnable: false },
          { type: 'output', text: 'Ada <ada@uni.fi>, 30 cr' },
        ],
        scene: {
          items: [
            ...l1Per(PER_ROWS3),
            ...l1Stu([['__init__', 'adds credits'], ['describe', 'super() + credits']]),
            ...l1Ada(),
            l1Tag(),
            chip('look', 'ada.describe', visit(L1.ada, INST_H)),
            chip('sup', 'super().describe', visit(L1.stu), { color: 'lilac', opacity: 0 }),
            chip('ret', "'Ada <ada@uni.fi>'", visit(L1.per), { color: 'butter', opacity: 0 }),
            { id: 'out', type: 'screen', at: Q(9, 1.2), w: 4.6, rows: 2, title: 'print(ada.describe())', lines: [] },
          ],
          links: l1Links(false),
          focus: fx('c-stu', 'c-per', 'look', 'sup', 'ret', 'out'),
          timeline: {
            tracks: [
              { target: 'look', do: 'move', path: [visit(L1.ada, INST_H), visit(L1.stu)], at: t0, dur: 800 },
              { target: 'look', do: 'set', prop: 'color', value: 'mint', at: t0 + 800 },
              { target: 'c-stu', do: 'set', prop: 'highlight', value: 1, at: t0 + 800 },
              { target: 'sup', do: 'show', at: t0 + 1300 },
              { target: 'sup', do: 'move', path: [visit(L1.stu), visit(L1.per)], at: t0 + 1500, dur: 900 },
              { target: 'c-per', do: 'set', prop: 'highlight', value: 2, at: t0 + 2400 },
              { target: 'sup', do: 'hide', at: t0 + 2500, dur: 200 },
              { target: 'ret', do: 'show', at: t0 + 2600 },
              { target: 'ret', do: 'move', path: [visit(L1.per), visit(L1.stu)], at: t0 + 2800, dur: 900 },
              { target: 'out', do: 'type', text: 'Ada <ada@uni.fi>, 30 cr', at: t0 + 3900, dur: 900 },
            ],
            duration: t0 + 6400,
          },
        },
      };
    })(),

    /* 7 ─────────────────────────────── */
    (() => {
      const c = climb('look', 'self.name', 3);
      return {
        short: 'Pitfall',
        kind: 'problem',
        title: 'Forget super().__init__ and data is missing',
        body: [
          'If `Student.__init__` forgets to call `super().__init__(…)`, the `Person` part of the setup **never runs**. The object gets `credits`, but no `name` and no `email`.',
          'Nothing fails at creation. The error appears later, when some method asks for `self.name` and the lookup finds it in **no** table.',
        ],
        blocks: [
          { type: 'code', code: 'class Student(Person):\n    def __init__(self, name, email, credits):\n        self.credits = credits   # forgot super().__init__\n\nada = Student("Ada", "ada@uni.fi", 30)\nada.describe()', highlight: 3 },
          { type: 'terminal', lines: ["AttributeError: 'Student' object has no attribute 'name'"] },
        ],
        scene: {
          items: [
            ...l1Per(PER_ROWS3),
            ...l1Stu([['__init__', 'only credits!']], { minRows: 2 }),
            ...l1Ada([['credits', '30']], { minRows: 3 }),
            l1Tag(),
            c.item,
            signal('err', 'AttributeError', Q(9.2, -3.2), { opacity: 0 }),
          ],
          links: [...l1Links(false), { id: 'l-err', from: 'c-per-box', to: 'err', kind: 'dashed', color: 'rose', arrow: true }],
          focus: fx('o-ada', 'look', 'err'),
          timeline: {
            tracks: [
              ...c.tracks,
              { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'rose', 'accent', 'rose', 'accent', 'rose'], at: 400, dur: c.end - 200 },
              { target: 'err', do: 'show', at: c.end + 300 },
              { target: 'err', do: 'pulse', at: c.end + 500 },
            ],
            duration: c.end + 2400,
          },
        },
      };
    })(),

    /* 8 ─────────────────────────────── */
    (() => {
      const a = climb('look', 'ada.describe', 2, 400, 1000);
      const b = climb('look2', 'ada.update_email', 3, 3200, 1000);
      return {
        short: 'Recap',
        kind: 'recap',
        title: 'Shared code above, differences below',
        body: [
          'Inheritance builds a chain of classes. Lookup starts at the object and walks **up** the chain; the first match wins. Put shared code in the base class, put differences in subclasses, and use `super()` to reuse what is above.',
        ],
        blocks: [
          { type: 'checklist', items: ['`class Sub(Base):` makes a subclass', 'Inherited methods are found on the base class, not copied', 'A method with the same name **overrides** the base one', '`super().method()` runs the next version up', 'Call `super().__init__(…)` in a subclass `__init__`'] },
        ],
        scene: {
          items: [
            ...l1Per(PER_ROWS3),
            ...l1Stu([['__init__', 'adds credits'], ['describe', 'super() + credits']]),
            ...l1Tea(),
            ...l1Ada(),
            l1Tag(),
            a.item,
            { ...b.item, opacity: 0 },
          ],
          links: l1Links(),
          timeline: {
            tracks: [
              ...a.tracks,
              { target: 'look', do: 'set', prop: 'color', value: 'mint', at: a.end },
              { target: 'c-stu', do: 'steps', prop: 'highlight', values: [-1, 1, -1], at: 0, dur: (a.end + 600) * 1.5 },
              { target: 'look', do: 'hide', at: a.end + 1000 },
              { target: 'look2', do: 'show', at: 3000 },
              ...b.tracks,
              { target: 'look2', do: 'set', prop: 'color', value: 'mint', at: b.end },
              { target: 'c-per', do: 'set', prop: 'highlight', value: 1, at: b.end },
            ],
            duration: b.end + 1800,
          },
        },
      };
    })(),
  ],
};

/* ═══════════════════════ shared: a lookup that walks from table to table ═══════════════════════ */

// Moves pill `id` through `pts` (one leg per point). On arrival it turns rose (not here) and,
// at the last point, mint when `hit` (found) or rose (not found). Returns { tracks, end }.
const walk = (id, pts, { t0 = 600, leg = 1000, hit = true, show = false } = {}) => {
  const tracks = show ? [{ target: id, do: 'show', at: t0 - 300 }] : [];
  pts.forEach((pt, k) => {
    const arrive = t0 + k * leg;
    if (k > 0) tracks.push({ target: id, do: 'move', path: [pts[k - 1], pt], at: arrive - leg + 350, dur: leg - 350 });
    const last = k === pts.length - 1;
    tracks.push({ target: id, do: 'set', prop: 'color', value: last && hit ? 'mint' : 'rose', at: arrive });
    if (!last) tracks.push({ target: id, do: 'set', prop: 'color', value: 'accent', at: arrive + 350 });
  });
  return { tracks, end: t0 + (pts.length - 1) * leg };
};

/* ═══════════════════════ Lesson 2 — Method Resolution Order ═══════════════════════ */

const L2 = { ada: Q(-10.8, 7.8), stu: Q(-4, 2.8), per: Q(2, -1.4), obj: Q(8, -5.6) };
const OBJ_ROWS = [['__init__', 'does nothing'], ['__str__', '<… object at 0x…>'], ['__eq__', 'same object?']];
const L2_STU = [['__init__', 'adds credits'], ['describe', 'own version']];
const l2Obj = (extra) => klass('c-obj', 'object', OBJ_ROWS, L2.obj, extra);
const l2Per = (extra) => klass('c-per', 'Person', PER_ROWS, L2.per, extra);
const l2Stu = (extra) => klass('c-stu', 'Student', L2_STU, L2.stu, extra);
const l2Ada = (extra) => inst('o-ada', 'Student', ADA, L2.ada, extra);
const l2Tag = () => ({ id: 'n-ada', type: 'tag', at: Q(-13.6, 10.4), name: 'ada', to: 'o-ada-box', color: 'sky' });
const l2Links = () => [baseLink('b-stu', 'c-stu', 'c-per'), baseLink('b-per', 'c-per', 'c-obj'), classLink('k-ada', 'o-ada', 'c-stu')];
// The MRO as an upright one-row panel; `highlightCol` marks the class being searched.
const mroGrid = (names, title, at, extra = {}) => ({ id: 'mro', type: 'grid', at, title, titleCase: 'none', color: 'lilac', head: names.map((_, i) => String(i)), rows: [names], fontSize: 14, highlightCol: -1, ...extra });
const mroCells = (extra = {}) => mroGrid(['Student', 'Person', 'object'], 'Student.__mro__', Q(3.8, 7.2), extra);
const L2_PTS = [visit(L2.ada, INST_H), visit(L2.stu), visit(L2.per), visit(L2.obj)];

const methodResolution = {
  id: 'method-resolution',
  title: 'Method Resolution Order',
  summary:
    'Every class carries a fixed search order, its __mro__. Attribute lookup, isinstance() and super() all follow it — even when a class has more than one base.',
  minutes: 9,
  learn: [
    'Every class has a lookup order: __mro__',
    'Lookup walks the MRO and stops at the first match',
    'isinstance() checks the whole chain',
    'Multiple inheritance, briefly',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'The order',
      kind: 'concept',
      title: 'Every class has a lookup order',
      learn: 0,
      body: [
        'Follow the **built on** links from `Student` and you get a fixed list of classes: `Student`, `Person`, `object`. Python computes this list once, when the class is created, and stores it as `Student.__mro__` — the **method resolution order**.',
        'At the top of every chain sits `object`. `class Person:` means exactly the same as `class Person(object):`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> Student.__mro__', "(<class '__main__.Student'>, <class '__main__.Person'>, <class 'object'>)", '>>> Person.__bases__', "(<class 'object'>,)"] },
      ],
      scene: {
        items: [...l2Stu(), ...l2Per(), ...l2Obj(), mroCells()],
        links: l2Links().slice(0, 2),
        focus: fx('c-stu', 'c-per', 'c-obj', 'mro'),
        timeline: {
          tracks: [
            { target: 'c-obj', do: 'show', at: 1600 },
            { target: 'c-obj-box', do: 'show', at: 1600 },
                        { target: 'mro', do: 'steps', prop: 'highlightCol', values: [0, 1, 2, -1], at: 400, dur: 3200 },
            { target: 'c-stu', do: 'pulse', at: 500 },
            { target: 'c-per', do: 'pulse', at: 1300 },
            { target: 'c-obj', do: 'pulse', at: 2100 },
          ],
          duration: 5200,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    (() => {
      const a = walk('q1', L2_PTS.slice(0, 2), { t0: 600, show: true });
      const b = walk('q2', L2_PTS.slice(0, 3), { t0: 2600, show: true });
      const c = walk('q3', L2_PTS, { t0: 5600, show: true });
      const hide = (id, at) => ({ target: id, do: 'hide', at, dur: 300 });
      return {
        short: 'Walk it',
        kind: 'how',
        title: 'Lookup walks the MRO, first match wins',
        learn: 1,
        body: [
          'For `ada.name_here`, Python checks `ada.__dict__` first, then each class in `type(ada).__mro__`, in order. It **stops at the first** table that has the name.',
          '`describe` is found on `Student`, `update_email` on `Person`. Even `str(ada)` works without any code of yours: `__str__` is found at the end, on `object`.',
        ],
        blocks: [
          { type: 'table', head: ['Lookup', 'Found on'], rows: [['`ada.describe`', '`Student`'], ['`ada.update_email`', '`Person`'], ['`ada.__str__`', '`object`']] },
        ],
        scene: {
          items: [
            ...l2Stu(), ...l2Per(), ...l2Obj(), ...l2Ada(), l2Tag(), mroCells(),
            chip('q1', 'ada.describe', L2_PTS[0], { opacity: 0 }),
            chip('q2', 'ada.update_email', L2_PTS[0], { opacity: 0 }),
            chip('q3', 'ada.__str__', L2_PTS[0], { opacity: 0 }),
          ],
          links: l2Links(),
          focus: fx('o-ada', 'c-stu', 'c-per', 'c-obj', 'mro', 'q1', 'q2', 'q3'),
          timeline: {
            tracks: [
              ...a.tracks, hide('q1', a.end + 900),
              ...b.tracks, hide('q2', b.end + 900),
              ...c.tracks,
              ...[[600, -1], [1600, 0], [2600, -1], [3600, 0], [4600, 1], [5600, -1], [6600, 0], [7600, 1], [8600, 2]].map(([at, v]) => ({ target: 'mro', do: 'set', prop: 'highlightCol', value: v, at })),
              { target: 'c-stu', do: 'set', prop: 'highlight', value: 1, at: a.end },
              { target: 'c-stu', do: 'set', prop: 'highlight', value: -1, at: a.end + 900 },
              { target: 'c-per', do: 'set', prop: 'highlight', value: 1, at: b.end },
              { target: 'c-per', do: 'set', prop: 'highlight', value: -1, at: b.end + 900 },
              { target: 'c-obj', do: 'set', prop: 'highlight', value: 1, at: c.end },
            ],
            duration: c.end + 1800,
          },
        },
      };
    })(),

    /* 3 ─────────────────────────────── */
    (() => {
      const w = walk('q1', L2_PTS, { t0: 600, hit: false });
      return {
        short: 'Not found',
        kind: 'problem',
        title: 'Past object: AttributeError',
        body: [
          'If no table in the chain has the name — not the object, not any class up to and including `object` — the search has **nowhere left to go**.',
          'Python then raises `AttributeError`. The message names the object’s class, the start of the search.',
        ],
        blocks: [
          { type: 'terminal', title: 'Python shell', lines: ['>>> ada.age', 'Traceback (most recent call last):', '  ...', "AttributeError: 'Student' object has no attribute 'age'"] },
        ],
        scene: {
          items: [
            ...l2Stu(), ...l2Per(), ...l2Obj(), ...l2Ada(), l2Tag(), mroCells(),
            chip('q1', 'ada.age', L2_PTS[0]),
            signal('err', 'AttributeError', Q(12.6, -2.4), { opacity: 0 }),
          ],
          links: [...l2Links(), { id: 'l-err', from: 'c-obj-box', to: 'err', kind: 'dashed', color: 'rose', arrow: true }],
          focus: fx('o-ada', 'mro', 'q1', 'err'),
          timeline: {
            tracks: [
              ...w.tracks,
              ...[[600, -1], [1600, 0], [2600, 1], [3600, 2], [4300, -1]].map(([at, v]) => ({ target: 'mro', do: 'set', prop: 'highlightCol', value: v, at })),
              { target: 'err', do: 'show', at: w.end + 500 },
              { target: 'err', do: 'pulse', at: w.end + 700 },
            ],
            duration: w.end + 2400,
          },
        },
      };
    })(),

    /* 4 ─────────────────────────────── */
    (() => {
      const T = 900;
      return {
        short: 'isinstance',
        kind: 'how',
        title: 'isinstance() checks the whole chain',
        learn: 2,
        body: [
          '`isinstance(ada, Person)` asks: is `Person` anywhere in `type(ada).__mro__`? It is, so the answer is `True` — a `Student` **is a** `Person`.',
          '`type(ada) is Person` asks something stricter: is the class **exactly** `Person`? That is `False`. Prefer `isinstance`, so subclasses are accepted wherever the base class is.',
        ],
        blocks: [
          { type: 'terminal', title: 'Python shell', lines: ['>>> isinstance(ada, Person)', 'True', '>>> isinstance(ada, object)', 'True', '>>> type(ada) is Person', 'False', '>>> issubclass(Student, Person)', 'True'] },
        ],
        scene: {
          items: [
            ...inst('o-ada', 'Student', ADA, Q(-7.6, 4.6)),
            { id: 'n-ada', type: 'tag', at: Q(-10.6, 7.4), name: 'ada', to: 'o-ada-box', color: 'sky' },
            mroCells({ at: Q(1.4, -1.8), title: 'type(ada).__mro__' }),
            { id: 'gate', type: 'diamond', at: Q(2, 5.2), text: 'Teacher in the MRO?', title: 'isinstance(ada, …)', yes: 'True', no: 'False', w: 3.6 },
          ],
          links: [
            { id: 'l-cls', from: 'o-ada-box', to: 'mro', kind: 'dashed', color: 'gray', label: 'type(ada)', via: [Q(-7.6, 0.4)] },
            { id: 'l-ask', from: 'mro', to: { id: 'gate', side: 'top' }, kind: 'flow', arrow: true },
          ],
          focus: fx('mro', 'gate'),
          timeline: {
            tracks: [
              { target: 'mro', do: 'steps', prop: 'highlightCol', values: [0, 1, 2, -1], at: 500, dur: T * 4 },
              { target: 'gate', do: 'set', prop: 'state', value: false, at: 500 + T * 3 },
              { target: 'gate', do: 'set', prop: 'text', value: 'Person in the MRO?', at: 900 + T * 5 },
              { target: 'gate', do: 'set', prop: 'state', value: null, at: 900 + T * 5 },
              { target: 'mro', do: 'set', prop: 'highlightCol', value: 0, at: 900 + T * 6 },
              { target: 'mro', do: 'set', prop: 'highlightCol', value: 1, at: 900 + T * 7 },
              { target: 'gate', do: 'set', prop: 'state', value: true, at: 900 + T * 8 },
              { target: 'gate', do: 'pulse', at: 900 + T * 8 },
            ],
            duration: 900 + T * 8 + 1800,
          },
        },
      };
    })(),

    /* 5 ─────────────────────────────── */
    (() => {
      const V = { veh: P(0, -5.4), car: P(-5, -0.6), pla: P(5, -0.6), fly: P(0, 4.2) };
      const pts = [visit(V.fly), visit(V.car), visit(V.pla)];
      const w = walk('q1', pts, { t0: 900, leg: 1200 });
      const FLY_MRO = ['FlyingCar', 'Car', 'Plane', 'Vehicle', 'object'];
      return {
        short: 'Two bases',
        kind: 'depth',
        title: 'Multiple inheritance: still one line',
        learn: 3,
        body: [
          'A class may list **several bases**: `class FlyingCar(Car, Plane):`. The classes now form a diamond, but Python still flattens them into **one line**.',
          'The rule: a class comes **before its bases**, and bases keep the **left-to-right** order you wrote. So `Vehicle`, shared by both, comes after `Car` **and** `Plane`. `move` is found on `Plane`.',
        ],
        blocks: [
          { type: 'code', code: 'class Vehicle:\n    def move(self): return "drives somehow"\nclass Car(Vehicle):\n    def honk(self): return "beep"\nclass Plane(Vehicle):\n    def move(self): return "flies"\nclass FlyingCar(Car, Plane):\n    pass\n\nprint(FlyingCar().move())   # flies' },
          { type: 'callout', tone: 'tip', text: '`super()` follows the same line: inside `Car`, `super()` means the **next class in the MRO of the object’s class** — for a `FlyingCar` that is `Plane`, not `Vehicle`.' },
        ],
        scene: {
          items: [
            ...klass('c-veh', 'Vehicle', [['move', 'drives somehow']], V.veh),
            ...klass('c-car', 'Car', [['honk', 'beep']], V.car),
            ...klass('c-pla', 'Plane', [['move', 'flies']], V.pla),
            ...klass('c-fly', 'FlyingCar', [['(nothing)', '']], V.fly),
            mroGrid(FLY_MRO, 'FlyingCar.__mro__', P(9.6, 5.6), { fontSize: 13 }),
            chip('q1', 'move', pts[0]),
          ],
          links: [
            baseLink('b-car', 'c-car', 'c-veh'), baseLink('b-pla', 'c-pla', 'c-veh'),
            baseLink('b-f1', 'c-fly', 'c-car', { label: '1st' }), baseLink('b-f2', 'c-fly', 'c-pla', { label: '2nd' }),
          ],
          focus: fx('c-fly', 'c-car', 'c-pla', 'mro', 'q1'),
          timeline: {
            tracks: [
              ...w.tracks,
              ...[0, 1, 2].map((v) => ({ target: 'mro', do: 'set', prop: 'highlightCol', value: v, at: 900 + v * 1200 })),
              { target: 'c-pla', do: 'set', prop: 'highlight', value: 0, at: w.end },
              { target: 'c-pla', do: 'pulse', at: w.end },
            ],
            duration: w.end + 2400,
          },
        },
      };
    })(),

    /* 6 ─────────────────────────────── */
    (() => {
      const w = walk('q1', L2_PTS.slice(0, 3), { t0: 500, leg: 900 });
      return {
        short: 'Recap',
        kind: 'recap',
        title: 'One line decides every lookup',
        body: [
          'Each class has an MRO: itself, then its bases, ending at `object`. Attribute lookup walks it and stops at the first match; `isinstance` and `super()` follow the same line. If the walk runs past `object`, you get an `AttributeError`.',
        ],
        blocks: [
          { type: 'checklist', items: ['`Class.__mro__` lists the search order', 'Lookup: the object’s `__dict__`, then the MRO, first match wins', '`object` is the last stop of every chain', '`isinstance(x, C)` is true if `C` is in the MRO of `type(x)`', 'With several bases, the MRO keeps one fixed line'] },
        ],
        scene: {
          items: [...l2Stu(), ...l2Per(), ...l2Obj(), ...l2Ada(), l2Tag(), mroCells(), chip('q1', 'ada.update_email', L2_PTS[0])],
          links: l2Links(),
          timeline: {
            tracks: [
              ...w.tracks,
              ...[[500, -1], [1400, 0], [2300, 1]].map(([at, v]) => ({ target: 'mro', do: 'set', prop: 'highlightCol', value: v, at })),
              { target: 'c-per', do: 'set', prop: 'highlight', value: 1, at: w.end },
            ],
            duration: w.end + 2200,
          },
        },
      };
    })(),
  ],
};

/* ═══════════════════════ Lesson 3 — Protected Members ═══════════════════════ */

const L3 = { nbk: Q(3.6, -3.2), pro: Q(-2.4, 2.4), nb: Q(-11.2, 5.6) };
const NB_ROWS = [['title', "'Ideas'"], ['_notes', "['buy milk', …]"], ['_Notebook__owner', "'Ada'"]];
const NBK_ROWS = [['__init__', 'title, _notes, __owner'], ['add', 'appends to _notes'], ['owner', 'returns __owner']];
const l3Nbk = (extra) => klass('c-nbk', 'Notebook', NBK_ROWS, L3.nbk, extra);
const l3Pro = (rows = [['find', 'searches _notes']], extra) => klass('c-pro', 'NotebookPro', rows, L3.pro, extra);
const l3Nb = (rows = NB_ROWS, extra, at = L3.nb) => inst('o-nb', 'NotebookPro', rows, at, extra);
const l3Tag = () => ({ id: 'n-nb', type: 'tag', at: Q(-14.6, 8.4), name: 'nb', to: 'o-nb-box', color: 'sky' });
const l3Links = () => [baseLink('b-pro', 'c-pro', 'c-nbk'), classLink('k-nb', 'o-nb', 'c-pro')];

const NB_SRC = [
  'class Notebook:',
  '    def __init__(self, owner):',
  '        self.title = "Ideas"    # public',
  '        self._notes = []        # protected',
  '        self.__owner = owner    # private',
];

const protectedMembers = {
  id: 'protected-members',
  title: 'Protected Members',
  summary:
    'Python has no locks on attributes, only naming rules. A single underscore says "internal, but subclasses may use it"; a double underscore makes Python rename the attribute so even subclasses miss it.',
  minutes: 8,
  learn: [
    'Public, _protected and __private names',
    'Subclasses may use _protected attributes',
    'Name mangling turns __x into _Class__x',
    'Choosing the right level',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Three levels',
      kind: 'concept',
      title: 'Three levels, written into the name',
      learn: 0,
      body: [
        'Python has no `private` keyword. Instead, the **name** of an attribute tells other programmers how to treat it.',
        'A plain name like `title` is **public**: anyone may use it. One leading underscore, `_notes`, means **protected**: internal to the class and its subclasses. Two, `__owner`, means **private** to this one class.',
      ],
      blocks: [
        { type: 'code', title: 'notebook.py', code: NB_SRC.join('\n') + '\n\n    def add(self, note):\n        self._notes.append(note)', runnable: false },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: P(-5.6, -2.2), title: 'notebook.py', lines: NB_SRC, highlight: 0 },
          ...l3Nb(NB_ROWS, {}, P(3.6, 2.6)),
          { id: 'b-pub', type: 'bubble', at: P(7, 0.4, 2.4), to: { id: 'o-nb', row: 0 }, text: 'public: anyone', offset: [120, -40], size: 13 },
          { id: 'b-pro', type: 'bubble', at: P(7, 1, 2), to: { id: 'o-nb', row: 1 }, text: 'protected: class + subclasses', offset: [150, 0], size: 13 },
          { id: 'b-pri', type: 'bubble', at: P(7, 1.6, 1.6), to: { id: 'o-nb', row: 2 }, text: 'private: renamed, this class only', offset: [130, 40], size: 13, tone: 'accent' },
        ],
        focus: fx('code', 'o-nb', 'b-pub', 'b-pro', 'b-pri'),
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4, 5], at: 400, dur: 3600 },
            { target: 'o-nb', do: 'steps', prop: 'highlight', values: [0, 1, 2], at: 400, dur: 3600 },
            { target: 'b-pub', do: 'show', at: 600 },
            { target: 'b-pro', do: 'show', at: 1800 },
            { target: 'b-pri', do: 'show', at: 3000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    (() => {
      const pts = [visit(L3.pro), visit(L3.nb, INST_H)];
      const w = walk('q1', pts, { t0: 900, leg: 1400 });
      return {
        short: 'Protected',
        kind: 'example',
        title: 'A subclass builds on _notes',
        learn: 1,
        body: [
          '`NotebookPro` adds a search method. It reads `self._notes` directly — that is exactly what **protected** means: the attribute is part of the contract between a class and its **subclasses**.',
          'The lookup is ordinary: `self` is `nb`, and `_notes` is found in `nb.__dict__`. The underscore changes **nothing** at run time; it is a promise between programmers.',
        ],
        blocks: [
          { type: 'code', code: 'class NotebookPro(Notebook):\n    def find(self, term):\n        found = []\n        for note in self._notes:\n            if term in note:\n                found.append(note)\n        return found', highlight: 4, runnable: false },
          { type: 'callout', tone: 'warn', text: 'Code **outside** the classes could also write `nb._notes` — Python will not stop it. By convention it should not: protected names may change without notice.' },
        ],
        scene: {
          items: [
            ...l3Nbk(), ...l3Pro(undefined, { highlight: 0 }), ...l3Nb(), l3Tag(),
            chip('q1', 'self._notes', pts[0]),
          ],
          links: l3Links(),
          focus: fx('c-pro', 'o-nb', 'q1'),
          timeline: {
            tracks: [
              ...w.tracks,
              { target: 'o-nb', do: 'set', prop: 'highlight', value: 1, at: w.end },
              { target: 'o-nb', do: 'pulse', at: w.end },
            ],
            duration: w.end + 2200,
          },
        },
      };
    })(),

    /* 3 ─────────────────────────────── */
    {
      short: 'Mangling',
      kind: 'how',
      title: '__owner is renamed to _Notebook__owner',
      learn: 2,
      body: [
        'Inside a class body, Python **rewrites** every name that starts with two underscores (and does not end with two). In class `Notebook`, `self.__owner` becomes `self._Notebook__owner` — the class name is glued on. This is **name mangling**.',
        'So the object never holds an attribute called `__owner`. Methods of `Notebook` are rewritten the same way, so they still find it.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> nb.__dict__', "{'title': 'Ideas', '_notes': [...], '_Notebook__owner': 'Ada'}", '>>> nb.__owner', "AttributeError: 'NotebookPro' object has no attribute '__owner'"] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: P(-5.6, -2.2), title: 'notebook.py', lines: NB_SRC, highlight: 5 },
          ...l3Nb(NB_ROWS, {}, P(3.6, 2.6)),
          chip('mang', '__owner', P(-1.4, 0.2, 0.2), { color: 'accent' }),
        ],
        links: [{ id: 'l-m', from: { id: 'code', line: 5 }, to: { id: 'o-nb', row: 2, side: 'left' }, kind: 'flow', arrow: true, color: 'accent' }],
        focus: fx('code', 'o-nb', 'mang'),
        timeline: {
          tracks: [
            { target: 'o-nb', do: 'set', prop: 'rows', value: NB_ROWS.slice(0, 2), at: 0 },
            { target: 'mang', do: 'show', at: 400 },
            { target: 'mang', do: 'move', path: [P(-1.4, 0.2, 0.2), P(1.2, 1.8, 0.2)], at: 600, dur: 1800 },
            { target: 'mang', do: 'set', prop: 'name', value: '_Notebook__owner', at: 1500 },
            { target: 'mang', do: 'pulse', at: 1500 },
            { target: 'o-nb', do: 'set', prop: 'rows', value: NB_ROWS, at: 2500 },
            { target: 'o-nb', do: 'set', prop: 'highlight', value: 2, at: 2500 },
            { target: 'mang', do: 'hide', at: 2500, dur: 300 },
          ],
          duration: 4600,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    (() => {
      const pts = [visit(L3.pro), visit(L3.nb, INST_H), visit(L3.pro), visit(L3.nbk)];
      const w = walk('q1', pts.slice(1), { t0: 1800, leg: 1100, hit: false });
      return {
        short: 'Subclass',
        kind: 'problem',
        title: 'A subclass cannot reach __owner',
        body: [
          'Now `NotebookPro` tries `self.__owner`. Mangling uses the class **where the code is written**, so here it becomes `self._NotebookPro__owner`.',
          'The object only has `_Notebook__owner`, so the lookup fails everywhere: `AttributeError`. Private really means *this class only* — subclasses included in the “others”.',
        ],
        blocks: [
          { type: 'code', code: 'class NotebookPro(Notebook):\n    def greet(self):\n        return "Hi " + self.__owner', highlight: 3, runnable: false },
          { type: 'terminal', lines: ['>>> nb.greet()', "AttributeError: 'NotebookPro' object has no attribute '_NotebookPro__owner'"] },
        ],
        scene: {
          items: [
            ...l3Nbk(), ...l3Pro([['find', 'searches _notes'], ['greet', 'uses self.__owner']], { highlight: 1 }), ...l3Nb(), l3Tag(),
            chip('q1', 'self.__owner', pts[0]),
            signal('err', 'AttributeError', Q(9.4, -2), { opacity: 0 }),
          ],
          links: [...l3Links(), { id: 'l-err', from: 'c-nbk-box', to: 'err', kind: 'dashed', color: 'rose', arrow: true }],
          focus: fx('c-pro', 'o-nb', 'q1', 'err'),
          timeline: {
            tracks: [
              { target: 'q1', do: 'set', prop: 'name', value: 'self._NotebookPro__owner', at: 900 },
              { target: 'q1', do: 'pulse', at: 900 },
              { target: 'q1', do: 'move', path: [pts[0], pts[1]], at: 1000, dur: 800 },
              ...w.tracks,
              { target: 'err', do: 'show', at: w.end + 400 },
              { target: 'o-nb', do: 'set', prop: 'highlight', value: 2, at: 1800 },
            ],
            duration: w.end + 2400,
          },
        },
      };
    })(),

    /* 5 ─────────────────────────────── */
    {
      short: 'Choose',
      kind: 'tradeoff',
      title: 'Which level should you use?',
      learn: 3,
      body: [
        'Use **public** names for what the class offers to everyone. Use a single underscore, **protected**, for internals: helper methods and data that subclasses may need.',
        'Reserve **double underscores** for the rare name that must not clash with a subclass’s own attribute of the same name. None of the three is a security feature — they are agreements.',
      ],
      blocks: [
        { type: 'table', head: ['Level', 'Example', 'Client code', 'Subclass'], rows: [['public', '`self.title`', 'yes', 'yes'], ['protected', '`self._notes`', 'should not', 'yes'], ['private', '`self.__owner`', 'no †', 'no †']] },
        { type: 'callout', tone: 'info', text: '† Not truly impossible: `nb._Notebook__owner` still works. Mangling prevents **accidents**, not determined access.' },
      ],
      scene: {
        items: [
          { id: 'vis', type: 'grid', at: Q(0, -2.4), title: 'who may use it?', head: ['name', 'client', 'subclass', 'same class'],
            rows: [['title', 'yes', 'yes', 'yes'], ['_notes', 'avoid', 'yes', 'yes'], ['__owner', 'no', 'no', 'yes']], fontSize: 14, highlight: -1 },
          ...l3Nb(NB_ROWS, {}, Q(-1, 6.4)),
        ],
        focus: fx('vis', 'o-nb'),
        timeline: {
          tracks: [
            { target: 'vis', do: 'steps', prop: 'highlight', values: [0, 1, 2], at: 300, dur: 3600 },
            { target: 'vis', do: 'steps', prop: 'highlightCol', values: [1, 2, 3, -1], at: 4200, dur: 3200 },
            { target: 'o-nb', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: 4800 },
          ],
          duration: 8200,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    (() => {
      const w = walk('q1', [visit(L3.pro), visit(L3.nb, INST_H)], { t0: 600, leg: 1200 });
      return {
        short: 'Recap',
        kind: 'recap',
        title: 'Underscores are agreements',
        body: [
          'Python trusts programmers. `name` is public, `_name` is protected by convention and is the normal choice for internals a subclass may use, and `__name` is mangled to `_Class__name` so that it belongs to one class only.',
        ],
        blocks: [
          { type: 'checklist', items: ['No keyword: the name itself signals the level', '`_x`: internal, subclasses may use it', '`__x` inside class `C` is stored as `_C__x`', 'A subclass’s `self.__x` looks for `_Sub__x` — and misses', 'Prefer `_x`; use `__x` only to avoid name clashes'] },
        ],
        scene: {
          items: [...l3Nbk(), ...l3Pro(), ...l3Nb(), l3Tag(), chip('q1', 'self._notes', visit(L3.pro))],
          links: l3Links(),
          timeline: {
            tracks: [...w.tracks, { target: 'o-nb', do: 'set', prop: 'highlight', value: 1, at: w.end }],
            duration: w.end + 2400,
          },
        },
      };
    })(),
  ],
};

/* ═══════════════════════ Lesson 4 — Operator Overloading ═══════════════════════ */

const L4 = { cls: P(0.6, -3.6), a: P(-6.4, 3), b: P(-0.6, 3), r: P(6, 3) };
const MONEY_ROWS = [['__init__', 'stores euros'], ['__add__', 'a + b'], ['__eq__', 'a == b'], ['__lt__', 'a < b'], ['__repr__', 'Money(5)']];
const l4Cls = (rows = MONEY_ROWS, extra, at = L4.cls) => klass('c-mon', 'Money', rows, at, extra);
const money = (id, euros, at, extra) => inst(id, 'Money', [['euros', String(euros)]], at, { minRows: 1, ...extra });
const MONEY_SRC = [
  'class Money:',
  '    def __init__(self, euros):',
  '        self.euros = euros',
  '',
  '    def __add__(self, other):',
  '        return Money(self.euros + other.euros)',
  '',
  'a = Money(5)',
  'b = Money(7)',
  'total = a + b',
];

const operatorOverloading = {
  id: 'operator-overloading',
  title: 'Operator Overloading',
  summary:
    'In Python, + == < and len() are method calls in disguise. Define the matching special method — __add__, __eq__, __lt__, __len__ — and your own objects work with the operators and built-ins.',
  minutes: 10,
  learn: [
    'a + b calls type(a).__add__(a, b)',
    '__eq__ and __lt__ define == and ordering',
    'Built-ins like len() call special methods too',
    'NotImplemented and the reflected __radd__',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    (() => {
      const pts = [visit(L4.a, INST_H), visit(L4.cls)];
      const w = walk('q1', pts, { t0: 1700, leg: 1200, show: true });
      return {
        short: 'a + b',
        kind: 'concept',
        title: 'An operator is a method call',
        learn: 0,
        body: [
          'When Python meets `a + b`, it does not know how to add two `Money` objects. So it asks the **left operand’s class**: it calls `type(a).__add__(a, b)`.',
          'Methods whose names start and end with two underscores are **special methods** (“dunder” methods). Python calls them for you when you use the matching syntax.',
        ],
        blocks: [
          { type: 'formula', text: 'a + b   →   type(a).__add__(a, b)' },
          { type: 'terminal', title: 'Python shell', lines: ['>>> a + b', 'Money(12)', '>>> Money.__add__(a, b)', 'Money(12)'] },
        ],
        scene: {
          items: [
            ...l4Cls(),
            ...money('o-a', 5, L4.a), ...money('o-b', 7, L4.b), ...money('o-r', 12, L4.r),
            { id: 'n-a', type: 'tag', at: P(-9.6, 5.8), name: 'a', to: 'o-a-box', color: 'sky' },
            { id: 'n-b', type: 'tag', at: P(2.6, 6.2), name: 'b', to: 'o-b-box', color: 'sky' },
            { id: 'n-t', type: 'tag', at: P(9.6, 5.8), name: 'total', to: 'o-r-box', color: 'sky' },
            { id: 'plus', type: 'chip', at: P(-3.5, 4.4), text: '+', color: 'accent', size: 'lg' },
            chip('q1', '__add__', pts[0], { opacity: 0 }),
          ],
          links: [
            classLink('k-a', 'o-a', 'c-mon'),
            { id: 'l-new', from: 'c-mon-box', to: 'o-r-box', kind: 'flow', arrow: true, label: 'returns new' },
          ],
          focus: fx('o-a', 'o-b', 'plus', 'c-mon', 'q1', 'o-r'),
          timeline: {
            tracks: [
              { target: 'plus', do: 'pulse', at: 500 },
              { target: 'plus', do: 'blink', at: 900, dur: 700 },
              ...w.tracks,
              { target: 'c-mon', do: 'set', prop: 'highlight', value: 1, at: w.end },
              { target: 'o-r', do: 'show', at: w.end + 700 },
              { target: 'o-r-box', do: 'show', at: w.end + 700 },
              { target: 'n-t', do: 'show', at: w.end + 1100 },
            ],
            duration: w.end + 2600,
          },
        },
      };
    })(),

    /* 2 ─────────────────────────────── */
    (() => {
      const T = 900;
      // [code line, frames, self/other visible, result visible, total visible]
      const RUN = [[10, false, false, false], [5, true, false, false], [6, true, true, false], [10, false, true, true]];
      return {
        short: 'Inside',
        kind: 'example',
        title: 'Inside __add__: self, other, a new object',
        body: [
          '`__add__` is an ordinary method. During `a + b`, `self` is pinned to `a` and `other` to `b`.',
          'It builds and **returns a new** `Money`; neither operand changes. That is what users expect from `+` on numbers, and it is the right default for your classes too.',
        ],
        blocks: [
          { type: 'code', title: 'money.py', code: MONEY_SRC.join('\n') + '\nprint(total.euros)   # 12', highlight: 6 },
        ],
        scene: {
          items: [
            { id: 'code', type: 'code', at: P(-6, -2.4), title: 'money.py', lines: MONEY_SRC, highlight: 6, fontSize: 12.5 },
            { id: 'calls', type: 'stack', at: P(6.6, -3.4), w: 3.4, d: 1.4, title: 'call stack', minLayers: 2, mono: true, labelSize: 13,
              layers: [{ label: '<module>' }] },
            ...money('o-a', 5, P(-4.4, 4.6)), ...money('o-b', 7, P(1.2, 4.6)), ...money('o-r', 12, P(7.4, 4.6)),
            { id: 'n-self', type: 'tag', at: P(-7.2, 7.4), name: 'self', to: 'o-a-box', color: 'sky' },
            { id: 'n-other', type: 'tag', at: P(-1.8, 7.6), name: 'other', to: 'o-b-box', color: 'sky' },
            { id: 'n-t', type: 'tag', at: P(10.6, 7.2), name: 'total', to: 'o-r-box', color: 'sky' },
          ],
          focus: fx('code', 'calls', 'n-self', 'n-other', 'o-r'),
          timeline: {
            tracks: [
              { target: 'code', do: 'steps', prop: 'highlight', values: RUN.map((r) => r[0]), at: 300, dur: T * RUN.length * 1.3 },
              { target: 'calls', do: 'steps', prop: 'layers', values: RUN.map((r) => [{ label: '<module>' }, ...(r[1] ? [{ label: 'Money.__add__', color: 'lilac' }] : [])]), at: 300, dur: T * RUN.length * 1.3 },
              { target: 'n-self', do: 'steps', prop: 'opacity', values: RUN.map((r) => (r[1] ? 1 : 0)), at: 300, dur: T * RUN.length * 1.3 },
              { target: 'n-other', do: 'steps', prop: 'opacity', values: RUN.map((r) => (r[1] ? 1 : 0)), at: 300, dur: T * RUN.length * 1.3 },
              { target: 'o-r', do: 'show', at: 300 + T * 2 * 1.3 },
              { target: 'o-r-box', do: 'show', at: 300 + T * 2 * 1.3 },
              { target: 'n-t', do: 'show', at: 300 + T * 3 * 1.3 },
            ],
            duration: 300 + T * RUN.length * 1.3 + 1600,
          },
        },
      };
    })(),

    /* 3 ─────────────────────────────── */
    (() => {
      const C = P(-1, -3.4);
      const O = P(5.6, -6.8);
      const M1 = P(-7.6, 3);
      const before = walk('q1', [visit(M1, INST_H), visit(C), visit(O)], { t0: 600, leg: 1000, hit: true });
      const t2 = before.end + 1800;
      const ROWS_NO_EQ = [['__init__', 'stores euros'], ['__add__', 'a + b']];
      const ROWS_EQ = [...ROWS_NO_EQ, ['__eq__', 'compare euros']];
      return {
        short: '==',
        kind: 'how',
        title: '== asks __eq__; the default is identity',
        learn: 1,
        body: [
          '`m1 == m2` calls `type(m1).__eq__(m1, m2)`. If `Money` does not define it, the lookup reaches `object.__eq__`, which only says yes for the **same object**. Two separate `Money(5)` objects are then *not* equal.',
          'Define `__eq__` on `Money`, and the lookup stops there: now equal amounts compare equal.',
        ],
        blocks: [
          { type: 'code', code: 'def __eq__(self, other):\n    return self.euros == other.euros', runnable: false },
          { type: 'compare', left: { title: 'without __eq__', items: ['`Money(5) == Money(5)` → `False`', 'found on `object`: same object?'] }, right: { title: 'with __eq__', items: ['`Money(5) == Money(5)` → `True`', 'found on `Money`: same euros?'] } },
        ],
        scene: {
          items: [
            ...klass('c-mon', 'Money', ROWS_EQ, C, { minRows: 3 }),
            ...klass('c-obj', 'object', OBJ_ROWS, O),
            ...money('o-m1', 5, M1), ...money('o-m2', 5, P(-1.8, 3.6)),
            { id: 'eq', type: 'chip', at: P(-4.6, 4.6), text: '==', color: 'accent', size: 'lg' },
            chip('q1', 'm1 == m2', visit(M1, INST_H)),
            signal('res', 'True', P(4.6, 3.4), { color: 'mint' }),
          ],
          links: [baseLink('b-mon', 'c-mon', 'c-obj'), classLink('k-m1', 'o-m1', 'c-mon')],
          focus: fx('c-mon', 'c-obj', 'q1', 'res', 'eq'),
          timeline: {
            tracks: [
              { target: 'c-mon', do: 'steps', prop: 'rows', values: [ROWS_NO_EQ], at: 0, dur: 1 },
              ...before.tracks,
              { target: 'c-obj', do: 'set', prop: 'highlight', value: 2, at: before.end },
              { target: 'res', do: 'set', prop: 'label', value: 'False', at: 0 },
              { target: 'res', do: 'set', prop: 'color', value: 'rose', at: 0 },
              { target: 'res', do: 'show', at: before.end + 200 },
              // second pass, with __eq__ defined
              { target: 'c-mon', do: 'set', prop: 'rows', value: ROWS_EQ, at: t2 - 900 },
              { target: 'c-obj', do: 'set', prop: 'highlight', value: -1, at: t2 - 900 },
              { target: 'q1', do: 'move', path: [visit(O), visit(M1, INST_H)], at: t2 - 900, dur: 500 },
              { target: 'q1', do: 'set', prop: 'color', value: 'accent', at: t2 - 900 },
              { target: 'q1', do: 'move', path: [visit(M1, INST_H), visit(C)], at: t2 + 300, dur: 700 },
              { target: 'q1', do: 'set', prop: 'color', value: 'mint', at: t2 + 1000 },
              { target: 'c-mon', do: 'set', prop: 'highlight', value: 2, at: t2 + 1000 },
              { target: 'res', do: 'set', prop: 'label', value: 'True', at: t2 + 1200 },
              { target: 'res', do: 'set', prop: 'color', value: 'mint', at: t2 + 1200 },
              { target: 'res', do: 'pulse', at: t2 + 1200 },
            ],
            duration: t2 + 2800,
          },
        },
      };
    })(),

    /* 4 ─────────────────────────────── */
    (() => {
      const T = 1300;
      const SEQ = [
        { row: ['Money(7)', 'Money(2)', 'Money(5)'], ask: 'Money(2) < Money(7)?', col: [0, 1], ans: 'True' },
        { row: ['Money(2)', 'Money(7)', 'Money(5)'], ask: 'Money(5) < Money(7)?', col: [1, 2], ans: 'True' },
        { row: ['Money(2)', 'Money(5)', 'Money(7)'], ask: 'Money(5) < Money(2)?', col: [0, 1], ans: 'False' },
        { row: ['Money(2)', 'Money(5)', 'Money(7)'], ask: 'sorted ✓', col: -1, ans: '' },
      ];
      return {
        short: 'Ordering',
        kind: 'how',
        title: '__lt__ unlocks <, sorted(), min(), max()',
        learn: 1,
        body: [
          'Define `__lt__` (“less than”) and `<` works for your objects. Better still: `sorted()`, `min()` and `max()` only ever ask *“is this one less than that one?”* — so they now work too.',
          'Python even uses it for `>`: `a > b` falls back to `b < a` when `Money` has no `__gt__`.',
        ],
        blocks: [
          { type: 'code', code: 'def __lt__(self, other):\n    return self.euros < other.euros', runnable: false },
          { type: 'terminal', title: 'Python shell', lines: ['>>> sorted([Money(7), Money(2), Money(5)])', '[Money(2), Money(5), Money(7)]', '>>> max([Money(7), Money(2)])', 'Money(7)'] },
        ],
        scene: {
          items: [
            { id: 'list', type: 'grid', at: P(0, -1.6), title: 'sorted([...])', titleCase: 'none', head: ['0', '1', '2'], rows: [SEQ[3].row], fontSize: 15, highlightCol: -1, color: 'peach' },
            { id: 'ask', type: 'diamond', at: P(0, 5), text: 'Money(5) < Money(2)?', title: 'Money.__lt__', yes: 'True', no: 'False', w: 4.2 },
          ],
          links: [{ id: 'l-ask', from: 'list', to: { id: 'ask', side: 'top' }, kind: 'flow', arrow: true }],
          focus: fx('list', 'ask'),
          timeline: {
            tracks: [
              { target: 'list', do: 'steps', prop: 'rows', values: SEQ.map((s) => [s.row]), at: 300, dur: T * SEQ.length },
              { target: 'list', do: 'steps', prop: 'highlightCol', values: SEQ.map((s) => s.col), at: 300, dur: T * SEQ.length },
              { target: 'ask', do: 'steps', prop: 'text', values: SEQ.slice(0, 3).map((s) => s.ask), at: 300, dur: T * 3 },
              ...SEQ.slice(0, 3).flatMap((s, i) => [
                { target: 'ask', do: 'set', prop: 'state', value: null, at: 300 + T * i },
                { target: 'ask', do: 'set', prop: 'state', value: s.ans === 'True', at: 300 + T * i + 650 },
              ]),
              { target: 'list', do: 'pulse', at: 300 + T * 3 + 100 },
            ],
            duration: 300 + T * 4 + 1200,
          },
        },
      };
    })(),

    /* 5 ─────────────────────────────── */
    (() => {
      const OPS = [['len(p)', '__len__'], ['p[0]', '__getitem__'], ['"Yesterday" in p', '__contains__'], ['str(p)', '__str__'], ['p == q', '__eq__']];
      const T = 900;
      return {
        short: 'Data model',
        kind: 'concept',
        title: 'Built-ins call special methods too',
        learn: 2,
        body: [
          'It is not just operators. `len(p)` calls `p.__len__()`, `p[0]` calls `__getitem__`, `x in p` calls `__contains__`, `print(p)` calls `__str__`.',
          'This mapping from syntax to special methods is Python’s **data model**. Implement the right methods and your class plugs into the language like a built-in type.',
        ],
        blocks: [
          { type: 'code', code: 'class Playlist:\n    def __init__(self, songs):\n        self.songs = songs\n    def __len__(self):\n        return len(self.songs)\n    def __getitem__(self, i):\n        return self.songs[i]\n\np = Playlist(["Help!", "Yesterday"])\nprint(len(p), p[0])   # 2 Help!' },
        ],
        scene: {
          items: [
            { id: 'ops', type: 'table', at: P(-5.4, 0.6), title: 'you write', color: 'gray', rows: OPS.map((o) => [o[0], '']), fontSize: 14 },
            ...klass('c-pl', 'Playlist', OPS.map((o) => [o[1], '']), P(4.8, 1.4), { fontSize: 14 }),
          ],
          links: OPS.map((_, i) => ({ id: `l-op${i}`, from: { id: 'ops', row: i }, to: { id: 'c-pl', row: i, side: 'left' }, kind: 'flow', arrow: true, color: 'accent' })),
          focus: fx('ops', 'c-pl'),
          timeline: {
            tracks: [
              { target: 'ops', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, -1], at: 300, dur: T * 6 },
              { target: 'c-pl', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, -1], at: 500, dur: T * 6 },
              { target: 'ops', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 0, dur: T * 5, ease: 'linear' },
            ],
            duration: T * 6 + 1000,
          },
        },
      };
    })(),

    /* 6 ─────────────────────────────── */
    (() => {
      const I = P(-5, -3.6);
      const M = P(5, -3.6);
      const A = P(5.6, 3.2);
      const START = P(-5.2, 4.4);
      const RADD_ROWS = [['__add__', 'Money + Money'], ['__radd__', '0 + Money']];
      return {
        short: 'Reflected',
        kind: 'depth',
        title: 'NotImplemented: let the other side try',
        learn: 3,
        body: [
          '`sum([a, b])` starts from `0`, so its first step is `0 + a`. Python asks `int.__add__(0, a)`, which answers `NotImplemented` — “I don’t know this type”. Python then tries the right operand’s **reflected** method: `Money.__radd__(a, 0)`.',
          'Return `NotImplemented` (do not raise) when your method cannot handle the other type. If both sides decline, Python raises `TypeError`.',
        ],
        blocks: [
          { type: 'code', code: 'def __radd__(self, other):\n    if other == 0:        # sum() starts at 0\n        return self\n    return NotImplemented', runnable: false },
          { type: 'terminal', lines: ['>>> sum([Money(5), Money(7)])', 'Money(12)', '>>> Money(5) + 1', "TypeError: unsupported operand type(s) for +: 'Money' and 'int'"] },
        ],
        scene: {
          items: [
            ...klass('c-int', 'int', [['__add__', 'int + int']], I),
            ...klass('c-mon', 'Money', RADD_ROWS, M),
            ...money('o-a', 5, A),
            chip('q1', '0 + a', START),
            signal('ni', 'NotImplemented', P(-6.8, 5.4), { color: 'gray', opacity: 0 }),
          ],
          links: [classLink('k-a', 'o-a', 'c-mon')],
          focus: fx('c-int', 'c-mon', 'q1', 'ni'),
          timeline: {
            tracks: [
              { target: 'q1', do: 'move', path: [START, visit(I)], at: 600, dur: 900 },
              { target: 'q1', do: 'set', prop: 'name', value: 'int.__add__(0, a)', at: 1500 },
              { target: 'c-int', do: 'set', prop: 'highlight', value: 0, at: 1500 },
              { target: 'ni', do: 'show', at: 1900 },
              { target: 'q1', do: 'set', prop: 'color', value: 'rose', at: 1900 },
              { target: 'q1', do: 'move', path: [visit(I), visit(M)], at: 3000, dur: 1100 },
              { target: 'q1', do: 'set', prop: 'color', value: 'accent', at: 3000 },
              { target: 'q1', do: 'set', prop: 'name', value: 'Money.__radd__(a, 0)', at: 4100 },
              { target: 'c-mon', do: 'set', prop: 'highlight', value: 1, at: 4100 },
              { target: 'q1', do: 'set', prop: 'color', value: 'mint', at: 4100 },
              { target: 'o-a', do: 'pulse', at: 4700 },
            ],
            duration: 6600,
          },
        },
      };
    })(),

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Syntax in, special methods out',
      body: [
        'Every operator and many built-ins translate into a call of a special method on the operand’s class. Implement the ones that make sense for your type, return new objects from arithmetic, and return `NotImplemented` for types you do not support.',
      ],
      blocks: [
        { type: 'table', head: ['You write', 'Python calls'], rows: [['`a + b`', '`type(a).__add__(a, b)`, then `__radd__`'], ['`a == b`', '`__eq__` (default: identity)'], ['`a < b`, `sorted()`', '`__lt__`'], ['`len(a)`', '`__len__`'], ['`str(a)`, `print(a)`', '`__str__`']] },
      ],
      scene: {
        items: [
          ...l4Cls(),
          ...money('o-a', 5, L4.a), ...money('o-b', 7, L4.b), ...money('o-r', 12, L4.r),
          { id: 'plus', type: 'chip', at: P(-3.5, 4.4), text: '+', color: 'accent', size: 'lg' },
          chip('q1', '__add__', visit(L4.a, INST_H)),
        ],
        links: [classLink('k-a', 'o-a', 'c-mon'), { id: 'l-new', from: 'c-mon-box', to: 'o-r-box', kind: 'flow', arrow: true }],
        timeline: {
          tracks: [
            { target: 'c-mon', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4, 1], at: 300, dur: 5000 },
            { target: 'q1', do: 'steps', prop: 'name', values: ['__add__', '__eq__', '__lt__', '__repr__', '__add__'], at: 300, dur: 5000 },
            { target: 'q1', do: 'move', path: [visit(L4.a, INST_H), visit(L4.cls)], at: 300, dur: 900 },
          ],
          duration: 6400,
        },
      },
    },
  ],
};

/* ═══════════════════════ Lesson 5 — The Iterator Protocol ═══════════════════════ */

const NUMS = ['3', '8', '5'];
const XC = P(0, 0); // centre of the list's cells (iso)
const XI = P(0, 4.2); // the iterator box, straight below the list on screen
const CW = 1.15; // cell width
const cellAt = (i) => [XC[0] + (i - 1) * (CW + 0.1), XC[1]];
const numsCells = (extra = {}) => ({ id: 'xs', type: 'cells', at: XC, values: NUMS.map((v) => ({ v, color: 'mint' })), cellW: CW, fontSize: 16, label: 'list', ...extra });
const iterBox = (pos = 0, extra = {}) => ({ id: 'it', type: 'box', at: XI, w: 2.6, d: 1.4, h: 0.6, color: 'peach', label: 'list_iterator', labelSize: 12, mono: true, topText: `pos ${pos}`, ...extra });
// The iterator's cursor: an arrow from the iterator to cell i (i = 3: past the end).
const curTo = (i) => (i < 3 ? [cellAt(i)[0], cellAt(i)[1] + 0.75, 0] : [cellAt(3)[0] + 0.3, cellAt(3)[1] + 0.9, 0]);
const cursor = (i = 0, extra = {}) => ({ id: 'cur', type: 'arrow', from: [XI[0] - 0.2, XI[1] - 0.9, 0], to: curTo(i), color: 'accent', width: 0.16, head: 0.4, ...extra });
const numsTag = () => ({ id: 'n-nums', type: 'tag', at: P(-3.6, 3), name: 'nums', to: 'xs', color: 'sky' });
// Error / signal markers: an upright pill, like a lookup pill, in rose.
const stopBox = (extra = {}) => signal('stop', 'StopIteration', P(4.6, 4.8), extra);

const FOR_DESUGAR = [
  'it = iter(nums)',
  'while True:',
  '    try:',
  '        n = next(it)',
  '    except StopIteration:',
  '        break',
  '    print(n)',
];
// One entry per tick of the desugared loop: [line, cursor position, output lines]
const DES_RUN = [
  [1, 0, 0], [4, 1, 0], [7, 1, 1], [4, 2, 1], [7, 2, 2], [4, 3, 2], [7, 3, 3], [4, 3, 3], [5, 3, 3], [6, 3, 3],
];
const DTICK = 650;

const CD_SRC = [
  'class Countdown:',
  '    def __init__(self, start):',
  '        self.n = start',
  '    def __iter__(self):',
  '        return self',
  '    def __next__(self):',
  '        if self.n == 0:',
  '            raise StopIteration',
  '        self.n -= 1',
  '        return self.n + 1',
];
const CD_ROWS = [['__init__', 'stores n'], ['__iter__', 'returns self'], ['__next__', 'next number']];

const iteratorProtocol = {
  id: 'iterator-protocol',
  title: 'The Iterator Protocol',
  summary:
    'What a for loop really does: one call to iter(), then next() again and again until StopIteration. Implement __iter__ and __next__ and your own objects work in for loops.',
  minutes: 10,
  learn: [
    'for calls iter() once, then next() repeatedly',
    'StopIteration ends the loop',
    'Writing __iter__ and __next__',
    'Iterables vs one-shot iterators',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Unrolled',
      kind: 'concept',
      title: 'A for loop, unrolled',
      learn: [0, 1],
      body: [
        'Every `for` loop is shorthand. Python first calls `iter(nums)` to get an **iterator** — an object that remembers a position. Then it calls `next(it)` once per round.',
        'When the items run out, `next` raises `StopIteration`. The loop catches it and ends quietly. The two programs on the right do exactly the same thing.',
      ],
      blocks: [
        { type: 'code', title: 'what you write', code: 'nums = [3, 8, 5]\nfor n in nums:\n    print(n)' },
        { type: 'code', title: 'what Python does', code: 'nums = [3, 8, 5]\n' + FOR_DESUGAR.join('\n') },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: P(-7.6, -1.2), title: 'for n in nums:  (unrolled)', lines: FOR_DESUGAR, highlight: 6, fontSize: 13 },
          numsCells(), numsTag(), iterBox(3), cursor(3),
          { id: 'term', type: 'screen', at: P(6, -2.2), w: 2.8, rows: 4, title: 'Output', lines: ['3', '8', '5'] },
          stopBox(),
        ],
        focus: fx('code', 'it', 'cur', 'xs', 'term'),
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: DES_RUN.map((r) => r[0]), at: 300, dur: DTICK * DES_RUN.length },
            { target: 'cur', do: 'steps', prop: 'to', values: DES_RUN.map((r) => curTo(r[1] === 3 ? 3 : Math.max(0, r[1] - 1))), at: 300, dur: DTICK * DES_RUN.length },
            { target: 'it', do: 'steps', prop: 'topText', values: DES_RUN.map((r) => `pos ${r[1]}`), at: 300, dur: DTICK * DES_RUN.length },
            { target: 'xs', do: 'steps', prop: 'highlight', values: DES_RUN.map((r) => (r[0] === 4 && r[1] <= 3 && r[1] > 0 ? r[1] - 1 : -1)), at: 300, dur: DTICK * DES_RUN.length },
            { target: 'term', do: 'steps', prop: 'lines', values: DES_RUN.map((r) => NUMS.slice(0, r[2])), at: 300, dur: DTICK * DES_RUN.length },
            { target: 'stop', do: 'show', at: 300 + DTICK * 7 },
          ],
          duration: 300 + DTICK * DES_RUN.length + 1400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    (() => {
      const LIST_AT = P(6.6, -2.6);
      const pts = [[XC[0] + 0.3, XC[1] + 0.9, 0.3], visit(LIST_AT)];
      const w = walk('q1', pts, { t0: 600, leg: 1200 });
      return {
        short: 'iter()',
        kind: 'how',
        title: 'iter() asks the object for an iterator',
        learn: 0,
        body: [
          '`iter(nums)` is another special-method call: Python looks up `__iter__` on `type(nums)`, the class `list`, and calls it. It returns a **new** `list_iterator` that points at `nums` and starts at position 0.',
          'An object with `__iter__` is called **iterable**. Lists, strings, dicts, files and ranges all are; an `int` is not, which is why `for x in 5:` fails.',
        ],
        blocks: [
          { type: 'terminal', title: 'Python shell', lines: ['>>> it = iter(nums)', '>>> type(it)', "<class 'list_iterator'>", '>>> iter(5)', "TypeError: 'int' object is not iterable"] },
        ],
        scene: {
          items: [
            numsCells(), numsTag(),
            ...klass('c-list', 'list', [['__iter__', 'new list_iterator'], ['append', 'adds an item'], ['sort', 'sorts in place']], LIST_AT),
            iterBox(0, { opacity: 0 }), cursor(0, { opacity: 0 }),
            chip('q1', 'iter(nums)', pts[0]),
            { id: 'n-it', type: 'tag', at: P(-4.6, 5.6), name: 'it', to: 'it', color: 'sky', opacity: 0 },
          ],
          links: [{ id: 'k-xs', from: 'xs', to: 'c-list-box', kind: 'dashed', color: 'gray', label: '__class__', arrow: true }],
          focus: fx('c-list', 'q1', 'it', 'cur'),
          timeline: {
            tracks: [
              ...w.tracks,
              { target: 'c-list', do: 'set', prop: 'highlight', value: 0, at: w.end },
              { target: 'it', do: 'show', at: w.end + 600 },
              { target: 'cur', do: 'show', at: w.end + 900 },
              { target: 'n-it', do: 'show', at: w.end + 1200 },
              { target: 'it', do: 'pulse', at: w.end + 700 },
            ],
            duration: w.end + 2600,
          },
        },
      };
    })(),

    /* 3 ─────────────────────────────── */
    (() => {
      const T = 1100;
      const VALS = ['3', '8', '5', 'StopIteration'];
      return {
        short: 'next()',
        kind: 'how',
        title: 'next() hands out items, then StopIteration',
        learn: 1,
        body: [
          'Each `next(it)` calls `__next__` on the iterator: it returns the item at its position and moves the position on by one.',
          'Past the last item there is nothing to return, so `__next__` **raises** `StopIteration`. That exception is not an error here: it is the agreed signal for “finished”.',
        ],
        blocks: [
          { type: 'terminal', title: 'Python shell', lines: ['>>> next(it)', '3', '>>> next(it)', '8', '>>> next(it)', '5', '>>> next(it)', 'Traceback (most recent call last):', 'StopIteration'] },
        ],
        scene: {
          items: [
            numsCells(), numsTag(), iterBox(3), cursor(3),
            { id: 'gate', type: 'diamond', at: P(7.4, 0.4), text: 'next(it)', title: 'it.__next__()', yes: 'item', no: 'stop', w: 2.6 },
            { id: 'val', type: 'chip', at: P(12, 0.8), text: '5', color: 'mint', size: 'lg' },
            stopBox({ at: P(6.2, 5.2) }),
          ],
          links: [],
          focus: fx('it', 'cur', 'gate', 'val', 'stop'),
          timeline: {
            tracks: [
              ...VALS.flatMap((v, i) => [
                { target: 'gate', do: 'set', prop: 'state', value: null, at: 300 + T * i },
                { target: 'gate', do: 'set', prop: 'state', value: i < 3, at: 300 + T * i + 500 },
                { target: 'gate', do: 'pulse', at: 300 + T * i },
              ]),
              { target: 'cur', do: 'steps', prop: 'to', values: [0, 1, 2, 3].map(curTo), at: 300, dur: T * 4 },
              { target: 'it', do: 'steps', prop: 'topText', values: ['pos 1', 'pos 2', 'pos 3', 'pos 3'], at: 800, dur: T * 4 },
              { target: 'xs', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: T * 4 },
              { target: 'val', do: 'steps', prop: 'text', values: ['3', '8', '5'], at: 800, dur: T * 3 },
              { target: 'val', do: 'steps', prop: 'opacity', values: [0, 1, 1, 1], at: 300, dur: T * 2 },
              { target: 'stop', do: 'show', at: 300 + T * 3 + 500 },
            ],
            duration: 300 + T * 4 + 1400,
          },
        },
      };
    })(),

    /* 4 ─────────────────────────────── */
    (() => {
      const T = 800;
      // [code line, n, output]
      const RUN = [[7, 3, []], [9, 2, []], [10, 2, ['3']], [7, 2, ['3']], [10, 1, ['3', '2']], [7, 1, ['3', '2']], [10, 0, ['3', '2', '1']], [7, 0, ['3', '2', '1']], [8, 0, ['3', '2', '1']]];
      const CDA = P(3.4, 2.4);
      return {
        short: 'Your own',
        kind: 'example',
        title: 'Your own iterator: __iter__ and __next__',
        learn: 2,
        body: [
          'Any object that has `__next__` and an `__iter__` that returns **itself** is an iterator. `Countdown` keeps its position in an ordinary attribute, `self.n`.',
          'Each `next()` lowers `n` and returns a number. At zero it raises `StopIteration`, so `for x in Countdown(3):` prints 3, 2, 1 and stops.',
        ],
        blocks: [
          { type: 'code', title: 'countdown.py', code: CD_SRC.join('\n') + '\n\nfor x in Countdown(3):\n    print(x)' },
        ],
        scene: {
          items: [
            { id: 'code', type: 'code', at: P(-6, -2.6), title: 'countdown.py', lines: CD_SRC, highlight: 7, fontSize: 12.5 },
            ...inst('o-cd', 'Countdown', [['n', '0']], CDA, { minRows: 1, fontSize: 15 }),
            { id: 'term', type: 'screen', at: P(7.4, -2.4), w: 2.8, rows: 4, title: 'Output', lines: ['3', '2', '1'] },
          ],
          focus: fx('code', 'o-cd', 'term'),
          timeline: {
            tracks: [
              { target: 'code', do: 'steps', prop: 'highlight', values: RUN.map((r) => r[0]), at: 300, dur: T * RUN.length },
              { target: 'o-cd', do: 'steps', prop: 'rows', values: RUN.map((r) => [['n', String(r[1])]]), at: 300, dur: T * RUN.length },
              { target: 'o-cd', do: 'steps', prop: 'highlight', values: RUN.map((r) => (r[0] === 9 || r[0] === 10 ? 0 : -1)), at: 300, dur: T * RUN.length },
              { target: 'term', do: 'steps', prop: 'lines', values: RUN.map((r) => r[2]), at: 300, dur: T * RUN.length },
              { target: 'code', do: 'pulse', at: 300 + T * 8 },
            ],
            duration: 300 + T * RUN.length + 1400,
          },
        },
      };
    })(),

    /* 5 ─────────────────────────────── */
    (() => {
      const CDA = P(-4, 2.4);
      return {
        short: 'Used up',
        kind: 'problem',
        title: 'An iterator can be used only once',
        body: [
          'After the first loop, `cd.n` is `0` and stays there. Loop over the **same** iterator again and the very first `next()` raises `StopIteration`: the second loop runs **zero** times, without any error message.',
          'An iterator is a one-way cursor. To go round again you need a **new** one.',
        ],
        blocks: [
          { type: 'terminal', title: 'Python shell', lines: ['>>> cd = Countdown(3)', '>>> list(cd)', '[3, 2, 1]', '>>> list(cd)', '[]'] },
        ],
        scene: {
          items: [
            ...inst('o-cd', 'Countdown', [['n', '0']], CDA, { minRows: 1, fontSize: 15 }),
            { id: 'n-cd', type: 'tag', at: P(-7.4, 5.2), name: 'cd', to: 'o-cd-box', color: 'sky' },
            { id: 'sh', type: 'screen', at: P(4.6, -1.6), w: 4.2, rows: 5, title: 'python3', lines: ['>>> cd = Countdown(3)', '>>> list(cd)', '[3, 2, 1]', '>>> list(cd)', '[]'], highlight: [5] },
          ],
          focus: fx('o-cd', 'sh'),
          timeline: {
            tracks: [
              { target: 'o-cd', do: 'steps', prop: 'rows', values: ['3', '2', '1', '0'].map((n) => [['n', n]]), at: 300, dur: 2400 },
              { target: 'sh', do: 'steps', prop: 'lines', values: [['>>> cd = Countdown(3)', '>>> list(cd)'], ['>>> cd = Countdown(3)', '>>> list(cd)', '[3, 2, 1]'], ['>>> cd = Countdown(3)', '>>> list(cd)', '[3, 2, 1]', '>>> list(cd)'], ['>>> cd = Countdown(3)', '>>> list(cd)', '[3, 2, 1]', '>>> list(cd)', '[]']], at: 300, dur: 4400 },
              { target: 'o-cd', do: 'set', prop: 'highlight', value: 0, at: 3400 },
              { target: 'o-cd', do: 'pulse', at: 3400 },
              { target: 'sh', do: 'pulse', at: 3700 },
            ],
            duration: 6000,
          },
        },
      };
    })(),

    /* 6 ─────────────────────────────── */
    (() => {
      const songs = (extra = {}) => ({ id: 'xs', type: 'cells', at: XC, values: ['Help!', 'Yesterday', 'Let It Be'].map((v) => ({ v, color: 'butter' })), cellW: 2, fontSize: 14, label: 'self.songs', ...extra });
      const sAt = (i) => [XC[0] + (i - 1) * 2.1, XC[1] + 0.75, 0];
      return {
        short: 'Iterable',
        kind: 'tradeoff',
        title: 'Iterable or iterator?',
        learn: 3,
        body: [
          'An **iterable** can be looped over many times: its `__iter__` returns a **fresh** iterator on every call. An **iterator** is the one-shot cursor itself.',
          'So a collection class should usually not be its own iterator. Let `__iter__` return a new iterator over its data — here, simply `iter(self.songs)`. Two loops, even nested ones, then never disturb each other.',
        ],
        blocks: [
          { type: 'code', code: 'class Playlist:\n    def __init__(self, songs):\n        self.songs = songs\n    def __iter__(self):\n        return iter(self.songs)   # fresh each time' },
          { type: 'compare', left: { title: 'Iterable (Playlist, list)', items: ['has `__iter__`', 'loop it again and again'] }, right: { title: 'Iterator (Countdown)', items: ['has `__next__`; `__iter__` returns self', 'one pass, then exhausted'] } },
        ],
        scene: {
          items: [
            songs(),
            { id: 'it', type: 'box', at: P(-5, 6.2), w: 2.4, d: 1.3, h: 0.6, color: 'peach', label: 'iterator 1', labelSize: 12, mono: true },
            { id: 'it2', type: 'box', at: P(5.6, 6.6), w: 2.4, d: 1.3, h: 0.6, color: 'lilac', label: 'iterator 2', labelSize: 12, mono: true, opacity: 0 },
            { id: 'cur', type: 'arrow', from: P(-5, 4.8), to: sAt(1), color: 'accent', width: 0.16, head: 0.4 },
            { id: 'cur2', type: 'arrow', from: P(5.6, 5.2), to: sAt(0), color: 'lilac', width: 0.16, head: 0.4, opacity: 0 },
          ],
          focus: fx('xs', 'it', 'it2', 'cur', 'cur2'),
          timeline: {
            tracks: [
              { target: 'cur', do: 'steps', prop: 'to', values: [0, 1, 2, 1].map(sAt), at: 300, dur: 4800 },
              { target: 'it2', do: 'show', at: 2000 },
              { target: 'cur2', do: 'show', at: 2200 },
              { target: 'cur2', do: 'steps', prop: 'to', values: [0, 1, 0].map(sAt), at: 2200, dur: 3600 },
            ],
            duration: 7000,
          },
        },
      };
    })(),

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'iter() once, next() until StopIteration',
      body: [
        'A `for` loop is a protocol: `iter()` asks the object for an iterator, `next()` pulls items one at a time, and `StopIteration` says “done”. Give a class `__iter__` (and, for iterators, `__next__`) and it joins in.',
      ],
      blocks: [
        { type: 'checklist', items: ['`for x in obj` calls `iter(obj)` once', 'Each round calls `next(it)`', '`StopIteration` ends the loop', 'Iterator: `__next__` plus `__iter__` returning self', 'Iterable: `__iter__` returns a fresh iterator'] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: P(-8.6, -0.6), title: 'for n in nums:  (unrolled)', lines: FOR_DESUGAR, highlight: 6, fontSize: 13 },
          numsCells(), numsTag(), iterBox(3), cursor(3), stopBox(),
        ],
        timeline: {
          tracks: [
            { target: 'cur', do: 'steps', prop: 'to', values: [0, 1, 2, 3].map(curTo), at: 300, dur: 3600 },
            { target: 'it', do: 'steps', prop: 'topText', values: ['pos 0', 'pos 1', 'pos 2', 'pos 3'], at: 300, dur: 3600 },
            { target: 'xs', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: 3600 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [4, 4, 4, 6], at: 300, dur: 3600 },
            { target: 'stop', do: 'show', at: 300 + 2700 },
          ],
          duration: 5400,
        },
      },
    },
  ],
};

/* ═══════════════════════ Lesson 6 — Data Classes ═══════════════════════ */

const POINT_LONG = [
  'class Point:',
  '    def __init__(self, x, y=0):',
  '        self.x = x',
  '        self.y = y',
  '',
  '    def __repr__(self):',
  '        return f"Point(x={self.x}, y={self.y})"',
  '',
  '    def __eq__(self, other):',
  '        return (self.x, self.y) == (other.x, other.y)',
];
const POINT_SHORT = ['from dataclasses import dataclass', '', '@dataclass', 'class Point:', '    x: int', '    y: int = 0'];
const DC_ROWS = [['y', '0  (default)'], ['__init__', '(self, x, y=0)'], ['__repr__', 'Point(x=…, y=…)'], ['__eq__', 'compares x, y']];
const DC_AT = P(4.6, -1.6);
const dcClass = (rows = DC_ROWS, extra) => klass('c-pt', 'Point', rows, DC_AT, extra);

const dataclasses = {
  id: 'dataclasses',
  title: 'Data Classes',
  summary:
    'Many classes just bundle a few values. The @dataclass decorator reads the annotated fields and writes __init__, __repr__ and __eq__ for you — with defaults, safe mutable defaults and frozen, read-only instances.',
  minutes: 9,
  learn: [
    '@dataclass writes __init__, __repr__ and __eq__',
    'Fields come from annotations, in order',
    'Defaults and default_factory',
    'frozen=True makes instances read-only',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Boilerplate',
      kind: 'concept',
      title: 'Ten lines to hold two numbers',
      body: [
        'A class that only stores data still needs an `__init__` to set the fields, a `__repr__` to print nicely and an `__eq__` to compare by value. Every field name appears three or four times.',
        'This **boilerplate** is so common that the standard library can write it for you: the **`@dataclass`** decorator.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Hand-written', items: ['10 lines', 'every field repeated 3–4 times', 'easy to forget one in `__eq__`'] }, right: { title: '@dataclass', items: ['4 lines', 'each field written once', 'same methods, generated'] } },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: P(-5.6, -1.6), title: 'point.py', lines: POINT_SHORT, highlight: 3, fontSize: 13 },
          ...dcClass(DC_ROWS, { highlight: -1 }),
        ],
        links: [{ id: 'l-def', from: 'code', to: 'c-pt-box', kind: 'flow', arrow: true, label: 'class statement' }],
        focus: fx('code', 'c-pt'),
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'lines', values: [POINT_LONG, POINT_SHORT], at: 0, dur: 6000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [[2, 3, 4], [6, 7], [9, 10], 0], at: 300, dur: 3000 },
            { target: 'code', do: 'set', prop: 'highlight', value: [5, 6], at: 3300 },
            { target: 'c-pt', do: 'steps', prop: 'highlight', values: [1, 2, 3, -1], at: 300, dur: 3000 },
            { target: 'c-pt', do: 'pulse', at: 3400 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Generated',
      kind: 'how',
      title: '@dataclass writes the methods into the class',
      learn: [0, 1],
      body: [
        'In the class body, `x: int` and `y: int = 0` are **annotations**: name plus type. They are recorded in the class, in order. `y`’s default also becomes a class attribute.',
        'Then the decorator runs — `@dataclass` means `Point = dataclass(Point)`. It reads the **fields** and **adds** `__init__`, `__repr__` and `__eq__` to the class, built from those fields.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> from dataclasses import fields', '>>> [f.name for f in fields(Point)]', "['x', 'y']", '>>> import inspect; inspect.signature(Point)', '<Signature (x: int, y: int = 0) -> None>'] },
        { type: 'callout', tone: 'info', text: 'The type hints are **not checked** at run time: `Point("a")` works. They name the fields and help your editor.' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: P(-5.6, -1.6), title: 'point.py', lines: POINT_SHORT, highlight: [5, 6], fontSize: 13 },
          { id: 'deco', type: 'machine', at: P(0, 4.4), w: 2.6, d: 2.2, label: 'dataclass()', chipLabel: '@', labelSize: 13, busy: true },
          ...dcClass(),
          chip('m1', '__init__', P(0, 4.4, 0.7), { color: 'lilac', opacity: 0 }),
          chip('m2', '__repr__', P(0, 4.4, 0.7), { color: 'lilac', opacity: 0 }),
          chip('m3', '__eq__', P(0, 4.4, 0.7), { color: 'lilac', opacity: 0 }),
        ],
        links: [
          { id: 'l-in', from: 'code', to: 'deco', kind: 'flow', arrow: true, label: 'fields x, y' },
          { id: 'l-out', from: 'deco', to: 'c-pt-box', kind: 'pipe', arrow: true },
        ],
        focus: fx('deco', 'c-pt', 'm1', 'm2', 'm3'),
        timeline: {
          tracks: [
            { target: 'c-pt', do: 'tween', prop: 'reveal', from: 1, to: 4, at: 1400, dur: 2400, ease: 'linear' },
            ...['m1', 'm2', 'm3'].flatMap((m, i) => [
              { target: m, do: 'show', at: 600 + i * 800 },
              { target: m, do: 'move', path: [P(0, 4.4, 0.7), visit(DC_AT)], at: 600 + i * 800, dur: 800 },
              { target: m, do: 'hide', at: 1400 + i * 800, dur: 200 },
            ]),
            { target: 'c-pt', do: 'pulse', at: 3900 },
          ],
          duration: 5600,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Use it',
      kind: 'example',
      title: 'A data class in use',
      learn: 0,
      body: [
        '`Point(3, 4)` runs the generated `__init__`, which stores the fields in the new object’s `__dict__`. Printing calls the generated `__repr__`. And `==` now compares **field by field**, so two separate points with equal fields are equal.',
      ],
      blocks: [
        { type: 'code', code: 'from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int = 0\n\np = Point(3, 4)\nprint(p)\nprint(p == Point(3, 4))', highlight: [9, 10] },
        { type: 'terminal', title: 'Output', lines: ['Point(x=3, y=4)', 'True'] },
      ],
      scene: {
        items: [
          ...dcClass(),
          ...inst('o-p', 'Point', [['x', '3'], ['y', '4']], P(-2.2, 4.4)),
          { id: 'n-p', type: 'tag', at: P(-5.6, 7), name: 'p', to: 'o-p-box', color: 'sky' },
          { id: 'term', type: 'screen', at: P(-6.6, -2), w: 3.6, rows: 3, title: 'Output', lines: ['Point(x=3, y=4)', 'True'] },
        ],
        links: [classLink('k-p', 'o-p', 'c-pt')],
        focus: fx('o-p', 'c-pt', 'term'),
        timeline: {
          tracks: [
            { target: 'c-pt', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 300, dur: 3600 },
            { target: 'o-p', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 300, dur: 900, ease: 'linear' },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['Point(x=3, y=4)'], ['Point(x=3, y=4)', 'True']], at: 300, dur: 3600 },
          ],
          duration: 5400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Defaults',
      kind: 'how',
      title: 'Defaults fill in missing fields',
      learn: 1,
      body: [
        'A field with `= value` gets a default: `Point(3)` is `Point(x=3, y=0)`. The generated `__init__` takes the fields **in the order written**, exactly like `def __init__(self, x, y=0)`.',
        'That is also why a field **without** a default may not follow one **with** a default: the class statement fails with a `TypeError`, just as such a `def` would.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> Point(3)', 'Point(x=3, y=0)'] },
        { type: 'code', code: '@dataclass\nclass Bad:\n    a: int = 0\n    b: int        # TypeError: non-default argument \'b\'\n                  # follows default argument \'a\'', runnable: false },
      ],
      scene: {
        items: [
          ...dcClass(DC_ROWS, { highlight: 0 }),
          ...inst('o-p', 'Point', [['x', '3'], ['y', '0']], P(-2.2, 4.4)),
          { id: 'n-p', type: 'tag', at: P(-5.6, 7), name: 'p', to: 'o-p-box', color: 'sky' },
          chip('dflt', 'y = 0', visit(DC_AT), { color: 'mint' }),
          { id: 'call', type: 'code', at: P(-6.6, -2), title: 'call', lines: ['p = Point(3)'], lineNumbers: false, fontSize: 14 },
        ],
        links: [classLink('k-p', 'o-p', 'c-pt')],
        focus: fx('o-p', 'c-pt', 'dflt'),
        timeline: {
          tracks: [
            { target: 'o-p', do: 'steps', prop: 'rows', values: [[['x', '3']], [['x', '3'], ['y', '0']]], at: 400, dur: 3600 },
            { target: 'o-p', do: 'steps', prop: 'highlight', values: [0, 1], at: 400, dur: 3600 },
            { target: 'dflt', do: 'move', path: [visit(DC_AT), visit(P(-2.2, 4.4), INST_H)], at: 1300, dur: 1000 },
            { target: 'dflt', do: 'hide', at: 2300, dur: 200 },
          ],
          duration: 5200,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    (() => {
      const A = P(-5.4, 3.4);
      const B = P(1.8, 3.4);
      const lst = (id, at, vals) => ({ id, type: 'cells', at, values: vals.length ? vals.map((v) => ({ v, color: 'butter' })) : [{ v: '', empty: true }], indices: false, label: 'list', cellW: 1.2 });
      return {
        short: 'Factory',
        kind: 'problem',
        title: 'Mutable defaults need default_factory',
        learn: 2,
        body: [
          'A default value is created **once** and shared. For a list that would mean every order shares one basket, so `@dataclass` refuses `items: list = []` with a `ValueError`.',
          'Use `field(default_factory=list)` instead. The factory is **called once per new object**, so every instance gets its own fresh list.',
        ],
        blocks: [
          { type: 'code', code: 'from dataclasses import dataclass, field\n\n@dataclass\nclass Order:\n    customer: str\n    items: list = field(default_factory=list)\n\na = Order("Ada")\nb = Order("Bob")\na.items.append("tea")\nprint(a.items, b.items)   # [\'tea\'] []', highlight: 6 },
        ],
        scene: {
          items: [
            { id: 'fac', type: 'machine', at: P(-1.8, -3.2), w: 2.4, d: 2, label: 'list()', chipLabel: 'factory', labelSize: 13, busy: true },
            ...inst('o-a', 'Order', [['customer', "'Ada'"], ['items', '→ list']], A),
            ...inst('o-b', 'Order', [['customer', "'Bob'"], ['items', '→ list']], B),
            lst('la', P(-5.4, 8.4), ['tea']),
            lst('lb', P(1.8, 8.4), []),
          ],
          links: [
            { id: 'f-a', from: 'fac', to: 'o-a-box', kind: 'flow', arrow: true, label: 'new list' },
            { id: 'f-b', from: 'fac', to: 'o-b-box', kind: 'flow', arrow: true, label: 'new list' },
            { id: 'r-a', from: { id: 'o-a', row: 1 }, to: 'la', kind: 'line', arrow: true, color: 'accent' },
            { id: 'r-b', from: { id: 'o-b', row: 1 }, to: 'lb', kind: 'line', arrow: true, color: 'accent' },
          ],
          focus: fx('fac', 'o-a', 'o-b', 'la', 'lb'),
          timeline: {
            tracks: [
              { target: 'o-a', do: 'show', at: 300 }, { target: 'o-a-box', do: 'show', at: 300 }, { target: 'la', do: 'show', at: 700 },
              { target: 'o-b', do: 'show', at: 1500 }, { target: 'o-b-box', do: 'show', at: 1500 }, { target: 'lb', do: 'show', at: 1900 },
              { target: 'la', do: 'steps', prop: 'values', values: [[{ v: '', empty: true }], [{ v: 'tea', color: 'butter' }]], at: 700, dur: 3600 },
              { target: 'la', do: 'pulse', at: 2600 },
            ],
            duration: 5400,
          },
        },
      };
    })(),

    /* 6 ─────────────────────────────── */
    (() => {
      const C = P(-1.6, 2.6);
      return {
        short: 'Frozen',
        kind: 'how',
        title: 'frozen=True: values that cannot change',
        learn: 3,
        body: [
          'With `@dataclass(frozen=True)` the generated class **refuses assignment** after `__init__`: `c.lat = 0` raises `FrozenInstanceError`.',
          'Because a frozen object can never change, it also gets a `__hash__`, so it may be used as a **dictionary key** or put in a **set** — like a tuple with named fields.',
        ],
        blocks: [
          { type: 'code', code: '@dataclass(frozen=True)\nclass Coord:\n    lat: float\n    lon: float\n\nc = Coord(60.17, 24.94)\ncities = {c: "Helsinki"}\nc.lat = 0     # FrozenInstanceError', runnable: false },
          { type: 'terminal', lines: ["dataclasses.FrozenInstanceError: cannot assign to field 'lat'"] },
        ],
        scene: {
          items: [
            ...klass('c-co', 'Coord', [['__init__', '(self, lat, lon)'], ['__setattr__', 'raises error'], ['__hash__', 'from lat, lon']], P(5.6, -2.4)),
            ...inst('o-c', 'Coord', [['lat', '60.17'], ['lon', '24.94']], C),
            { id: 'n-c', type: 'tag', at: P(-5.2, 5.6), name: 'c', to: 'o-c-box', color: 'sky' },
            chip('q1', 'c.lat = 0', P(-6.4, 1.2)),
            signal('err', 'FrozenInstanceError', P(-6.2, -2.4), { opacity: 0 }),
          ],
          links: [classLink('k-c', 'o-c', 'c-co')],
          focus: fx('o-c', 'c-co', 'q1', 'err'),
          timeline: {
            tracks: [
              { target: 'q1', do: 'move', path: [P(-6.4, 1.2), visit(C, INST_H)], at: 500, dur: 900 },
              { target: 'c-co', do: 'set', prop: 'highlight', value: 1, at: 1500 },
              { target: 'q1', do: 'set', prop: 'color', value: 'rose', at: 1500 },
              { target: 'o-c', do: 'blink', at: 1500, times: 2 },
              { target: 'q1', do: 'move', path: [visit(C, INST_H), P(-6.4, 1.2)], at: 2200, dur: 700 },
              { target: 'err', do: 'show', at: 2800 },
            ],
            duration: 4800,
          },
        },
      };
    })(),

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Declare the fields, get the methods',
      body: [
        'A data class is an ordinary class: `@dataclass` only writes methods into it. List the fields with annotations, give defaults where useful, use `default_factory` for lists and dicts, and add `frozen=True` for values that must not change. You can still write your own methods alongside.',
      ],
      blocks: [
        { type: 'checklist', items: ['`@dataclass` generates `__init__`, `__repr__`, `__eq__`', 'Fields = annotated names, in order', '`= value` gives a default; defaults come last', '`field(default_factory=list)` for mutable defaults', '`frozen=True`: read-only and hashable'] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: P(-5.6, -1.6), title: 'point.py', lines: POINT_SHORT, highlight: [3], fontSize: 13 },
          { id: 'deco', type: 'machine', at: P(0, 4.4), w: 2.6, d: 2.2, label: 'dataclass()', chipLabel: '@', labelSize: 13, busy: true },
          ...dcClass(),
          ...inst('o-p', 'Point', [['x', '3'], ['y', '4']], P(7.6, 4.8)),
        ],
        links: [
          { id: 'l-in', from: 'code', to: 'deco', kind: 'flow', arrow: true },
          { id: 'l-out', from: 'deco', to: 'c-pt-box', kind: 'pipe', arrow: true },
          classLink('k-p', 'o-p', 'c-pt'),
        ],
        timeline: {
          tracks: [
            { target: 'c-pt', do: 'steps', prop: 'highlight', values: [1, 2, 3, -1], at: 300, dur: 3600 },
            { target: 'o-p', do: 'pulse', at: 4000 },
          ],
          duration: 5200,
        },
      },
    },
  ],
};

/* ═══════════════════════ Lesson 7 — Designing a Larger Application ═══════════════════════ */

const AD = { app: P(-3.6, 1.4), pb: P(2.6, -1.8), fh: P(2.6, 4.8), per: P(8.6, -3.4), file: P(8, 5.8), term: P(-9.4, -1.8) };
const PERSONS = [['Eric', "['02-123', '045-678']"], ['Emily', "['040-555']"]];
const adApp = (extra) => inst('o-app', 'PhoneBookApplication', [['_phonebook', '→ PhoneBook'], ['_files', '→ FileHandler']], AD.app, { box: { w: 3.4, labelSize: 11 }, ...extra });
const adPb = (extra) => inst('o-pb', 'PhoneBook', [['_persons', '→ dict']], AD.pb, { minRows: 1, ...extra });
const adFh = (extra) => inst('o-fh', 'FileHandler', [['_filename', "'phonebook.txt'"]], AD.fh, { minRows: 1, ...extra });
const adPersons = (rows = PERSONS, extra = {}) => ({ id: 'persons', type: 'table', at: AD.per, title: 'dict  name → numbers', titleCase: 'none', color: 'butter', rows, minRows: 2, fontSize: 13, ...extra });
const adFile = (extra = {}) => ({ id: 'file', type: 'file', at: AD.file, name: 'phonebook.txt', text: ['Eric;02-123;045-678', 'Emily;040-555'], ...extra });
const adTerm = (lines = ['command: 1', 'name: Eric'], extra = {}) => ({ id: 'term', type: 'screen', at: AD.term, w: 4, rows: 6, title: 'Terminal', lines, ...extra });
const adLinks = () => [
  { id: 'a-pb', from: { id: 'o-app', row: 0 }, to: 'o-pb-box', kind: 'line', arrow: true, color: 'accent' },
  { id: 'a-fh', from: { id: 'o-app', row: 1 }, to: 'o-fh-box', kind: 'line', arrow: true, color: 'accent' },
  { id: 'pb-per', from: { id: 'o-pb', row: 0 }, to: { id: 'persons', row: 0, side: 'left' }, kind: 'line', arrow: true, color: 'accent' },
  { id: 'fh-file', from: 'o-fh-box', to: 'file', kind: 'dashed', label: 'reads / writes' },
  { id: 'ui', from: 'term', to: 'o-app-box', kind: 'dashed', label: 'input / print' },
];
const ALL = () => [adTerm(), ...adApp(), ...adPb(), adPersons(), ...adFh(), adFile()];

const applicationDesign = {
  id: 'application-design',
  title: 'Designing a Larger Application',
  summary:
    'A phone book program, built the way larger programs are: one class for the data and its rules, one for the conversation with the user, one for the file — each small, each replaceable.',
  minutes: 10,
  learn: [
    'Separate the logic from the user interface',
    'Each class has one responsibility',
    'Keep file storage in its own class',
    'Objects inside objects model the data',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Split it',
      kind: 'concept',
      title: 'One program, three jobs',
      learn: [0, 1],
      body: [
        'A phone book program has to do three different jobs: **talk to the user**, **keep the data** and its rules, and **store it in a file**.',
        'Give each job its own class. The application object holds references to the other two and passes work along — composition, as in the previous chapter.',
      ],
      blocks: [
        { type: 'table', head: ['Class', 'Job', 'Knows about'], rows: [['`PhoneBookApplication`', 'the dialogue: `input`, `print`', 'the other two'], ['`PhoneBook`', 'the data and its rules', 'nothing else'], ['`FileHandler`', 'reading and writing the file', 'the file only']] },
      ],
      scene: {
        items: [...ALL(), chip('req', 'add Eric', AD.term)],
        links: adLinks(),
        focus: fx('term', 'o-app', 'o-pb', 'o-fh', 'req'),
        timeline: {
          tracks: [
            { target: 'o-app', do: 'pulse', at: 300 },
            { target: 'o-pb', do: 'pulse', at: 900 },
            { target: 'o-fh', do: 'pulse', at: 1500 },
            { target: 'req', do: 'move', path: [visit(AD.term, 0), visit(AD.app, INST_H), visit(AD.pb, INST_H)], at: 2200, dur: 1800 },
            { target: 'persons', do: 'set', prop: 'highlight', value: 0, at: 4000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    (() => {
      const STEPS = [[], [['Eric', "['02-123']"]], [['Eric', "['02-123', '045-678']"]], PERSONS];
      return {
        short: 'Logic',
        kind: 'how',
        title: 'The logic class: data and rules, no input()',
        learn: 1,
        body: [
          '`PhoneBook` keeps a dictionary from names to lists of numbers. Its methods state the rules: adding a number to a new name creates the list first; asking for an unknown name gives `None`.',
          'It never calls `input` or `print`. That makes it easy to **test** and to **reuse** in a different program.',
        ],
        blocks: [
          { type: 'code', title: 'phonebook.py', code: 'class PhoneBook:\n    def __init__(self):\n        self._persons = {}\n\n    def add_number(self, name, number):\n        if name not in self._persons:\n            self._persons[name] = []\n        self._persons[name].append(number)\n\n    def get_numbers(self, name):\n        return self._persons.get(name)', highlight: [6, 7, 8] },
        ],
        scene: {
          items: [...adPb(), adPersons(PERSONS), chip('call', 'add_number("Eric", "02-123")', P(-3.4, 2.4), { color: 'lilac' })],
          links: [adLinks()[2]],
          focus: fx('o-pb', 'persons', 'call'),
          timeline: {
            tracks: [
              { target: 'persons', do: 'steps', prop: 'rows', values: STEPS, at: 300, dur: 4800 },
              { target: 'persons', do: 'steps', prop: 'highlight', values: [-1, 0, 0, 1], at: 300, dur: 4800 },
              { target: 'call', do: 'steps', prop: 'name', values: ['add_number("Eric", "02-123")', 'add_number("Eric", "045-678")', 'add_number("Emily", "040-555")'], at: 1000, dur: 3600 },
              { target: 'call', do: 'move', path: [P(-3.4, 2.4), visit(AD.pb, INST_H)], at: 400, dur: 800 },
              { target: 'call', do: 'move', path: [P(-3.4, 2.4), visit(AD.pb, INST_H)], at: 1600, dur: 800 },
              { target: 'call', do: 'move', path: [P(-3.4, 2.4), visit(AD.pb, INST_H)], at: 2800, dur: 800 },
            ],
            duration: 6400,
          },
        },
      };
    })(),

    /* 3 ─────────────────────────────── */
    (() => {
      const DIALOG = ['command: 1', 'name: Ada', 'number: 050-111', 'command: 2', 'name: Ada', "['050-111']"];
      const T = 700;
      return {
        short: 'Interface',
        kind: 'how',
        title: 'The application class owns the dialogue',
        learn: 0,
        body: [
          '`PhoneBookApplication` runs the loop: read a command, ask for the details, then **call a method** of its `PhoneBook`. It holds no phone numbers itself.',
          'Each command gets its own short method, such as `add_entry` or `search`. The loop stays readable, and every method does **one thing**.',
        ],
        blocks: [
          { type: 'code', title: 'app.py (part)', code: 'def add_entry(self):\n    name = input("name: ")\n    number = input("number: ")\n    self._phonebook.add_number(name, number)\n\ndef search(self):\n    name = input("name: ")\n    print(self._phonebook.get_numbers(name))', runnable: false, highlight: 4 },
        ],
        scene: {
          items: [
            adTerm(DIALOG), ...adApp(), ...adPb(),
            adPersons([...PERSONS, ['Ada', "['050-111']"]], { highlight: 2 }),
            chip('call', 'add_number(…)', visit(AD.app, INST_H), { color: 'lilac', opacity: 0 }),
          ],
          links: [adLinks()[0], adLinks()[2], adLinks()[4]],
          focus: fx('term', 'o-app', 'o-pb', 'persons', 'call'),
          timeline: {
            tracks: [
              { target: 'term', do: 'steps', prop: 'lines', values: DIALOG.map((_, i) => DIALOG.slice(0, i + 1)), at: 300, dur: T * DIALOG.length },
              { target: 'call', do: 'show', at: 300 + T * 3 },
              { target: 'call', do: 'move', path: [visit(AD.app, INST_H), visit(AD.pb, INST_H)], at: 300 + T * 3, dur: 700 },
              { target: 'call', do: 'hide', at: 300 + T * 4, dur: 200 },
              { target: 'persons', do: 'steps', prop: 'rows', values: [PERSONS, [...PERSONS, ['Ada', "['050-111']"]]], at: 0, dur: (300 + T * 4) * 2 },
            ],
            duration: 300 + T * DIALOG.length + 1600,
          },
        },
      };
    })(),

    /* 4 ─────────────────────────────── */
    {
      short: 'Storage',
      kind: 'how',
      title: 'Storage lives in its own class',
      learn: 2,
      body: [
        '`FileHandler` knows the **file format**: one person per line, fields separated by `;`. `load()` turns lines into a dictionary; `save()` turns a dictionary back into lines.',
        'The application calls `load()` at start and `save()` at exit. Switch to another format later, and only this class changes.',
      ],
      blocks: [
        { type: 'code', title: 'filehandler.py (part)', code: 'def load(self):\n    names = {}\n    with open(self._filename) as f:\n        for line in f:\n            name, *numbers = line.strip().split(";")\n            names[name] = numbers\n    return names', runnable: false },
      ],
      scene: {
        items: [adFile(), ...adFh(), ...adPb(), adPersons(), chip('ln', 'Eric;02-123;045-678', AD.file, { color: 'butter' })],
        links: [adLinks()[3], adLinks()[2], { id: 'fh-pb', from: 'o-fh-box', to: 'o-pb-box', kind: 'flow', arrow: true, label: 'load()' }],
        focus: fx('file', 'o-fh', 'persons', 'ln'),
        timeline: {
          tracks: [
            { target: 'persons', do: 'steps', prop: 'rows', values: [[], [PERSONS[0]], PERSONS], at: 300, dur: 3600 },
            { target: 'ln', do: 'move', path: [visit(AD.file, 0.8), visit(AD.fh, INST_H), visit(AD.pb, INST_H)], at: 300, dur: 1100 },
            { target: 'ln', do: 'set', prop: 'name', value: 'Emily;040-555', at: 1500 },
            { target: 'ln', do: 'move', path: [visit(AD.file, 0.8), visit(AD.fh, INST_H), visit(AD.pb, INST_H)], at: 1500, dur: 1100 },
            { target: 'ln', do: 'hide', at: 2700, dur: 300 },
          ],
          duration: 5200,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    (() => {
      const PA = P(11.6, 5.6);
      return {
        short: 'Objects',
        kind: 'example',
        title: 'Richer data: a Person object per name',
        learn: 3,
        body: [
          'Later the phone book must also store an **address**. A list of numbers is no longer enough, so each dictionary value becomes a `Person` object with its own attributes.',
          '`PhoneBook` changes in a few places. The application and the file handler barely notice: the design absorbed the change.',
        ],
        blocks: [
          { type: 'code', code: 'class Person:\n    def __init__(self, name):\n        self.name = name\n        self.numbers = []\n        self.address = None', runnable: false },
        ],
        scene: {
          items: [
            ...adPb(), adPersons([['Eric', '→ Person'], ['Emily', '→ Person']], { highlight: 0 }),
            ...inst('o-per', 'Person', [['name', "'Eric'"], ['numbers', "['02-123']"], ['address', "'Main St 1'"]], PA),
          ],
          links: [adLinks()[2], { id: 'p-e', from: { id: 'persons', row: 0 }, to: 'o-per-box', kind: 'line', arrow: true, color: 'accent' }],
          focus: fx('persons', 'o-per'),
          timeline: {
            tracks: [
              { target: 'persons', do: 'steps', prop: 'rows', values: [PERSONS, [['Eric', '→ Person'], ['Emily', '→ Person']]], at: 0, dur: 3000 },
              { target: 'o-per', do: 'show', at: 1700 },
              { target: 'o-per-box', do: 'show', at: 1700 },
              { target: 'o-per', do: 'tween', prop: 'reveal', from: 1, to: 3, at: 2200, dur: 1400, ease: 'linear' },
            ],
            duration: 5200,
          },
        },
      };
    })(),

    /* 6 ─────────────────────────────── */
    {
      short: 'Why',
      kind: 'tradeoff',
      title: 'Why the split pays off',
      body: [
        'Because `PhoneBook` never talks to the user, you can **replace the interface** — a web page, a GUI, an automated test — without touching the rules or the file code.',
        'The price is a few more classes and the links between them. For a 30-line script that is overkill; for anything that will grow, it keeps each change small.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'One big script', items: ['quick to start', 'input, rules and files tangled', 'every change touches everything'] }, right: { title: 'Separate classes', items: ['a little more structure', 'each class testable alone', 'swap UI or storage independently'] } },
        { type: 'code', title: 'a test needs no input()', code: 'pb = PhoneBook()\npb.add_number("Eric", "02-123")\nassert pb.get_numbers("Eric") == ["02-123"]\nassert pb.get_numbers("Bob") is None', runnable: false },
      ],
      scene: {
        items: ALL(),
        links: adLinks(),
        focus: fx('term', 'o-app', 'o-pb'),
        timeline: {
          tracks: [
            { target: 'term', do: 'steps', prop: 'title', values: ['Terminal', 'Web page', 'Test'], at: 300, dur: 4500 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['command: 2', 'name: Eric'], ['<form> name: Eric', '[search]'], ['assert …', 'OK']], at: 300, dur: 4500 },
            { target: 'o-app', do: 'steps', prop: 'opacity', values: [1, 1, 0.35], at: 300, dur: 4500 },
            { target: 'o-pb', do: 'pulse', at: 1800 },
            { target: 'o-pb', do: 'pulse', at: 3300 },
          ],
          duration: 6200,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Small classes, clear jobs',
      body: [
        'Design larger programs as a few cooperating objects. Keep the **rules and data** in logic classes, the **dialogue** in an application class, and **files** in a storage class. Let objects hold references to the objects they work with.',
      ],
      blocks: [
        { type: 'checklist', items: ['Logic classes never call `input` or `print`', 'The application class owns the loop and the dialogue', 'A separate class handles the file format', 'Short methods, one job each', 'Objects inside objects model richer data'] },
      ],
      scene: {
        items: [...ALL(), chip('req', 'search Eric', AD.term)],
        links: adLinks(),
        timeline: {
          tracks: [
            { target: 'req', do: 'move', path: [visit(AD.term, 0), visit(AD.app, INST_H), visit(AD.pb, INST_H)], at: 400, dur: 1800 },
            { target: 'persons', do: 'set', prop: 'highlight', value: 0, at: 2300 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['command: 2', 'name: Eric'], ['command: 2', 'name: Eric', "['02-123', '045-678']"]], at: 300, dur: 5200 },
          ],
          duration: 5600,
        },
      },
    },
  ],
};

export default {
  id: 'inheritance-design',
  number: 10,
  title: 'Inheritance & Design',
  icon: 'tree',
  summary: 'Inheritance, overriding, and designing programs out of classes.',
  source: 'MOOC.fi part 10',
  lessons: [inheritance, methodResolution, protectedMembers, operatorOverloading, iteratorProtocol, dataclasses, applicationDesign],
};
