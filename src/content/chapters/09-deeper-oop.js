// Chapter 09 — Deeper OOP. Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE2.md.
// 1. objects-as-arguments · 2. composition · 3. attribute-lookup · 4. private-and-properties · 5. class-attributes
// Adapted from MOOC.fi programming-26 part 9 (CC BY-NC-SA 4.0). Every output below was checked with CPython.
//
// Shared OOP picture (same as chapter 08):
//   class object = lilac slab carrying a table (its namespace: methods + class attributes)
//   instance     = peach slab carrying a table (its own __dict__), dashed `__class__` link to its class
//   names        = sky tags; `self` / `cls` = accent tags in a method's frame; calls push `stack` layers
//   attribute lookup = an accent chip that visits the instance table first, then the class table

import { walk } from '../../scene/recipes.js';

/* ───────────────────────── shared vocabulary ───────────────────────── */

const TBL = { fontSize: 13, rowH: 0.5, titleH: 0.55 };
// A class object: a large lilac box with its namespace table standing on its back edge (as in chapter 08).
// Panel width that keeps the rows at full font size (a fixed `w` shrinks the font of long rows);
// `min` is the narrowest the table may be.
const len = (rows, i) => Math.max(4, ...rows.map((r) => String(r[i]).length));
const rowsW = (rows, min) => Math.max(min, ((len(rows, 0) + len(rows, 1)) * TBL.fontSize * 0.6 + 41) / 40);
const classObj = (id, at, name, rows, extra = {}) => [
  { id: `${id}-base`, type: 'box', at, w: 3.4, d: 1.8, h: 0.8, color: 'lilac', label: name, sub: 'class', mono: true, labelSize: 15 },
  { id, type: 'table', at: [at[0], at[1] - 0.75, 0.8], title: `class ${name}`, titleCase: 'none', color: 'lilac', rows, ...TBL, ...extra, w: rowsW(rows, extra.w ?? 3.6) },
];
// An instance: a smaller peach box with its own __dict__ table standing on its back edge.
const instObj = (id, at, cls, rows, extra = {}) => [
  { id: `${id}-base`, type: 'box', at, w: 2.4, d: 1.4, h: 0.6, color: 'peach', label: cls, sub: 'instance', mono: true, labelSize: 13 },
  { id, type: 'table', at: [at[0], at[1] - 0.55, 0.6], title: '__dict__', color: 'peach', rows, minRows: 2, ...TBL, ...extra, w: rowsW(rows, extra.w ?? 2.6) },
];
// The pointer every instance keeps to its class: a dashed gray line, box to box. During a lookup it
// becomes an accent `flow` (rose when the search fails).
const classLink = (from, to, extra = {}) => ({ id: `l-${from}-${to}`, from: `${from}-base`, to: `${to}-base`, kind: 'dashed', color: 'gray', label: '__class__', ...extra });
// During a lookup the `__class__` link (or a "built on" link) lights up from the moment the search
// leaves the instance: timeline tracks on the link id turn it into an accent flow labelled `name?`.
const linkId = (from, to) => `l-${from}-${to}`;
const seekAt = (link, at, label, color = 'accent') => [
  { target: link, do: 'set', prop: 'kind', value: 'flow', at },
  { target: link, do: 'set', prop: 'color', value: color, at },
  { target: link, do: 'set', prop: 'label', value: label, at },
];
const failAt = (link, at) => ({ target: link, do: 'set', prop: 'color', value: 'rose', at });
const nameTag = (id, at, n, to, extra = {}) => ({ id, type: 'tag', at, name: n, to, color: 'sky', ...extra });
const selfTag = nameTag; // `self` / `cls` are ordinary names in a frame: sky tags, as in chapter 08
// The name being looked up: an upright accent pill that stands on the floor in front of the table searched.
const look = (text, at, extra = {}) => ({ id: 'look', type: 'chip', at, text, color: 'accent', size: 'sm', upright: true, ...extra });
// Results are small boxes with the text on the front face (readable in both themes).
const resBox = (id, text, at, color = 'mint', extra = {}) => ({ id, type: 'box', at, w: Math.max(1.4, text.length * 0.2 + 0.6), d: 0.9, h: 0.8, color, label: text, mono: true, labelSize: 15, ...extra });
// Where a lookup chip "lands": on the floor just in front of an object's box.
const dock = (at, dx = 0) => [at[0] + dx + 0.4, at[1] + 1.35, 0];
const cdock = (at, dx = 0) => [at[0] + dx + 0.4, at[1] + 1.85, 0]; // in front of a class box
const STACK = [10.0, 0.4];
const frames = (layers, at = STACK, extra = {}) => ({ id: 'stack', type: 'stack', at, title: 'call stack', w: 3, d: 1.4, layerH: 0.55, minLayers: 2, mono: true, labelSize: 13, layers, ...extra });
const MOD = { label: '<module>', color: 'sand' };
const fr = (label) => ({ label, color: 'lilac' });
// A method call's frame: a lilac zone on the floor; the parameter tags stand inside it.
const FRAME = [2.4, 6.0];
const frameZ = (label, extra = {}) => ({ id: 'frame', type: 'zone', at: FRAME, w: 3.8, d: 3.2, color: 'lilac', label, fill: 0.22, ...extra });
const F1 = [1.4, 6.0];
const F2 = [3.0, 6.8];

// One stage for the whole chapter: the class on the left, instance A to its right, instance B behind A.
const CLS = [0, 1];
const A = [4.6, 1];
const B = [5.6, -3.6];
const START = [-1.8, 4.4, 0]; // where lookup chips set off from
const TAG_A = [8.0, 2.2];
const TAG_B = [8.2, -4.0];
const TAG_C = [-2.2, 3.0];
const STACK_R = STACK;
const STACK_TL = STACK;

/* ═════════════════════════ 1 · Objects as arguments ═════════════════════════ */

const PERSON_CODE = 'class Person:\n    def __init__(self, name, height):\n        self.name = name\n        self.height = height';
const ADA_ROWS = [['name', "'Ada'"], ['height', '172']];
const adaObj = (rows = ADA_ROWS, extra = {}) => instObj('ada', A, 'Person', rows, { minRows: 2, ...extra });
const adaTag = nameTag('n-ada', TAG_A, 'ada', 'ada-base');
const RIDE_ROWS = [['name', "'Coaster'"], ['min_height', '140'], ['riders', '0']];
const RIDE_ROWS_1 = [['name', "'Coaster'"], ['min_height', '140'], ['riders', '1']];
const cmp = (text, extra = {}) => resBox('cmp', 'True', [5.4, 5.4], 'mint', { title: text, ...extra });

const objectsAsArguments = {
  id: 'objects-as-arguments',
  title: 'Objects as Arguments',
  summary:
    'Your own objects travel through function and method calls exactly like lists do: the call passes a reference, not a copy. See what that means for changes, for rebinding, and for methods that take another object.',
  minutes: 9,
  learn: [
    'Passing an object passes a reference to it',
    'Mutating an attribute is seen by every name',
    'Methods can take other objects, even of the same class',
    'Helper values belong in locals, not on self',
  ],
  steps: [
    /* 1 */
    {
      short: 'Reference',
      kind: 'concept',
      title: 'An argument is a reference, not a copy',
      learn: [0, 1],
      body: [
        'Calling `rename(ada, "Ada L.")` does not copy the Person. The parameter `person` becomes a **second name** for the very same object.',
        'So `person.name = new_name` changes **that object**. After the call, `ada.name` shows the new value: there was only ever one object.',
      ],
      blocks: [
        { type: 'code', title: 'rename.py', code: PERSON_CODE + '\n\ndef rename(person, new_name):\n    person.name = new_name\n\nada = Person("Ada", 172)\nrename(ada, "Ada L.")\nprint(ada.name)   # Ada L.', highlight: 7 },
      ],
      scene: {
        items: [
          ...adaObj([['name', "'Ada L.'"], ['height', '172']], { highlight: 0 }),
          adaTag,
          frames([MOD, fr('rename()')], STACK_R),
          frameZ('rename() frame'),
          nameTag('t-person', F1, 'person', 'ada-base'),
        ],
        focus: ['ada', 't-person', 'n-ada'],
        timeline: {
          tracks: [
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('rename()')]], at: 0, dur: 1200 },
            { target: 'frame', do: 'show', at: 700 },
            { target: 't-person', do: 'show', at: 900 },
            { target: 'ada', do: 'steps', prop: 'rows', values: [ADA_ROWS, [['name', "'Ada L.'"], ['height', '172']]], at: 0, dur: 4400 },
            { target: 'ada', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 4400 },
            { target: 't-person', do: 'pulse', at: 2000 },
            { target: 'n-ada', do: 'pulse', at: 3200 },
          ],
          duration: 5600,
        },
      },
    },

    /* 2 */
    {
      short: 'Rebind',
      kind: 'how',
      title: 'Rebinding a parameter changes nothing outside',
      body: [
        'Assigning to the parameter itself is different. `person = Person("Nobody", 0)` only moves the **local** name to a new object.',
        'The caller’s `ada` still refers to the original, which is untouched. When the call ends, nothing refers to the new object and it is discarded.',
      ],
      blocks: [
        { type: 'code', code: 'def reset(person):\n    person = Person("Nobody", 0)   # rebinds the local name\n\nreset(ada)\nprint(ada.name)   # Ada L.', runnable: false },
        { type: 'callout', tone: 'tip', text: 'Changing `person.name` reaches the caller’s object. Rebinding `person` does not. This is the same rule you saw with lists in chapter 5.' },
      ],
      scene: {
        items: [
          ...adaObj([['name', "'Ada L.'"], ['height', '172']]),
          adaTag,
          frames([MOD, fr('reset()')], STACK_TL),
          frameZ('reset() frame'),
          ...instObj('nobody', B, 'Person', [['name', "'Nobody'"], ['height', '0']]),
          nameTag('t-person', F1, 'person', 'nobody-base'),
          { id: 'b-same', type: 'bubble', at: [A[0] - 1.8, A[1], 1.4], to: { id: 'ada', row: 0, side: 'left' }, text: 'ada is untouched', offset: [-80, -70], size: 13 },
        ],
        focus: ['t-person', 'nobody', 'ada'],
        timeline: {
          tracks: [
            { target: 't-person', do: 'steps', prop: 'to', values: ['ada-base', 'nobody-base'], at: 0, dur: 3600 },
            { target: 'nobody', do: 'show', at: 1300 },
            { target: 'nobody-base', do: 'show', at: 1300 },
            { target: 't-person', do: 'pulse', at: 2200 },
            { target: 'b-same', do: 'show', at: 3200 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 */
    {
      short: 'Method',
      kind: 'example',
      title: 'A method that takes another object',
      learn: 2,
      body: [
        'Methods take objects as arguments too. In `coaster.admit(ada)` the frame of `admit` has **two** names: `self` for the ride and `person` for the visitor.',
        'The method reads `person.height` from one object, compares it with `self.min_height` from the other, and updates only its own `riders`.',
      ],
      blocks: [
        { type: 'code', title: 'ride.py', code: 'class Ride:\n    def __init__(self, name, min_height):\n        self.name = name\n        self.min_height = min_height\n        self.riders = 0\n\n    def admit(self, person):\n        if person.height >= self.min_height:\n            self.riders += 1\n            return True\n        return False', highlight: [8, 9] },
        { type: 'terminal', lines: ['>>> coaster = Ride("Coaster", 140)', '>>> coaster.admit(ada)', 'True', '>>> coaster.riders', '1'] },
      ],
      scene: {
        items: [
          ...adaObj(ADA_ROWS, { highlight: 1 }),
          adaTag,
          ...instObj('coaster', B, 'Ride', RIDE_ROWS_1, { highlight: 2, w: 4.2 }),
          nameTag('n-coaster', TAG_B, 'coaster', 'coaster-base'),
          frames([MOD, fr('admit()')], STACK_TL),
          frameZ('admit() frame'),
          selfTag('t-self', F2, 'self', 'coaster-base'),
          nameTag('t-person', F1, 'person', 'ada-base'),
          cmp('172 >= 140'),
        ],
        focus: ['t-self', 't-person', 'ada', 'coaster', 'cmp'],
        timeline: {
          tracks: [
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('admit()')]], at: 0, dur: 1000 },
            { target: 'frame', do: 'show', at: 500 },
            { target: 't-self', do: 'show', at: 700 },
            { target: 't-person', do: 'show', at: 1100 },
            { target: 'ada', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 3600 },
            { target: 'coaster', do: 'steps', prop: 'highlight', values: [-1, 1, 2], at: 0, dur: 6300 },
            { target: 'cmp', do: 'show', at: 2600 },
                        { target: 'coaster', do: 'steps', prop: 'rows', values: [RIDE_ROWS, RIDE_ROWS_1], at: 0, dur: 8400 },
          ],
          duration: 6000,
        },
      },
    },

    /* 4 */
    {
      short: 'Same class',
      kind: 'example',
      title: 'Another instance of the same class',
      learn: 2,
      body: [
        'A method may also take an object of its **own** class. In `ada.taller_than(tim)`, `self` is `ada` and `other` is `tim`: two instances sharing one class.',
        'Nothing is special about `self` here. The call is just `Person.taller_than(ada, tim)`: the object before the dot becomes the first argument.',
      ],
      blocks: [
        { type: 'code', code: 'class Person:\n    # __init__ as before\n\n    def taller_than(self, other):\n        return self.height > other.height\n\ntim = Person("Tim", 120)\nprint(ada.taller_than(tim))           # True\nprint(Person.taller_than(ada, tim))   # True', highlight: 5, runnable: false },
      ],
      scene: {
        items: [
          ...classObj('person', CLS, 'Person', [['__init__', '→ function'], ['taller_than', '→ function']], { highlight: 1 }),
          ...adaObj(ADA_ROWS, { highlight: 1 }),
          adaTag,
          ...instObj('tim', B, 'Person', [['name', "'Tim'"], ['height', '120']], { highlight: 1 }),
          nameTag('n-tim', TAG_B, 'tim', 'tim-base'),
          frames([MOD, fr('taller_than()')], STACK_TL),
          frameZ('taller_than() frame'),
          selfTag('t-self', F1, 'self', 'ada-base'),
          nameTag('t-other', F2, 'other', 'tim-base'),
          cmp('172 > 120'),
        ],
        links: [classLink('ada', 'person'), classLink('tim', 'person')],
        focus: ['t-self', 't-other', 'person', 'cmp'],
        timeline: {
          tracks: [
            { target: 'person', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 1600 },
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('taller_than()')]], at: 0, dur: 2400 },
            { target: 'frame', do: 'show', at: 1300 },
            { target: 't-self', do: 'show', at: 1500 },
            { target: 't-other', do: 'show', at: 2000 },
            { target: 'ada', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 5600 },
            { target: 'tim', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 5600 },
            { target: 'cmp', do: 'show', at: 3600 },
          ],
          duration: 6000,
        },
      },
    },

    /* 5 */
    {
      short: 'Return',
      kind: 'example',
      title: 'A function can create and return an object',
      body: [
        'An object made inside a function outlives the call if a reference to it escapes. `new_person` builds a Person and **returns** the reference.',
        'The frame and its local name `person` disappear, but the global name `bo` now refers to the object, so it stays alive.',
      ],
      blocks: [
        { type: 'code', code: 'def new_person(name):\n    person = Person(name, 150)\n    return person\n\nbo = new_person("Bo")\nprint(bo.name, bo.height)   # Bo 150', runnable: false },
      ],
      scene: {
        items: [
          ...adaObj(),
          adaTag,
          ...instObj('bo', B, 'Person', [['name', "'Bo'"], ['height', '150']]),
          nameTag('n-bo', TAG_B, 'bo', 'bo-base'),
          frames([MOD], STACK_TL),
          frameZ('new_person() frame'),
          nameTag('t-person', F1, 'person', 'bo-base'),
        ],
        focus: ['bo', 'n-bo', 't-person', 'stack'],
        timeline: {
          tracks: [
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('new_person()')], [MOD, fr('new_person()')], [MOD]], at: 0, dur: 5200 },
            { target: 'bo', do: 'show', at: 1300 },
            { target: 'bo-base', do: 'show', at: 1300 },
            { target: 't-person', do: 'show', at: 1900 },
            { target: 't-person', do: 'hide', at: 3900 },
            { target: 'frame', do: 'show', at: 1000 },
            { target: 'frame', do: 'hide', at: 3900 },
            { target: 'n-bo', do: 'show', at: 3300 },
            { target: 'bo', do: 'pulse', at: 4600 },
          ],
          duration: 6200,
        },
      },
    },

    /* 6 */
    {
      short: 'self or not',
      kind: 'problem',
      title: 'Helper values belong in locals',
      learn: 3,
      body: [
        'Anything assigned through `self` becomes an **attribute**: it lives as long as the object. A temporary helper stored as `self.best` stays in the object after the method returns.',
        'Leftover attributes make an object’s contents depend on which methods ran, and they invite clashes. Keep helpers as plain **local** names: they vanish with the frame.',
      ],
      blocks: [
        { type: 'code', title: 'playlist.py', code: 'class Playlist:\n    def __init__(self):\n        self.songs = ["Help!", "Yesterday", "Let It Be"]\n\n    def longest(self):\n        self.best = ""        # better: best = ""\n        for song in self.songs:\n            if len(song) > len(self.best):\n                self.best = song\n        return self.best', highlight: 6 },
        { type: 'terminal', lines: ['>>> mix = Playlist()', '>>> mix.longest()', "'Yesterday'", '>>> mix.__dict__', "{'songs': ['Help!', 'Yesterday', 'Let It Be'], 'best': 'Yesterday'}"] },
      ],
      scene: {
        items: [
          ...instObj('mix', A, 'Playlist', [['songs', '<list>'], ['best', "'Yesterday'"]], { minRows: 2, highlight: 1 }),
          nameTag('n-mix', TAG_A, 'mix', 'mix-base'),
          frames([MOD], STACK_R),
          { id: 'b-left', type: 'bubble', at: [A[0] - 1.8, A[1], 1.0], to: { id: 'mix', row: 'best', side: 'left' }, text: 'still here after the call', offset: [-90, -70], size: 13 },
        ],
        focus: ['mix', 'stack'],
        timeline: {
          tracks: [
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('longest()')], [MOD, fr('longest()')], [MOD, fr('longest()')], [MOD]], at: 0, dur: 5000 },
            { target: 'mix', do: 'steps', prop: 'rows', values: [[['songs', '<list>']], [['songs', '<list>']], [['songs', '<list>'], ['best', "''"]], [['songs', '<list>'], ['best', "'Yesterday'"]]], at: 0, dur: 4000 },
            { target: 'mix', do: 'steps', prop: 'highlight', values: [-1, -1, 1, 1], at: 0, dur: 4000 },
            { target: 'mix', do: 'blink', at: 4400, times: 2 },
            { target: 'b-left', do: 'show', at: 4600 },
          ],
          duration: 6600,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Objects as arguments, in short',
      body: ['A call hands over references. Whoever holds a reference can change the object, and every other name sees the change.'],
      blocks: [
        { type: 'checklist', items: ['Arguments are references to the same object, never copies', 'Changing an attribute is visible through every name', 'Rebinding a parameter affects only the local name', '`obj.m(x)` is `Class.m(obj, x)`; `x` may be any object, even another instance', 'Use `self.` only for real attributes; helpers are locals'] },
      ],
      scene: {
        items: [
          ...adaObj([['name', "'Ada L.'"], ['height', '172']]),
          adaTag,
          frames([MOD, fr('rename()')], STACK_R),
          frameZ('rename() frame'),
          nameTag('t-person', F1, 'person', 'ada-base'),
        ],
        timeline: {
          tracks: [
            { target: 'ada', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 2400 },
            { target: 'n-ada', do: 'pulse', at: 1600 },
            { target: 't-person', do: 'pulse', at: 2200 },
          ],
          duration: 4400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 2 · Objects inside objects ═════════════════════════ */

const COMP_CODE = 'class Student:\n    def __init__(self, name):\n        self.name = name\n\nclass Course:\n    def __init__(self, title, credits):\n        self.title = title\n        self.credits = credits\n\nclass Completion:\n    def __init__(self, student, course, grade):\n        self.student = student\n        self.course = course\n        self.grade = grade';
const DONE_ROWS = [['student', '→ Student'], ['course', '→ Course'], ['grade', '5']];
// The Completion stands in front, between the Student / Course on the left and the one behind it.
const A_C = [5.4, 2.6];
const B_C = [5.8, -3.6];
const TAG_DONE = [8.6, 2.2];
const TAG_BC = [8.6, -3.2];
const doneObj = (extra = {}) => instObj('done', A_C, 'Completion', DONE_ROWS, extra);
const stuObj = (extra = {}) => instObj('stu', CLS, 'Student', [['name', "'Ada'"]], { minRows: 2, ...extra });
const crsObj = (at, rows = [['title', "'Intro'"], ['credits', '5']], extra = {}) => instObj('crs', at, 'Course', rows, extra);
const ref = (id, from, to, extra = {}) => ({ id, from, to, arrow: true, color: 'accent', ...extra });
const AT_DONE = dock(A_C);
const AT_TOP = dock(CLS);
const AT_B = dock(B_C);

const PL_AT = [4.0, 1.6];
const PL_BOX = [[3.2, -2.0], [4.4, -3.2], [5.6, -4.4]];
const PLAYERS = ['Eric', 'Amy', 'Andy'];
const plBox = (i, extra = {}) => ({ id: `pl${i}`, type: 'box', at: PL_BOX[i], w: 1.3, d: 1, h: 0.8, color: 'peach', label: PLAYERS[i], sub: 'Player', ...extra });
const plList = (n = 3, extra = {}) => ({ id: 'plist', type: 'cells', at: PL_AT, values: Array.from({ length: n }, () => '•'), label: 'list', size: 1.05, fontSize: 16, ...extra });
const plLinks = (n = 3) => Array.from({ length: n }, (_, i) => ref(`l-pl${i}`, { id: 'plist', cell: i }, `pl${i}`, { color: 'gray', arrow: true }));
const teamObj = (extra = {}) => instObj('team', CLS, 'Team', [['name', "'Owls'"], ['players', '→ list']], { minRows: 2, ...extra });
const teamItems = (n = 3) => [...teamObj(), nameTag('n-owls', TAG_C, 'owls', 'team-base'), plList(n), ...Array.from({ length: n }, (_, i) => plBox(i))];
const teamLinks = (n = 3) => [ref('l-team', { id: 'team', row: 'players' }, 'plist'), ...plLinks(n)];
const NONE_AT = [3.0, 6.0];
const noneBox = { id: 'none', type: 'box', at: NONE_AT, w: 1.4, d: 1, h: 0.8, color: 'gray', label: 'None', sub: 'NoneType' };

const composition = {
  id: 'composition',
  title: 'Objects Inside Objects',
  summary:
    'An attribute can refer to any object, including instances of your own classes and lists of them. Follow chains of dots hop by hop, see one object shared by many, and meet None, the reference to nothing.',
  minutes: 9,
  learn: [
    'Attributes can refer to other objects',
    'Each dot in a.b.c is one hop',
    'A list of objects as an attribute',
    'None means "no object" and must be checked',
  ],
  steps: [
    /* 1 */
    {
      short: 'Compose',
      kind: 'concept',
      title: 'An attribute can refer to another object',
      learn: 0,
      body: [
        'An attribute is a name in the instance’s table, and a name can refer to **any** object. A `Completion` records which student passed which course.',
        'Its `student` and `course` attributes hold **references** to a Student object and a Course object. Nothing is copied inside: the objects stay where they are, and the rows point at them.',
      ],
      blocks: [
        { type: 'code', title: 'courses.py', code: COMP_CODE },
        { type: 'code', code: 'ada = Student("Ada")\nitp = Course("Intro", 5)\ndone = Completion(ada, itp, 5)', runnable: false },
      ],
      scene: {
        items: [
          ...stuObj(),
          nameTag('n-ada', TAG_C, 'ada', 'stu-base'),
          ...crsObj(B_C),
          nameTag('n-itp', TAG_BC, 'itp', 'crs-base'),
          ...doneObj(),
          nameTag('n-done', TAG_DONE, 'done', 'done-base'),
        ],
        links: [ref('l-stu', { id: 'done', row: 'student', side: 'left' }, 'stu-base'), ref('l-crs', { id: 'done', row: 'course' }, 'crs-base')],
        focus: ['done', 'stu', 'crs'],
        timeline: {
          tracks: [
            { target: 'stu', do: 'show', at: 200 },
            { target: 'stu-base', do: 'show', at: 200 },
            { target: 'n-ada', do: 'show', at: 500 },
            { target: 'crs', do: 'show', at: 900 },
            { target: 'crs-base', do: 'show', at: 900 },
            { target: 'n-itp', do: 'show', at: 1200 },
            { target: 'done', do: 'show', at: 1800 },
            { target: 'done-base', do: 'show', at: 1800 },
            { target: 'n-done', do: 'show', at: 2100 },
            { target: 'done', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 1800, dur: 1500, ease: 'linear' },
            { target: 'done', do: 'steps', prop: 'highlight', values: [-1, 0, 1, -1], at: 2400, dur: 2400 },
          ],
          duration: 6200,
        },
      },
    },

    /* 2 */
    {
      short: 'Dots',
      kind: 'how',
      title: 'Each dot is one hop',
      learn: 1,
      body: [
        'Python evaluates `done.student.name` from left to right. `done.student` looks up `student` in the Completion and gets the Student object.',
        'The next `.name` is looked up **in that object**. Each dot is one lookup on whatever object the previous step produced.',
      ],
      blocks: [
        { type: 'sequence', items: ['`done` → the Completion object', '`.student` → the Student object', '`.name` → `\'Ada\'`'] },
        { type: 'terminal', lines: ['>>> done.student.name', "'Ada'", '>>> done.course.credits', '5'] },
      ],
      scene: {
        items: [
          ...stuObj(),
          nameTag('n-ada', TAG_C, 'ada', 'stu-base'),
          ...crsObj(B_C),
          nameTag('n-itp', TAG_BC, 'itp', 'crs-base'),
          ...doneObj(),
          nameTag('n-done', TAG_DONE, 'done', 'done-base'),
          look("'Ada'", AT_TOP, { color: 'mint' }),
        ],
        links: [ref('l-stu', { id: 'done', row: 'student', side: 'left' }, 'stu-base'), ref('l-crs', { id: 'done', row: 'course' }, 'crs-base')],
        focus: ['look', 'done', 'stu'],
        timeline: {
          tracks: [
            { target: 'look', do: 'steps', prop: 'text', values: ['done', 'done.student', '.name', "'Ada'"], at: 0, dur: 5200 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'accent', 'accent', 'mint'], at: 0, dur: 5200 },
            { target: 'look', do: 'move', path: [START, AT_DONE], at: 300, dur: 700 },
            { target: 'done', do: 'steps', prop: 'highlight', values: [-1, 0, -1], at: 0, dur: 3900 },
            { target: 'look', do: 'move', path: [AT_DONE, AT_TOP], at: 2400, dur: 1000 },
            { target: 'stu', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 7000 },
          ],
          duration: 6600,
        },
      },
    },

    /* 3 */
    {
      short: 'Shared',
      kind: 'example',
      title: 'Many objects can share one object',
      body: [
        'Every completion of the course refers to the **same** Course object. Creating a Completion stores a reference; it does not make another course.',
        'So a change made once, `itp.credits = 6`, is seen through every completion: `done.course` and `done2.course` are the same object (`is` gives `True`).',
      ],
      blocks: [
        { type: 'code', code: 'bo = Student("Bo")\ndone2 = Completion(bo, itp, 4)\n\nitp.credits = 6\nprint(done.course.credits)    # 6\nprint(done2.course.credits)   # 6\nprint(done.course is done2.course)   # True', runnable: false },
      ],
      scene: {
        items: [
          ...crsObj(CLS, [['title', "'Intro'"], ['credits', '6']], { highlight: 1 }),
          nameTag('n-itp', TAG_C, 'itp', 'crs-base'),
          ...doneObj(),
          nameTag('n-done', TAG_DONE, 'done', 'done-base'),
          ...instObj('done2', B_C, 'Completion', [['student', '→ Student'], ['course', '→ Course'], ['grade', '4']]),
          nameTag('n-done2', TAG_BC, 'done2', 'done2-base'),
          look('6', AT_TOP, { color: 'mint' }),
        ],
        links: [ref('l-crs', { id: 'done', row: 'course' }, 'crs-base'), ref('l-crs2', { id: 'done2', row: 'course' }, 'crs-base')],
        focus: ['crs', 'done', 'done2', 'look'],
        timeline: {
          tracks: [
            { target: 'done2', do: 'show', at: 200 },
            { target: 'done2-base', do: 'show', at: 200 },
            { target: 'n-done2', do: 'show', at: 500 },
            { target: 'crs', do: 'steps', prop: 'rows', values: [[['title', "'Intro'"], ['credits', '5']], [['title', "'Intro'"], ['credits', '6']]], at: 0, dur: 3200 },
            { target: 'crs', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 3200 },
            { target: 'look', do: 'steps', prop: 'text', values: ['done2.course', '.credits', '6'], at: 2400, dur: 3000 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'accent', 'mint'], at: 2400, dur: 3000 },
            { target: 'look', do: 'show', at: 2400 },
            { target: 'look', do: 'move', path: [AT_B, AT_TOP], at: 3200, dur: 900 },
            { target: 'done2', do: 'steps', prop: 'highlight', values: [-1, 1, -1], at: 1800, dur: 2400 },
          ],
          duration: 6400,
        },
      },
    },

    /* 4 */
    {
      short: 'List',
      kind: 'example',
      title: 'A list of objects as an attribute',
      learn: 2,
      body: [
        'A team has many players, so `Team` keeps a **list** in `self.players`. The list holds references to Player objects, exactly like a list of numbers holds references to ints.',
        '`add_player` appends one more reference. The Player objects themselves stay separate; any other name may refer to them too.',
      ],
      blocks: [
        { type: 'code', title: 'team.py', code: 'class Player:\n    def __init__(self, name):\n        self.name = name\n\nclass Team:\n    def __init__(self, name):\n        self.name = name\n        self.players = []\n\n    def add_player(self, player):\n        self.players.append(player)', highlight: 11 },
        { type: 'code', code: 'owls = Team("Owls")\nfor name in ["Eric", "Amy", "Andy"]:\n    owls.add_player(Player(name))\nprint(owls.players[1].name)   # Amy', runnable: false },
      ],
      scene: {
        items: teamItems(3),
        links: teamLinks(3),
        focus: ['plist', 'pl0', 'pl1', 'pl2', 'team'],
        timeline: {
          tracks: [
            { target: 'plist', do: 'steps', prop: 'values', values: [[], ['•'], ['•', '•'], ['•', '•', '•']], at: 200, dur: 4000 },
            { target: 'plist', do: 'steps', prop: 'highlight', values: [-1, 0, 1, 2], at: 200, dur: 4000 },
            { target: 'pl0', do: 'show', at: 1000 },
            { target: 'pl1', do: 'show', at: 2000 },
            { target: 'pl2', do: 'show', at: 3000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 */
    {
      short: 'None',
      kind: 'how',
      title: 'None: a reference to no object',
      learn: 3,
      body: [
        'Sometimes there is no object to return. `find_player` walks the list; if no name matches it returns `None`, Python’s single object that means “nothing here”.',
        '`None` is a real object of type `NoneType`, so `found` is still a valid name. It simply refers to the “nothing” object instead of a Player.',
      ],
      blocks: [
        { type: 'code', code: 'class Team:\n    # ...\n    def find_player(self, name):\n        for player in self.players:\n            if player.name == name:\n                return player\n        return None\n\nfound = owls.find_player("Zoe")\nprint(found)   # None', highlight: 7, runnable: false },
      ],
      scene: {
        items: [
          ...teamItems(3),
          nameTag('t-player', [8.6, -3.2], 'player', 'pl2', { note: 'in find_player()' }),
          noneBox,
          nameTag('n-found', [0.0, 6.2], 'found', 'none'),
          { ...look("name == 'Zoe'?", [PL_BOX[2][0] + 0.2, PL_BOX[2][1] + 1.5, 0], { color: 'rose' }), id: 'q' },
        ],
        links: teamLinks(3),
        focus: ['t-player', 'none', 'n-found', 'q'],
        timeline: {
          tracks: [
            { target: 't-player', do: 'steps', prop: 'to', values: ['pl0', 'pl1', 'pl2'], at: 300, dur: 3300 },
            ...walk('q', PL_BOX.map((p) => [p[0] + 0.2, p[1] + 1.5, 0]), { hits: [false, false, false], at: 300, hop: 400, pause: 700, show: false }),
            { target: 't-player', do: 'hide', at: 4000 },
            { target: 'none', do: 'show', at: 4200 },
            { target: 'n-found', do: 'show', at: 4600 },
          ],
          duration: 6400,
        },
      },
    },

    /* 6 */
    {
      short: 'Check',
      kind: 'problem',
      title: 'Check for None before using it',
      learn: 3,
      body: [
        '`None` has no `name` attribute. Using the result as if it were a Player raises **AttributeError**, often far from where `None` came from.',
        'Whenever a function may return `None`, test for it first with `is None`. There is only one `None` object, so identity is the right check.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> found.name', 'Traceback (most recent call last):', "AttributeError: 'NoneType' object has no attribute 'name'"] },
        { type: 'code', code: 'found = owls.find_player("Zoe")\nif found is None:\n    print("no such player")\nelse:\n    print(found.name)', runnable: false },
      ],
      scene: {
        items: [
          ...teamItems(3),
          noneBox,
          nameTag('n-found', [0.0, 6.2], 'found', 'none'),
          look('found.name', [NONE_AT[0] + 1.7, NONE_AT[1] + 0.3, 0], { color: 'rose' }),
          { id: 'b-err', type: 'bubble', at: [NONE_AT[0], NONE_AT[1], 0.8], text: "AttributeError: 'name'", tone: 'dark', offset: [30, -84], size: 13 },
        ],
        links: teamLinks(3),
        focus: ['none', 'look', 'n-found'],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [START, [NONE_AT[0] + 1.7, NONE_AT[1] + 0.3, 0]], at: 300, dur: 900 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'rose', at: 1400, dur: 200 },
            { target: 'none', do: 'blink', at: 1300, times: 2 },
            { target: 'b-err', do: 'show', at: 2000 },
          ],
          duration: 4800,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Objects inside objects, in short',
      body: ['Composition is just references stored in attributes. Bigger structures are built by letting objects point at other objects.'],
      blocks: [
        { type: 'checklist', items: ['An attribute may refer to any object, including your own classes', '`a.b.c` is a chain of lookups, one hop per dot', 'Several objects can share one object; a change is seen by all', 'A list attribute holds references to many objects', '`None` means "no object"; test with `is None` before using it'] },
      ],
      scene: {
        items: [...teamItems(3), noneBox, nameTag('n-found', [0.0, 6.2], 'found', 'none')],
        links: teamLinks(3),
        timeline: {
          tracks: [
            { target: 'plist', do: 'steps', prop: 'highlight', values: [-1, 0, 1, 2, -1], at: 300, dur: 3600 },
            { target: 'none', do: 'pulse', at: 3800 },
          ],
          duration: 5000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 3 · How attribute lookup works ═════════════════════════ */

const L3_CLS = CLS;
const L3_REX = A;
const L3_FIDO = B;
const L3_START = START;
const OBJ_AT = [-5.6, 1];
const DOG_CODE = 'class Dog:\n    sound = "woof"\n\n    def __init__(self, name):\n        self.name = name\n\n    def speak(self):\n        return self.name + " says " + self.sound\n\nrex = Dog("Rex")';
const DOG_ROWS = [['sound', "'woof'"], ['__init__', '→ function'], ['speak', '→ function']];
const dogCls = (rows = DOG_ROWS, extra = {}) => classObj('dog', L3_CLS, 'Dog', rows, { minRows: 3, ...extra });
const rexObj = (rows = [['name', "'Rex'"]], extra = {}) => instObj('rex', L3_REX, 'Dog', rows, { minRows: 2, ...extra });
const rexTag = nameTag('n-rex', TAG_A, 'rex', 'rex-base');
const AT_REX = dock(L3_REX);
const AT_DOG = cdock(L3_CLS);

const attributeLookup = {
  id: 'attribute-lookup',
  title: 'How Attribute Lookup Works',
  summary:
    'What really happens when Python evaluates obj.x: it searches the instance’s own table first, then its class. This one rule explains methods, shared class attributes, and a classic shadowing bug.',
  minutes: 9,
  learn: [
    'An instance and its class are two separate tables',
    'Lookup order: instance first, then the class',
    'Methods live on the class, not on each instance',
    'Assignment writes to the instance and can shadow the class',
  ],
  steps: [
    /* 1 */
    {
      short: 'Two tables',
      kind: 'concept',
      title: 'An instance and its class: two tables',
      learn: 0,
      body: [
        'A class statement creates a **class object** with its own namespace: the class attributes and the methods defined in the body.',
        'Each instance has a separate, much smaller table, its `__dict__`. It holds only what was assigned through `self`. A hidden link, `__class__`, points back to the class.',
      ],
      blocks: [
        { type: 'code', title: 'dog.py', code: DOG_CODE },
        { type: 'terminal', lines: ['>>> rex.__dict__', "{'name': 'Rex'}", ">>> 'speak' in Dog.__dict__", 'True', '>>> rex.__class__ is Dog', 'True'] },
      ],
      scene: {
        items: [...dogCls(), ...rexObj(), rexTag],
        links: [classLink('rex', 'dog')],
        focus: ['rex', 'dog'],
        timeline: {
          tracks: [
            { target: 'dog', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 200, dur: 1500, ease: 'linear' },
            { target: 'rex', do: 'steps', prop: 'rows', values: [[], [['name', "'Rex'"]]], at: 1800, dur: 1600 },
            { target: 'rex', do: 'steps', prop: 'highlight', values: [-1, 0, -1], at: 1800, dur: 2600 },
            { target: 'n-rex', do: 'show', at: 2400 },
            { target: 'dog', do: 'pulse', at: 4000 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 */
    {
      short: 'Lookup',
      kind: 'how',
      title: 'Lookup: the instance first, then the class',
      learn: 1,
      body: [
        'To evaluate `rex.name`, Python searches `rex.__dict__` first. The key is there, so the search stops.',
        '`rex.sound` is not in the instance table. Python follows the `__class__` link and searches **the class**, where it finds `\'woof\'`. One class attribute serves every instance.',
      ],
      blocks: [
        { type: 'sequence', items: ['Search the instance’s `__dict__`', 'Not there → search the class (`type(rex)`)', 'Found → that object is the value'] },
        { type: 'terminal', lines: ['>>> rex.name', "'Rex'", '>>> rex.sound', "'woof'"] },
      ],
      scene: {
        items: [...dogCls(), ...rexObj(), rexTag, look('rex.sound', AT_DOG, { color: 'mint' })],
        links: [classLink('rex', 'dog')],
        focus: ['look', 'rex', 'dog'],
        timeline: {
          tracks: [
            ...seekAt(linkId('rex', 'dog'), 3700, 'sound?'),
            { target: 'look', do: 'steps', prop: 'text', values: ['rex.name', 'rex.sound'], at: 0, dur: 4800 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 1100, dur: 200 },
            { target: 'look', do: 'tween', prop: 'color', from: 'mint', to: 'accent', at: 2300, dur: 100 },
            { target: 'look', do: 'move', path: [L3_START, AT_REX], at: 300, dur: 700 },
            { target: 'rex', do: 'steps', prop: 'highlight', values: [-1, 0, -1], at: 0, dur: 3300 },
            { target: 'look', do: 'move', path: [AT_REX, L3_START], at: 2000, dur: 300 },
            { target: 'look', do: 'move', path: [L3_START, AT_REX], at: 2500, dur: 600 },
            { target: 'rex', do: 'blink', at: 3150, times: 2 },
            { target: 'look', do: 'move', path: [AT_REX, AT_DOG], at: 3700, dur: 900 },
            { target: 'dog', do: 'set', prop: 'highlight', value: 0, at: 4600 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 4600, dur: 200 },
          ],
          duration: 6600,
        },
      },
    },

    /* 3 */
    {
      short: 'Methods',
      kind: 'how',
      title: 'Methods are found on the class',
      learn: 2,
      body: [
        'Methods are not copied into each instance. `rex.speak` misses in `rex.__dict__` and is found in the class, as a plain **function**.',
        'Because it was reached *through* `rex`, Python wraps it in a **bound method** that remembers `rex`. Calling it pushes a frame where `self` names that same object: `rex.speak()` is `Dog.speak(rex)`.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> rex.speak', '<bound method Dog.speak of <__main__.Dog object at 0x10…>>', '>>> rex.speak()', "'Rex says woof'", '>>> Dog.speak(rex)', "'Rex says woof'"] },
      ],
      scene: {
        items: [
          ...dogCls(DOG_ROWS, { highlight: 2 }),
          ...rexObj(),
          rexTag,
          look('bound method', AT_DOG, { color: 'lilac' }),
          frames([MOD, fr('speak()')]),
          frameZ('speak() frame'),
          selfTag('t-self', F1, 'self', 'rex-base'),
        ],
        links: [classLink('rex', 'dog')],
        focus: ['look', 'dog', 'stack', 't-self'],
        timeline: {
          tracks: [
            ...seekAt(linkId('rex', 'dog'), 1600, 'speak?'),
            { target: 'look', do: 'steps', prop: 'text', values: ['rex.speak', 'bound method'], at: 0, dur: 5200 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'lilac'], at: 0, dur: 5200 },
            { target: 'look', do: 'move', path: [L3_START, AT_REX], at: 300, dur: 700 },
            { target: 'rex', do: 'blink', at: 1050, times: 2 },
            { target: 'look', do: 'move', path: [AT_REX, AT_DOG], at: 1600, dur: 900 },
            { target: 'dog', do: 'steps', prop: 'highlight', values: [-1, 2], at: 0, dur: 5000 },
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('speak()')]], at: 0, dur: 7000 },
            { target: 'frame', do: 'show', at: 3600 },
            { target: 't-self', do: 'show', at: 3800 },
          ],
          duration: 7000,
        },
      },
    },

    /* 4 */
    {
      short: 'Assign',
      kind: 'example',
      title: 'Assignment writes to the instance',
      learn: 3,
      body: [
        'Reading searches two tables; **assigning** through an instance never does. `fido.sound = "grr"` simply adds a key to `fido.__dict__`.',
        'Now `fido.sound` is found in the instance and the search stops: the class value is **shadowed** for `fido` only. `rex` still falls through to the class.',
      ],
      blocks: [
        { type: 'code', code: 'fido = Dog("Fido")\nfido.sound = "grr"\n\nprint(fido.speak())   # Fido says grr\nprint(rex.speak())    # Rex says woof\nprint(Dog.sound)      # woof', runnable: false },
      ],
      scene: {
        items: [
          ...dogCls(DOG_ROWS, { highlight: 0 }),
          ...rexObj(),
          rexTag,
          ...instObj('fido', L3_FIDO, 'Dog', [['name', "'Fido'"], ['sound', "'grr'"]], { minRows: 2, highlight: 1 }),
          nameTag('n-fido', TAG_B, 'fido', 'fido-base'),
          look('rex.sound', AT_DOG, { color: 'mint' }),
          { ...look('fido.sound', dock(L3_FIDO), { color: 'mint' }), id: 'look2' },
        ],
        links: [classLink('rex', 'dog'), classLink('fido', 'dog', { labelAt: 0.2 })],
        focus: ['fido', 'look', 'look2', 'dog'],
        timeline: {
          tracks: [
            ...seekAt(linkId('rex', 'dog'), 4100, 'sound?'),
            { target: 'fido', do: 'steps', prop: 'rows', values: [[['name', "'Fido'"]], [['name', "'Fido'"], ['sound', "'grr'"]]], at: 0, dur: 2000 },
            { target: 'fido', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 2000 },
            { target: 'look2', do: 'show', at: 1800 },
            { target: 'look2', do: 'move', path: [[L3_FIDO[0] - 2.4, L3_FIDO[1] + 2.2, 0], dock(L3_FIDO)], at: 1800, dur: 700 },
            { target: 'look2', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 2500, dur: 200 },
            { target: 'look', do: 'show', at: 3000 },
            { target: 'look', do: 'move', path: [L3_START, AT_REX], at: 3000, dur: 600 },
            { target: 'rex', do: 'blink', at: 3650, times: 2 },
            { target: 'look', do: 'move', path: [AT_REX, AT_DOG], at: 4100, dur: 800 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 4900, dur: 200 },
            { target: 'dog', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 9800 },
          ],
          duration: 6600,
        },
      },
    },

    /* 5 */
    {
      short: 'Trap',
      kind: 'problem',
      title: 'The shadowing trap: self.count += 1',
      body: [
        'This class tries to count its dogs. `self.count += 1` means `self.count = self.count + 1`: the **read** falls through to the class and gets `0`, but the **write** goes into the instance.',
        'Each dog ends up with its own `count` of 1, while `Dog.count` stays **0** forever. To change a class attribute, assign through the class: `Dog.count += 1`.',
      ],
      blocks: [
        { type: 'code', code: 'class Dog:\n    count = 0\n\n    def __init__(self, name):\n        self.name = name\n        self.count += 1      # bug: use Dog.count\n\nrex = Dog("Rex")\nprint(rex.count, Dog.count)   # 1 0', highlight: 6 },
      ],
      scene: {
        items: [
          ...dogCls([['count', '0'], ['__init__', '→ function']], { highlight: 0 }),
          ...rexObj([['name', "'Rex'"], ['count', '1']], { highlight: 1 }),
          rexTag,
          look('write 1', AT_REX, { color: 'rose' }),
          { id: 'b-trap', type: 'bubble', at: [L3_CLS[0] + 2.2, L3_CLS[1], 1.6], to: { id: 'dog', row: 0 }, text: 'Dog.count is still 0', offset: [90, -50], size: 13 },
        ],
        links: [classLink('rex', 'dog')],
        focus: ['look', 'rex', 'dog'],
        timeline: {
          tracks: [
            ...seekAt(linkId('rex', 'dog'), 1400, 'count?'),
            { target: 'look', do: 'steps', prop: 'text', values: ['read self.count', '0 + 1', 'write 1'], at: 0, dur: 6000 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'accent', 'rose'], at: 0, dur: 6000 },
            { target: 'look', do: 'move', path: [L3_START, AT_REX], at: 300, dur: 600 },
            { target: 'rex', do: 'blink', at: 950, times: 2 },
            { target: 'look', do: 'move', path: [AT_REX, AT_DOG], at: 1400, dur: 700 },
            { target: 'dog', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 4400 },
            { target: 'look', do: 'move', path: [AT_DOG, AT_REX], at: 4100, dur: 800 },
            { target: 'rex', do: 'steps', prop: 'rows', values: [[['name', "'Rex'"]], [['name', "'Rex'"], ['count', '1']]], at: 0, dur: 9800 },
            { target: 'rex', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 9800 },
            { target: 'b-trap', do: 'show', at: 5300 },
          ],
          duration: 7200,
        },
      },
    },

    /* 6 */
    {
      short: 'Not found',
      kind: 'how',
      title: 'The search ends at object',
      body: [
        'If the class does not have the name either, Python keeps going through the class’s **bases**. Every class ultimately inherits from `object`, so that is the last table searched.',
        'That is why `rex.__str__` works although `Dog` never defined it. A name in none of the tables raises **AttributeError**.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> Dog.__mro__', "(<class '__main__.Dog'>, <class 'object'>)", '>>> rex.age', 'Traceback (most recent call last):', "AttributeError: 'Dog' object has no attribute 'age'"] },
        { type: 'callout', tone: 'info', text: 'The order of classes to search is `Dog.__mro__`. Chapter 10 shows how it grows with inheritance.' },
      ],
      scene: {
        items: [
          ...dogCls(),
          ...rexObj(),
          rexTag,
          ...classObj('objc', OBJ_AT, 'object', [['__init__', '→ slot wrapper'], ['__str__', '→ slot wrapper'], ['__eq__', '→ slot wrapper']], { w: 4 }),
          look('rex.age', cdock(OBJ_AT), { color: 'rose' }),
          { id: 'b-err', type: 'bubble', at: [OBJ_AT[0], OBJ_AT[1], 0.9], text: "AttributeError: 'age'", tone: 'dark', offset: [-70, 110], size: 13 },
        ],
        links: [classLink('rex', 'dog'), { id: 'l-base', from: 'dog-base', to: 'objc-base', kind: 'line', color: 'gray', arrow: true, label: 'built on' }],
        focus: ['look', 'rex', 'dog', 'objc'],
        timeline: {
          tracks: [
            ...seekAt(linkId('rex', 'dog'), 1500, 'age?'),
            ...seekAt('l-base', 2900, 'age?'),
            failAt(linkId('rex', 'dog'), 4300),
            failAt('l-base', 4300),
            { target: 'look', do: 'move', path: [L3_START, AT_REX], at: 300, dur: 600 },
            { target: 'rex', do: 'blink', at: 950, times: 2 },
            { target: 'look', do: 'move', path: [AT_REX, AT_DOG], at: 1500, dur: 700 },
            { target: 'dog', do: 'blink', at: 2250, times: 2 },
            { target: 'look', do: 'move', path: [AT_DOG, cdock(OBJ_AT)], at: 2900, dur: 700 },
            { target: 'objc', do: 'blink', at: 3650, times: 2 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'rose', at: 4300, dur: 200 },
            { target: 'b-err', do: 'show', at: 4500 },
          ],
          duration: 6400,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Attribute lookup, in short',
      body: ['`obj.x` is a search, not a field access. Know the order of the tables and methods, class attributes and shadowing all follow.'],
      blocks: [
        { type: 'checklist', items: ['Each instance has its own `__dict__`; the class has another', 'Reading `obj.x`: instance → class → its bases → `AttributeError`', 'Methods live on the class and are bound to `self` on access', '`obj.x = …` always writes to the instance; it can shadow a class attribute'] },
        { type: 'callout', tone: 'tip', text: 'One exception: a **property** on the class wins even over the instance table. The next lesson shows why.' },
      ],
      scene: {
        items: [...dogCls(), ...rexObj(), rexTag, look('rex.sound', AT_DOG, { color: 'mint' })],
        links: [classLink('rex', 'dog')],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [AT_REX, AT_DOG], at: 800, dur: 900 },
            { target: 'dog', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 3400 },
          ],
          duration: 4800,
        },
      },
    },
  ],
};

/* ═════════════════════════ 4 · Private attributes and properties ═════════════════════════ */

const ACC_W = { w: 4.4 };
// The account's table is wide (`_Account__balance`), so the instance stands a little further right.
const A4 = [5.8, 1];
const STACK_4 = [10.8, -0.2];
const accObj = (rows, extra = {}) => instObj('acc', A4, 'Account', rows, { minRows: 2, ...ACC_W, ...extra });
const accCls = (rows, extra = {}) => classObj('account', CLS, 'Account', rows, { minRows: 2, ...extra });
const accTag = nameTag('n-acc', [9.0, 2.6], 'acc', 'acc-base');
const AT_ACC = dock(A4);
const AT_ACCOUNT = cdock(CLS);
const MANGLED = (v) => [['owner', "'Ada'"], ['_Account__balance', v]];
const PROP_ROWS = [['__init__', '→ function'], ['balance', '→ property']];
const PROP_CODE = 'class Account:\n    def __init__(self, owner, balance):\n        self.owner = owner\n        self.__balance = balance\n\n    @property\n    def balance(self):\n        return self.__balance';

const privateAndProperties = {
  id: 'private-and-properties',
  title: 'Private Attributes and Properties',
  summary:
    'How a class protects its own data in Python: the underscore convention, name mangling for double underscores, and properties that run your code whenever an attribute is read or assigned.',
  minutes: 10,
  learn: [
    'Why objects need to guard their state',
    '_x is a convention; __x is name-mangled',
    '@property runs a getter on attribute access',
    'A setter validates every assignment',
  ],
  steps: [
    /* 1 */
    {
      short: 'Exposed',
      kind: 'problem',
      title: 'Anyone can break an exposed attribute',
      learn: 0,
      body: [
        'An account’s balance should never be negative. But with a plain attribute, any code can write `acc.balance = -500` and the object accepts it.',
        '**Encapsulation** means the object controls its own state: outside code goes through methods, and those methods keep the data **valid**.',
      ],
      blocks: [{ type: 'code', code: 'class Account:\n    def __init__(self, owner, balance):\n        self.owner = owner\n        self.balance = balance\n\nacc = Account("Ada", 100)\nacc.balance = -500     # nothing stops this\nprint(acc.balance)     # -500', highlight: 7 }],
      scene: {
        items: [
          ...accCls([['__init__', '→ function']]),
          ...accObj([['owner', "'Ada'"], ['balance', '-500']], { highlight: 1 }),
          accTag,
          look('acc.balance = -500', AT_ACC, { color: 'rose' }),
          { id: 'b-bad', type: 'bubble', at: [A4[0] + 2.4, A4[1], 1.0], to: { id: 'acc', row: 1 }, text: 'invalid state', tone: 'dark', offset: [90, -60], size: 13 },
        ],
        links: [classLink('acc', 'account')],
        focus: ['acc', 'look'],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [START, AT_ACC], at: 300, dur: 900 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'rose', at: 1300, dur: 200 },
            { target: 'acc', do: 'steps', prop: 'rows', values: [[['owner', "'Ada'"], ['balance', '100']], [['owner', "'Ada'"], ['balance', '-500']]], at: 0, dur: 2600 },
            { target: 'acc', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 2600 },
            { target: 'b-bad', do: 'show', at: 2200 },
          ],
          duration: 4800,
        },
      },
    },

    /* 2 */
    {
      short: '_x',
      kind: 'concept',
      title: 'One underscore: internal by convention',
      learn: 1,
      body: [
        'Python has no `private` keyword. A name starting with **one underscore**, like `_balance`, tells other programmers: this is internal, do not touch it from outside.',
        'It is only a **convention**. `acc._balance` still works, but editors and linters warn, and readers know they are relying on internals.',
      ],
      blocks: [
        { type: 'code', code: 'class Account:\n    def __init__(self, owner, balance):\n        self.owner = owner\n        self._balance = balance\n\nacc = Account("Ada", 100)\nprint(acc._balance)    # 100, but you were warned', highlight: 4 },
      ],
      scene: {
        items: [
          ...accCls([['__init__', '→ function']]),
          ...accObj([['owner', "'Ada'"], ['_balance', '100']], { highlight: 1 }),
          accTag,
          { id: 'fence', type: 'zone', at: [A4[0] + 0.2, A4[1] + 0.6], w: 6.8, d: 3.9, label: 'internal', color: 'accent' },
          look('acc._balance', AT_ACC, { color: 'mint' }),
        ],
        links: [classLink('acc', 'account')],
        focus: ['acc', 'look', 'fence'],
        timeline: {
          tracks: [
            { target: 'fence', do: 'show', at: 200 },
            { target: 'look', do: 'move', path: [START, AT_ACC], at: 1200, dur: 1000 },
            { target: 'fence', do: 'blink', at: 1800, times: 1 },
            { target: 'acc', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 4600 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 2300, dur: 200 },
          ],
          duration: 4800,
        },
      },
    },

    /* 3 */
    {
      short: '__x',
      kind: 'how',
      title: 'Two underscores: name mangling',
      learn: 1,
      body: [
        'Inside a class body, a name like `self.__balance` is **rewritten** when the code is compiled: it becomes `self._Account__balance`. That is the key stored in `__dict__`.',
        'Outside the class, `acc.__balance` is not rewritten, so the lookup misses everywhere: **AttributeError**. It is not a lock (`acc._Account__balance` works); it prevents accidental clashes, e.g. with subclasses.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> acc.__dict__', "{'owner': 'Ada', '_Account__balance': 100}", '>>> acc.__balance', 'Traceback (most recent call last):', "AttributeError: 'Account' object has no attribute '__balance'"] },
      ],
      scene: {
        items: [
          ...accCls([['__init__', '→ function']], { highlight: 0 }),
          ...accObj(MANGLED('100'), { highlight: 1 }),
          accTag,
          look('acc.__balance', AT_ACCOUNT, { color: 'rose' }),
          { ...look('_Account__balance', [AT_ACC[0] - 1.4, AT_ACC[1] + 0.6, 0]), id: 'mang' },
          { id: 'b-err', type: 'bubble', at: [CLS[0] - 1.2, CLS[1] + 1.9, 0.2], text: "AttributeError: '__balance'", tone: 'dark', offset: [-40, 90], size: 13 },
        ],
        links: [classLink('acc', 'account')],
        focus: ['mang', 'acc', 'look'],
        timeline: {
          tracks: [
            ...seekAt(linkId('acc', 'account'), 3900, '__balance?'),
            failAt(linkId('acc', 'account'), 5200),
            { target: 'mang', do: 'steps', prop: 'text', values: ['self.__balance', '_Account__balance'], at: 0, dur: 2000 },
            { target: 'mang', do: 'move', path: [AT_ACCOUNT, [AT_ACC[0] - 1.4, AT_ACC[1] + 0.6, 0]], at: 1200, dur: 900 },
            { target: 'acc', do: 'steps', prop: 'rows', values: [[['owner', "'Ada'"]], MANGLED('100')], at: 0, dur: 4400 },
            { target: 'acc', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 4400 },
            { target: 'look', do: 'show', at: 2800 },
            { target: 'look', do: 'move', path: [START, AT_ACC], at: 2800, dur: 600 },
            { target: 'acc', do: 'blink', at: 3450, times: 2 },
            { target: 'look', do: 'move', path: [AT_ACC, AT_ACCOUNT], at: 3900, dur: 800 },
            { target: 'account', do: 'blink', at: 4750, times: 2 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'rose', at: 5200, dur: 200 },
            { target: 'b-err', do: 'show', at: 5300 },
          ],
          duration: 7200,
        },
      },
    },

    /* 4 */
    {
      short: 'Getter',
      kind: 'how',
      title: '@property: a method read like an attribute',
      learn: 2,
      body: [
        'To let others **read** the balance but not set it, expose a **property**. `@property` turns the method `balance` into an object stored in the class.',
        'Now `acc.balance` (no parentheses) finds that property on the class, and Python **calls the getter** with `self = acc`. Assigning `acc.balance = 5` fails: this property has no setter.',
      ],
      blocks: [
        { type: 'code', code: PROP_CODE, highlight: [6, 7, 8] },
        { type: 'terminal', lines: ['>>> acc.balance', '100', '>>> acc.balance = 5', "AttributeError: property 'balance' of 'Account' object has no setter"] },
      ],
      scene: {
        items: [
          ...accCls(PROP_ROWS, { highlight: 1 }),
          ...accObj(MANGLED('100'), { highlight: 1 }),
          accTag,
          frames([MOD, fr('balance()')], STACK_4),
          frameZ('balance() frame'),
          selfTag('t-self', F1, 'self', 'acc-base'),
          look('100', AT_ACCOUNT, { color: 'mint' }),
        ],
        links: [classLink('acc', 'account')],
        focus: ['look', 'account', 'stack', 't-self'],
        timeline: {
          tracks: [
            ...seekAt(linkId('acc', 'account'), 300, 'balance?'),
            { target: 'look', do: 'steps', prop: 'text', values: ['acc.balance', 'getter()', '100'], at: 0, dur: 6000 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'lilac', 'mint'], at: 0, dur: 6000 },
            { target: 'look', do: 'move', path: [START, AT_ACCOUNT], at: 300, dur: 1100 },
            { target: 'account', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 3000 },
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('balance()')]], at: 0, dur: 4400 },
            { target: 'frame', do: 'show', at: 2200 },
            { target: 't-self', do: 'show', at: 2400 },
            { target: 'acc', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 6000 },
          ],
          duration: 6600,
        },
      },
    },

    /* 5 */
    {
      short: 'Setter',
      kind: 'example',
      title: 'A setter that validates',
      learn: 3,
      body: [
        'Add a **setter** with `@balance.setter`. From now on every assignment `acc.balance = value` runs your method instead of writing to `__dict__`.',
        'The setter checks the value and raises **ValueError** for a negative one. Outside code keeps the simple attribute syntax, and the object can no longer be put into an invalid state.',
      ],
      blocks: [
        { type: 'code', code: 'class Account:\n    # __init__ and the getter as before\n\n    @balance.setter\n    def balance(self, value):\n        if value < 0:\n            raise ValueError("balance cannot be negative")\n        self.__balance = value', highlight: [6, 7], runnable: false },
        { type: 'terminal', lines: ['>>> acc.balance = 50', '>>> acc.balance', '50', '>>> acc.balance = -5', 'ValueError: balance cannot be negative'] },
      ],
      scene: {
        items: [
          ...accCls(PROP_ROWS, { highlight: 1 }),
          ...accObj(MANGLED('50'), { highlight: 1 }),
          accTag,
          frames([MOD], STACK_4),
          look('ValueError', AT_ACCOUNT, { color: 'rose' }),
        ],
        links: [classLink('acc', 'account')],
        focus: ['look', 'account', 'acc'],
        timeline: {
          tracks: [
            ...seekAt(linkId('acc', 'account'), 300, 'balance ='),
            { target: 'look', do: 'steps', prop: 'text', values: ['acc.balance = 50', 'acc.balance = 50', 'acc.balance = -5', 'ValueError'], at: 0, dur: 8000 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'mint', 'accent', 'rose'], at: 0, dur: 8000 },
            { target: 'look', do: 'move', path: [START, AT_ACCOUNT], at: 300, dur: 900 },
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('balance() setter')], [MOD], [MOD, fr('balance() setter')], [MOD]], at: 900, dur: 7000 },
            { target: 'acc', do: 'steps', prop: 'rows', values: [MANGLED('100'), MANGLED('50')], at: 0, dur: 4400 },
            { target: 'acc', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 4400 },
            { target: 'look', do: 'move', path: [AT_ACCOUNT, START], at: 3700, dur: 300 },
            { target: 'look', do: 'move', path: [START, AT_ACCOUNT], at: 4300, dur: 900 },
            { target: 'acc', do: 'pulse', at: 7000 },
          ],
          duration: 8800,
        },
      },
    },

    /* 6 */
    {
      short: 'Priority',
      kind: 'depth',
      title: 'Properties win over the instance table',
      body: [
        'This refines the lookup rule of the previous lesson. Before reading the instance’s `__dict__`, Python checks whether the class defines the name as a **property** (more generally, a *data descriptor*).',
        'If so, the property wins. Even a `balance` key planted directly in `acc.__dict__` is ignored: `acc.balance` still runs the getter.',
      ],
      blocks: [
        { type: 'sequence', items: ['Property on the class? → call it', 'Key in the instance `__dict__`? → use it', 'Other attribute on the class (method, class attribute)? → use it', 'Otherwise → `AttributeError`'] },
        { type: 'terminal', lines: [">>> acc.__dict__['balance'] = 7", '>>> acc.balance', '50'] },
      ],
      scene: {
        items: [
          ...accCls(PROP_ROWS, { highlight: 1 }),
          ...accObj([...MANGLED('50'), ['balance', '7']], { highlight: 2, minRows: 3 }),
          accTag,
          look('50', AT_ACCOUNT, { color: 'mint' }),
          { id: 'b-skip', type: 'bubble', at: [A4[0] + 2.4, A4[1], 1.0], to: { id: 'acc', row: 2 }, text: 'never consulted', offset: [80, 50], size: 13 },
        ],
        links: [classLink('acc', 'account')],
        focus: ['look', 'account', 'acc'],
        timeline: {
          tracks: [
            ...seekAt(linkId('acc', 'account'), 1400, 'balance?'),
            { target: 'acc', do: 'steps', prop: 'rows', values: [MANGLED('50'), [...MANGLED('50'), ['balance', '7']]], at: 0, dur: 1800 },
            { target: 'look', do: 'steps', prop: 'text', values: ['acc.balance', '50'], at: 0, dur: 5000 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'mint'], at: 0, dur: 5000 },
            { target: 'look', do: 'move', path: [START, AT_ACCOUNT], at: 1400, dur: 1100 },
            { target: 'account', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 5000 },
            { target: 'b-skip', do: 'show', at: 3000 },
          ],
          duration: 6000,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Guarding an object’s data, in short',
      body: ['Python trusts programmers, so privacy is a matter of naming. Properties add real control where it matters: every read or write goes through your code.'],
      blocks: [
        { type: 'checklist', items: ['Encapsulation: the object keeps its own state valid', '`_x`: internal by convention, not enforced', '`__x`: mangled to `_Class__x` inside the class body', '`@property`: reading `obj.x` calls the getter', '`@x.setter`: every assignment is validated'] },
      ],
      scene: {
        items: [...accCls(PROP_ROWS), ...accObj(MANGLED('50')), accTag, look('acc.balance', AT_ACCOUNT, { color: 'mint' })],
        links: [classLink('acc', 'account')],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [START, AT_ACCOUNT], at: 600, dur: 1000 },
            { target: 'account', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 3400 },
            { target: 'acc', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 5000 },
          ],
          duration: 5000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 5 · Class attributes and class methods ═════════════════════════ */

const SAV_CODE = 'class SavingsAccount:\n    rate = 0.03          # class attribute\n\n    def __init__(self, owner, balance):\n        self.owner = owner\n        self.balance = balance\n\n    def add_interest(self):\n        self.balance += self.balance * self.rate';
const savCls = (rows, extra = {}) => classObj('sav', CLS, 'SavingsAccount', rows, { w: 4.4, minRows: 3, ...extra });
const a1Obj = (extra = {}) => instObj('a1', A, 'SavingsAccount', [['owner', "'Ada'"], ['balance', '100']], { w: 4, ...extra });
const a2Obj = (extra = {}) => instObj('a2', B, 'SavingsAccount', [['owner', "'Bo'"], ['balance', '200']], { w: 4, ...extra });
const a1Tag = nameTag('n-a1', TAG_A, 'a1', 'a1-base');
const a2Tag = nameTag('n-a2', TAG_B, 'a2', 'a2-base');
const AT_SAV_L = cdock(CLS, -1.4);
const AT_SAV_R = cdock(CLS, 1.6);
const START_B = [B[0] - 1.6, B[1] + 4, 0];
const rateRows = (r) => [['rate', r], ['__init__', '→ function'], ['add_interest', '→ function']];
const KINDS = [['add_interest', '→ function'], ['from_text', '→ classmethod'], ['valid_rate', '→ staticmethod']];

const classAttributes = {
  id: 'class-attributes',
  title: 'Class Attributes and Class Methods',
  summary:
    'Some data belongs to the class as a whole, not to any single object: a shared rate, a running count. Store it on the class object, and meet the two other kinds of method: @classmethod and @staticmethod.',
  minutes: 10,
  learn: [
    'A class attribute is stored once, on the class',
    'Change it through the class name',
    '@classmethod receives the class as cls',
    '@staticmethod receives nothing automatically',
  ],
  steps: [
    /* 1 */
    {
      short: 'Shared',
      kind: 'concept',
      title: 'A class attribute is stored once',
      learn: 0,
      body: [
        'A name assigned directly in the class body, like `rate = 0.03`, is a **class attribute**. It lives in the class object’s table, exactly **once**.',
        'Every instance reaches it by the usual lookup: `a1.rate` and `a2.rate` both miss in the instance and find the same value on the class.',
      ],
      blocks: [
        { type: 'code', title: 'savings.py', code: SAV_CODE, highlight: 2 },
        { type: 'terminal', lines: ['>>> a1 = SavingsAccount("Ada", 100)', '>>> a2 = SavingsAccount("Bo", 200)', '>>> a1.rate, a2.rate, SavingsAccount.rate', '(0.03, 0.03, 0.03)'] },
      ],
      scene: {
        items: [
          ...savCls(rateRows('0.03'), { highlight: 0 }),
          ...a1Obj(), a1Tag, ...a2Obj(), a2Tag,
          look('a1.rate', AT_SAV_L, { color: 'mint' }),
          { ...look('a2.rate', AT_SAV_R, { color: 'mint' }), id: 'look2' },
        ],
        links: [classLink('a1', 'sav'), classLink('a2', 'sav')],
        focus: ['sav', 'look', 'look2'],
        timeline: {
          tracks: [
            ...seekAt(linkId('a1', 'sav'), 1500, 'rate?'),
            ...seekAt(linkId('a2', 'sav'), 3200, 'rate?'),
            { target: 'look', do: 'move', path: [START, dock(A)], at: 300, dur: 600 },
            { target: 'a1', do: 'blink', at: 950, times: 2 },
            { target: 'look', do: 'move', path: [dock(A), AT_SAV_L], at: 1500, dur: 800 },
            { target: 'look', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 2300, dur: 200 },
            { target: 'look2', do: 'move', path: [START_B, dock(B)], at: 2000, dur: 600 },
            { target: 'a2', do: 'blink', at: 2650, times: 2 },
            { target: 'look2', do: 'move', path: [dock(B), AT_SAV_R], at: 3200, dur: 800 },
            { target: 'look2', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 4000, dur: 200 },
            { target: 'sav', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 4600 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 */
    {
      short: 'Change',
      kind: 'example',
      title: 'Change it once, every instance sees it',
      learn: 1,
      body: [
        'Assign through the **class name**: `SavingsAccount.rate = 0.05` replaces the value in the class table. No instance is touched, yet all of them now read 0.05.',
        'Assigning through an instance instead, `a1.rate = 0.05`, would create a new key in `a1`’s own table and shadow the class value for `a1` only.',
      ],
      blocks: [
        { type: 'code', code: 'SavingsAccount.rate = 0.05\nprint(a1.rate, a2.rate)   # 0.05 0.05\n\na1.add_interest()\nprint(a1.balance)         # 105.0', runnable: false },
      ],
      scene: {
        items: [
          ...savCls(rateRows('0.05'), { highlight: 0 }),
          ...a1Obj(), a1Tag, ...a2Obj(), a2Tag,
        ],
        links: [classLink('a1', 'sav'), classLink('a2', 'sav')],
        focus: ['sav', 'a1', 'a2'],
        timeline: {
          tracks: [
            ...seekAt(linkId('a1', 'sav'), 3600, 'rate → 0.05'),
            ...seekAt(linkId('a2', 'sav'), 3800, 'rate → 0.05'),
            { target: 'sav', do: 'steps', prop: 'rows', values: [rateRows('0.03'), rateRows('0.05')], at: 0, dur: 2600 },
            { target: 'sav', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 2600 },
            { target: 'a1', do: 'pulse', at: 3600 },
            { target: 'a2', do: 'pulse', at: 3800 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 */
    {
      short: 'Counter',
      kind: 'example',
      title: 'Counting instances on the class',
      learn: 1,
      body: [
        'A class attribute is the natural home for data about **all** instances, such as how many have been created. `__init__` increments it through the class name.',
        'Each new account bumps the one shared counter. Writing `self.opened += 1` here would be the shadowing trap from the previous lesson: each object would get its own count.',
      ],
      blocks: [
        { type: 'code', code: 'class SavingsAccount:\n    rate = 0.05\n    opened = 0\n\n    def __init__(self, owner, balance):\n        self.owner = owner\n        self.balance = balance\n        SavingsAccount.opened += 1\n\na1 = SavingsAccount("Ada", 100)\na2 = SavingsAccount("Bo", 200)\nprint(SavingsAccount.opened)   # 2', highlight: 8 },
      ],
      scene: {
        items: [
          ...savCls([['rate', '0.05'], ['opened', '2'], ['__init__', '→ function']], { highlight: 1 }),
          ...a1Obj(), a1Tag, ...a2Obj(), a2Tag,
        ],
        links: [classLink('a1', 'sav'), classLink('a2', 'sav')],
        focus: ['sav', 'a1', 'a2'],
        timeline: {
          tracks: [
            { target: 'sav', do: 'steps', prop: 'rows', values: [0, 0, 1, 1, 2].map((n) => [['rate', '0.05'], ['opened', String(n)], ['__init__', '→ function']]), at: 0, dur: 5000 },
            { target: 'sav', do: 'steps', prop: 'highlight', values: [-1, -1, 1, 1, 1], at: 0, dur: 5000 },
            { target: 'a1', do: 'show', at: 1100 },
            { target: 'a1-base', do: 'show', at: 1100 },
            { target: 'n-a1', do: 'show', at: 1300 },
            { target: 'a2', do: 'show', at: 3100 },
            { target: 'a2-base', do: 'show', at: 3100 },
            { target: 'n-a2', do: 'show', at: 3300 },
            { target: 'sav', do: 'pulse', at: 2000 },
            { target: 'sav', do: 'pulse', at: 4000 },
          ],
          duration: 6000,
        },
      },
    },

    /* 4 */
    {
      short: 'classmethod',
      kind: 'how',
      title: '@classmethod receives the class',
      learn: 2,
      body: [
        'A method decorated with `@classmethod` gets the **class object** as its first argument, named `cls` by convention, instead of an instance.',
        'A typical use is an alternative constructor. `from_text` parses a string and calls `cls(...)`, which creates and returns a new instance.',
      ],
      blocks: [
        { type: 'code', code: 'class SavingsAccount:\n    # ... as before\n\n    @classmethod\n    def from_text(cls, text):\n        owner, balance = text.split(";")\n        return cls(owner, float(balance))\n\na3 = SavingsAccount.from_text("Cy;300")\nprint(a3.owner, a3.balance)   # Cy 300.0', highlight: [4, 5, 7], runnable: false },
      ],
      scene: {
        items: [
          ...savCls([['rate', '0.05'], ['opened', '3'], ['from_text', '→ classmethod']], { highlight: 2 }),
          ...a1Obj(), a1Tag,
          ...instObj('a3', B, 'SavingsAccount', [['owner', "'Cy'"], ['balance', '300.0']], { w: 4 }),
          nameTag('n-a3', TAG_B, 'a3', 'a3-base'),
          frames([MOD, fr('from_text()')], STACK_TL),
          frameZ('from_text() frame'),
          selfTag('t-cls', F1, 'cls', 'sav-base'),
        ],
        links: [classLink('a1', 'sav'), classLink('a3', 'sav')],
        focus: ['t-cls', 'sav', 'stack', 'a3'],
        timeline: {
          tracks: [
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('from_text()')]], at: 0, dur: 2600 },
            { target: 'sav', do: 'steps', prop: 'highlight', values: [-1, 2], at: 0, dur: 2000 },
            { target: 'frame', do: 'show', at: 1300 },
            { target: 't-cls', do: 'show', at: 1500 },
            { target: 't-cls', do: 'pulse', at: 2200 },
            { target: 'a3', do: 'show', at: 3000 },
            { target: 'a3-base', do: 'show', at: 3000 },
            { target: 'sav', do: 'steps', prop: 'rows', values: [[['rate', '0.05'], ['opened', '2'], ['from_text', '→ classmethod']], [['rate', '0.05'], ['opened', '3'], ['from_text', '→ classmethod']]], at: 0, dur: 6400 },
            { target: 'n-a3', do: 'show', at: 4400 },
          ],
          duration: 6400,
        },
      },
    },

    /* 5 */
    {
      short: 'staticmethod',
      kind: 'how',
      title: '@staticmethod receives nothing extra',
      learn: 3,
      body: [
        'A `@staticmethod` is a plain function that lives in the class’s namespace. Python passes it neither the instance nor the class: only the arguments you write.',
        'Use it for a helper that belongs with the class but needs no object data, such as checking whether a rate is acceptable.',
      ],
      blocks: [
        { type: 'code', code: 'class SavingsAccount:\n    # ... as before\n\n    @staticmethod\n    def valid_rate(rate):\n        return 0 <= rate <= 0.2\n\nprint(SavingsAccount.valid_rate(0.05))   # True\nprint(a1.valid_rate(0.5))                # False', highlight: [4, 5, 6], runnable: false },
      ],
      scene: {
        items: [
          ...savCls([['rate', '0.05'], ['opened', '3'], ['valid_rate', '→ staticmethod']], { highlight: 2 }),
          ...a1Obj(), a1Tag,
          frames([MOD, fr('valid_rate()')], STACK_TL),
          frameZ('valid_rate() frame'),
          resBox('rv', '0.05', [3.2, 5.2], 'mint'),
          nameTag('t-rate', F1, 'rate', 'rv'),
          resBox('res', 'True', [5.6, 5.4], 'mint', { title: 'returns' }),
          { id: 'b-none', type: 'bubble', at: [FRAME[0] - 1.6, FRAME[1], 0.2], text: 'no self, no cls', offset: [-120, 20], size: 13 },
        ],
        links: [classLink('a1', 'sav')],
        focus: ['frame', 't-rate', 'rv', 'sav', 'res'],
        timeline: {
          tracks: [
            { target: 'stack', do: 'steps', prop: 'layers', values: [[MOD], [MOD, fr('valid_rate()')]], at: 0, dur: 1600 },
            { target: 'sav', do: 'steps', prop: 'highlight', values: [-1, 2], at: 0, dur: 1200 },
            { target: 'frame', do: 'show', at: 700 },
            { target: 'rv', do: 'show', at: 900 },
            { target: 't-rate', do: 'show', at: 1100 },
            { target: 'b-none', do: 'show', at: 1800 },
            { target: 'res', do: 'show', at: 3000 },
            { target: 'res', do: 'pulse', at: 3400 },
          ],
          duration: 5200,
        },
      },
    },

    /* 6 */
    {
      short: 'Which one?',
      kind: 'tradeoff',
      title: 'Which kind of method?',
      body: [
        'All three live in the class table. They differ only in what Python passes automatically as the first argument.',
        'Need the object’s data? An **instance method**. Need the class, e.g. to create instances or read class attributes? A **class method**. Need neither? A **static method**, or simply a module-level function.',
      ],
      blocks: [
        { type: 'table', head: ['Kind', 'First argument', 'Typical use'], rows: [['instance method', '`self`: the instance', 'read or change one object'], ['`@classmethod`', '`cls`: the class', 'alternative constructors'], ['`@staticmethod`', 'nothing', 'helpers that need no object']] },
      ],
      scene: {
        items: [
          ...savCls(KINDS, { highlight: 2 }),
          ...a1Obj(), a1Tag,
          selfTag('t-self', [3.2, 5.4], 'self', 'a1-base', { note: 'add_interest()' }),
          selfTag('t-cls', [-1.6, 4.4], 'cls', 'sav-base', { note: 'from_text()' }),
          { id: 'b-none', type: 'bubble', at: [CLS[0], CLS[1] - 0.75, 2.2], to: { id: 'sav', row: 2 }, text: 'valid_rate(): nothing passed', offset: [110, -40], size: 13 },
        ],
        links: [classLink('a1', 'sav')],
        focus: ['sav', 't-self', 't-cls'],
        timeline: {
          tracks: [
            { target: 'sav', do: 'steps', prop: 'highlight', values: [0, 1, 2], at: 0, dur: 4500 },
            { target: 't-self', do: 'show', at: 300 },
            { target: 't-cls', do: 'show', at: 1800 },
            { target: 'b-none', do: 'show', at: 3300 },
          ],
          duration: 5600,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Class-level data and methods, in short',
      body: ['The class is an object too, with its own table. Put shared data there, and pick the kind of method by what it needs to see.'],
      blocks: [
        { type: 'checklist', items: ['Class attributes are stored once, on the class object', 'Instances read them through the normal lookup', 'Change them through the class name, never through `self`', '`@classmethod` gets `cls`; `@staticmethod` gets nothing extra'] },
      ],
      scene: {
        items: [
          ...savCls(rateRows('0.05')),
          ...a1Obj(), a1Tag, ...a2Obj(), a2Tag,
          look('a1.rate', AT_SAV_L, { color: 'mint' }),
          { ...look('a2.rate', AT_SAV_R, { color: 'mint' }), id: 'look2' },
        ],
        links: [classLink('a1', 'sav', { labelAt: 0.6, labelOffset: [0, 34] }), classLink('a2', 'sav')],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [dock(A), AT_SAV_L], at: 600, dur: 800 },
            { target: 'look2', do: 'move', path: [dock(B), AT_SAV_R], at: 900, dur: 800 },
            { target: 'sav', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 3400 },
          ],
          duration: 4800,
        },
      },
    },
  ],
};

export default {
  id: 'deeper-oop',
  number: 9,
  title: 'Deeper OOP',
  icon: 'layers',
  summary: 'Objects as arguments and inside objects, attribute lookup, properties, and class-level data and methods.',
  source: 'MOOC.fi parts 9–10',
  lessons: [objectsAsArguments, composition, attributeLookup, privateAndProperties, classAttributes],
};
