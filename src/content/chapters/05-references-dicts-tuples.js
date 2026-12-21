// Chapter 05 — References, Dicts & Tuples. Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE2.md.
// Adapted from MOOC.fi programming-26, part 5 (CC BY-NC-SA 4.0), rewritten. Lessons 5 and 7 go beyond the
// source. Every output and error message below was checked against CPython 3.12.

import { walk } from '../../scene/recipes.js';

/* ════════════════════════ shared helpers ════════════════════════ */

// Names are sky tags; heap objects are boxes / cells; a list's slots hold references (arrows).
const tag = (id, at, name, to, extra = {}) => ({ id, type: 'tag', at, name, to, color: 'sky', ...extra });
const ref = (id, from, to, extra = {}) => ({ id, from, to, kind: 'line', arrow: true, color: 'sky', ...extra });
const DOT = '•';

/* ════════════════════════ 1. nested-lists ════════════════════════ */

// The matrix: an outer list drawn as a column of slots (one per row), each slot pointing at a row list.
const NX = -1.4; // outer column x
const RX = 2.6; // row lists centre x (cells at RX-1 … RX+1)
const RY = [-2, 0, 2]; // y of row r
const MAT = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']];
const outerSlot = (r, extra = {}) => ({ id: `o${r}`, type: 'cells', at: [NX, RY[r]], values: [DOT], indices: [String(r)], cellW: 0.9, color: 'sky', ...extra });
const rowList = (r, values = MAT[r], extra = {}) => ({ id: `r${r}`, type: 'cells', at: [RX, RY[r]], values, cellW: 0.9, color: 'paper', ...extra });
const outerZone = { id: 'outer', type: 'zone', at: [NX, 0.6], w: 1.7, d: 7.2, label: 'outer list', color: 'sky' };
const rowRefs = (targets = [0, 1, 2]) => targets.map((t, r) => ref(`l${r}`, { id: `o${r}`, cell: 0 }, `r${t}`, { id: `l${r}` }));
const mTag = (extra = {}) => tag('n-m', [NX - 2.4, 2.6], 'm', 'outer', extra);
const matrix = (extra = {}) => [outerZone, outerSlot(0), outerSlot(1), outerSlot(2), rowList(0), rowList(1), rowList(2), mTag(extra)];
const exprPanel = (text, extra = {}) => ({ id: 'expr', type: 'code', at: [RX + 2.4, -4.2], title: 'expression', lines: [text], lineNumbers: false, w: 3.6, ...extra });
const cellAnchors = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => ({ id: `r${r}`, cell: c })));

const nestedLists = {
  id: 'nested-lists',
  title: 'Lists inside Lists',
  summary:
    'A list can hold other lists. A matrix is a list of row lists: reach an element in two hops, and walk it row by row with nested loops.',
  minutes: 8,
  learn: [
    'A list item can itself be a list',
    '`m[r][c]` follows two references',
    'Nested loops visit every element',
    'Repeating one row list shares it',
  ],
  steps: [
    /* 1 */
    {
      short: 'Rows',
      kind: 'concept',
      title: 'A matrix is a list of rows',
      learn: 0,
      body: [
        'A list can hold any object, including **other lists**. A table of numbers, or **matrix**, becomes a list whose items are its rows.',
        'Look closely: the outer list does not contain the rows. Each of its slots holds a **reference** to a row list stored elsewhere. Here there are four lists in total.',
      ],
      blocks: [
        { type: 'code', title: 'matrix.py', code: 'm = [[1, 2, 3],\n     [4, 5, 6],\n     [7, 8, 9]]\nprint(len(m))      # 3 rows\nprint(m[1])        # [4, 5, 6]' },
      ],
      scene: {
        items: matrix(),
        links: rowRefs(),
        focus: ['outer', 'o0', 'o1', 'o2', 'r0', 'r1', 'r2'],
        timeline: {
          tracks: [
            { target: 'outer', do: 'pulse', at: 200 },
            { target: 'r0', do: 'show', at: 600 },
            { target: 'l0', do: 'show', at: 600 },
            { target: 'r1', do: 'show', at: 1300 },
            { target: 'l1', do: 'show', at: 1300 },
            { target: 'r2', do: 'show', at: 2000 },
            { target: 'l2', do: 'show', at: 2000 },
            { target: 'n-m', do: 'pulse', at: 2900 },
          ],
          duration: 4800,
        },
      },
    },

    /* 2 */
    {
      short: 'Two hops',
      kind: 'how',
      title: 'm[r][c] follows two references',
      learn: 1,
      body: [
        'Python reads `m[1][2]` from left to right. **First hop:** `m[1]` follows slot 1 of the outer list and gives back the row list `[4, 5, 6]`.',
        '**Second hop:** `[2]` indexes that row and gives `6`. The first index picks the **row**, the second the **column**.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> m[1]', '[4, 5, 6]', '>>> m[1][2]', '6', '>>> m[0][1]', '2'] },
      ],
      scene: {
        items: [
          ...matrix(),
          exprPanel('m[1][2]', { lines: ['m[1][2]', 'm[1]           # [4, 5, 6]', '[4, 5, 6][2]   # 6'], w: 4.6 }),
          { id: 'hop', type: 'chip', at: [NX, RY[1], 0.4], text: 'm[1]', color: 'sky', size: 'sm', upright: true },
          { id: 'res', type: 'chip', at: [RX + 2.6, RY[1] + 0.5, 0], text: 'm[1][2] → 6', color: 'mint', upright: true },
        ],
        links: rowRefs(),
        focus: ['o1', 'r1', 'expr', 'res'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'lines', values: [['m[1][2]'], ['m[1][2]', 'm[1]           # [4, 5, 6]'], ['m[1][2]', 'm[1]           # [4, 5, 6]', '[4, 5, 6][2]   # 6']], at: 300, dur: 3600 },
            { target: 'o1', do: 'steps', prop: 'highlight', values: [-1, 0, -1], at: 300, dur: 3600 },
            { target: 'hop', do: 'show', at: 1400 },
            { target: 'hop', do: 'move', path: [[NX, RY[1], 0.4], [RX - 1, RY[1], 0.4]], at: 1400, dur: 900 },
            { target: 'hop', do: 'hide', at: 2300, dur: 200 },
            { target: 'r1', do: 'steps', prop: 'highlight', values: [-1, 2], at: 300, dur: 5000 },
            { target: 'res', do: 'show', at: 3000 },
            { target: 'res', do: 'move', path: [{ id: 'r1', cell: 2 }, [RX + 2.6, RY[1] + 0.5, 0]], at: 3000, dur: 600, ease: 'out' },
          ],
          duration: 5600,
        },
      },
    },

    /* 3 */
    {
      short: 'Write',
      kind: 'example',
      title: 'Assigning changes one row list',
      body: [
        '`m[1][0] = 10` makes the same two hops, then **replaces** item 0 of the row list. Only that row object changes.',
        'The outer list is untouched: its slots still refer to the same three row lists. It is the row that was mutated.',
      ],
      blocks: [
        { type: 'code', title: 'matrix.py', code: 'm = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nm[1][0] = 10\nprint(m)', highlight: 2 },
        { type: 'output', text: '[[1, 2, 3], [10, 5, 6], [7, 8, 9]]' },
      ],
      scene: {
        items: [
          ...matrix().map((it) => (it.id === 'r1' ? rowList(1, ['10', '5', '6'], { highlight: 0 }) : it)),
          exprPanel('m[1][0] = 10'),
          { id: 'new', type: 'chip', at: [RX - 1, RY[1], 2.2], text: '10', color: 'mint', size: 'md' },
        ],
        links: rowRefs(),
        focus: ['o1', 'r1', 'expr'],
        timeline: {
          tracks: [
            { target: 'o1', do: 'steps', prop: 'highlight', values: [-1, 0, -1], at: 300, dur: 2400 },
            { target: 'new', do: 'show', at: 1100 },
            { target: 'new', do: 'move', path: [[RX - 1, RY[1], 2.2], [RX - 1, RY[1], 0.4]], at: 1100, dur: 800, ease: 'in' },
            { target: 'new', do: 'hide', at: 1900, dur: 150 },
            { target: 'r1', do: 'steps', prop: 'values', values: [['4', '5', '6'], ['10', '5', '6']], at: 0, dur: 3800 },
            { target: 'r1', do: 'pulse', at: 2000 },
          ],
          duration: 5000,
        },
      },
    },

    /* 4 */
    {
      short: 'Row loop',
      kind: 'how',
      title: 'A for loop hands you one row at a time',
      body: [
        '`for row in m:` walks the outer list. Each pass binds `row` to the **next row list**, the same object the outer slot refers to, not a copy.',
        'So `print(row)` prints a whole row, and `row[0]` is the first element of that row.',
      ],
      blocks: [
        { type: 'code', title: 'rows.py', code: 'm = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nfor row in m:\n    print(row)', highlight: [2, 3] },
        { type: 'terminal', title: 'Output', lines: ['[1, 2, 3]', '[4, 5, 6]', '[7, 8, 9]'] },
      ],
      scene: {
        items: [
          ...matrix(),
          tag('n-row', [RX + 3.6, 2.4], 'row', 'r2', { color: 'accent' }),
          { id: 'term', type: 'screen', at: [RX + 4.4, -3.4], w: 3.2, rows: 3, title: 'Output', lines: ['[1, 2, 3]', '[4, 5, 6]', '[7, 8, 9]'] },
        ],
        links: rowRefs(),
        focus: ['n-row', 'term', 'r0', 'r1', 'r2'],
        timeline: {
          tracks: [
            { target: 'n-row', do: 'steps', prop: 'to', values: ['r0', 'r1', 'r2'], at: 300, dur: 4200 },
            { target: 'outer', do: 'pulse', at: 200 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['[1, 2, 3]'], ['[1, 2, 3]', '[4, 5, 6]'], ['[1, 2, 3]', '[4, 5, 6]', '[7, 8, 9]']], at: 300, dur: 4200 },
            { target: 'o0', do: 'steps', prop: 'highlight', values: [0, -1], at: 300, dur: 2800 },
            { target: 'o1', do: 'steps', prop: 'highlight', values: [-1, 0, -1], at: 300, dur: 4200 },
            { target: 'o2', do: 'steps', prop: 'highlight', values: [-1, -1, 0], at: 300, dur: 4200 },
          ],
          duration: 6000,
        },
      },
    },

    /* 5 */
    {
      short: 'Nested',
      kind: 'example',
      title: 'Nested loops visit every element',
      learn: 2,
      body: [
        'To reach single elements, put a second loop **inside** the first. The outer loop picks a row; the inner loop walks that row from left to right.',
        'The inner loop runs **to the end** before the outer loop moves on, so the elements arrive row by row: 1, 2, 3, then 4, 5, 6 …',
      ],
      blocks: [
        { type: 'code', title: 'total.py', code: 'm = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\ntotal = 0\nfor row in m:\n    for x in row:\n        total += x\nprint(total)     # 45', highlight: [3, 4, 5] },
        { type: 'callout', tone: 'tip', text: 'A **column** has no list of its own. To sum column `c`, loop over the rows and add `row[c]` from each.' },
      ],
      scene: {
        items: [
          ...matrix(),
          tag('n-row', [RX + 3.4, -1.6], 'row', 'r2', { color: 'accent' }),
          tag('n-x', [RX + 3.4, 3.6], 'x', { id: 'r2', cell: 2 }, { color: 'accent' }),
          { id: 'total', type: 'chip', at: [RX + 0.6, -4], text: 'total = 45', color: 'mint', upright: true },
        ],
        links: rowRefs(),
        focus: ['n-x', 'n-row', 'total', 'r0', 'r1', 'r2'],
        timeline: {
          tracks: [
            { target: 'n-x', do: 'steps', prop: 'to', values: cellAnchors, at: 300, dur: 6300 },
            { target: 'n-row', do: 'steps', prop: 'to', values: ['r0', 'r1', 'r2'], at: 300, dur: 6300 },
            {
              target: 'total',
              do: 'steps',
              prop: 'text',
              values: [1, 3, 6, 10, 15, 21, 28, 36, 45].map((n) => `total = ${n}`),
              at: 300,
              dur: 6300,
            },
            ...[0, 1, 2].map((r) => ({
              target: `r${r}`,
              do: 'steps',
              prop: 'highlight',
              values: [...Array(9)].map((_, i) => (Math.floor(i / 3) === r ? i % 3 : -1)),
              at: 300,
              dur: 6300,
            })),
          ],
          duration: 7800,
        },
      },
    },

    /* 6 */
    {
      short: 'Trap',
      kind: 'problem',
      title: 'One row, referenced three times',
      learn: 3,
      body: [
        '`[[0] * 3] * 3` looks like a 3×3 grid of zeros. But `* 3` on the outer list repeats the **reference**, not the row: all three slots point at **one** row list.',
        'Change `grid[0][0]` and every row seems to change, because there is only one row. Build each row separately, with its own `[0] * 3`, inside a loop.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> grid = [[0] * 3] * 3', '>>> grid[0][0] = 1', '>>> grid', '[[1, 0, 0], [1, 0, 0], [1, 0, 0]]', '>>> grid[0] is grid[2]', 'True'] },
        { type: 'code', title: 'fix.py', code: 'grid = []\nfor _ in range(3):\n    grid.append([0] * 3)   # a new row each time\ngrid[0][0] = 1\nprint(grid)    # [[1, 0, 0], [0, 0, 0], [0, 0, 0]]' },
      ],
      scene: {
        items: [
          outerZone,
          outerSlot(0),
          outerSlot(1),
          outerSlot(2),
          rowList(1, ['1', '0', '0'], { highlight: 0 }),
          tag('n-m', [NX - 2.4, 2.6], 'grid', 'outer'),
          exprPanel('grid[0][0] = 1'),
          { id: 'warn', type: 'bubble', at: [RX + 1.6, RY[1], 0.4], text: 'the only row', tone: 'accent', offset: [60, 70], size: 13 },
        ],
        links: rowRefs([1, 1, 1]).map((l) => ({ ...l, color: 'rose' })),
        focus: ['r1', 'o0', 'o1', 'o2', 'expr'],
        timeline: {
          tracks: [
            { target: 'r1', do: 'steps', prop: 'values', values: [['0', '0', '0'], ['1', '0', '0']], at: 0, dur: 3200 },
            { target: 'r1', do: 'set', prop: 'highlight', value: -1, at: 0 },
            { target: 'r1', do: 'set', prop: 'highlight', value: 0, at: 1600 },
            { target: 'o0', do: 'steps', prop: 'highlight', values: [-1, 0, -1], at: 600, dur: 1800 },
            { target: 'o1', do: 'pulse', at: 2700 },
            { target: 'o2', do: 'pulse', at: 3000 },
            { target: 'warn', do: 'show', at: 3400 },
          ],
          duration: 5600,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Lists of lists, in one picture',
      body: [
        'A nested list is an outer list whose slots **refer** to inner lists. Each index is one hop along a reference; each loop level walks one list.',
      ],
      blocks: [
        { type: 'checklist', items: ['`m[r]` is a whole row list', '`m[r][c]` is one element: row first, then column', '`for row in m:` then `for x in row:` visits everything', 'Make every row a new list; `[[0] * 3] * 3` shares one'] },
      ],
      scene: {
        items: [
          ...matrix(),
          tag('n-row', [RX + 3.6, 2.4], 'row', 'r1', { color: 'accent' }),
          exprPanel('m[2][0]  →  7'),
        ],
        links: rowRefs(),
        timeline: {
          tracks: [
            { target: 'n-row', do: 'steps', prop: 'to', values: ['r0', 'r1', 'r2'], at: 300, dur: 3000 },
            { target: 'r2', do: 'set', prop: 'highlight', value: 0, at: 3600 },
            { target: 'o2', do: 'set', prop: 'highlight', value: 0, at: 3600 },
            { target: 'expr', do: 'pulse', at: 3600 },
          ],
          duration: 5400,
        },
      },
    },
  ],
};

/* ════════════════════════ 2. aliasing-and-copying ════════════════════════ */

const LA = [3.4, 0]; // the original list
const LC = [3.4, 3]; // its copy
const aliasCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [8.4, -1.8], title: 'alias.py', lines, dim: false, ...extra });
const list = (id, at, values, extra = {}) => ({ id, type: 'cells', at, values, cellW: 0.9, color: 'paper', ...extra });
const ALIAS = ['a = [1, 2, 3]', 'b = a', 'b[0] = 10', 'print(a)     # [10, 2, 3]'];
const COPY = ['a = [1, 2, 3]', 'c = a[:]', 'c[0] = 99', 'print(a, c)  # [1, 2, 3] [99, 2, 3]'];
// nested copies: outer lists are rows of reference slots, inner lists sit on the right
const NESTED = { n: [0.4, -0.2], s: [0.4, 3.4], i0: [5, -1.2], i1: [5, 0.9], j0: [5, 3], j1: [5, 5.1] };
const outer = (id, extra = {}) => ({ id, type: 'cells', at: NESTED[id], values: [DOT, DOT], cellW: 0.9, color: 'sky', ...extra });
const inner = (id, values, extra = {}) => list(id, NESTED[id], values, extra);
const SHALLOW = ['n = [[1, 2], [3, 4]]', 's = n.copy()', 's[0].append(9)', 'print(n)     # [[1, 2, 9], [3, 4]]'];
const DEEP = ['import copy', 'n = [[1, 2], [3, 4]]', 'd = copy.deepcopy(n)', 'd[0].append(9)', 'print(n)     # [[1, 2], [3, 4]]'];

const aliasingAndCopying = {
  id: 'aliasing-and-copying',
  title: 'Aliases and Copies',
  summary:
    'Assignment never copies a list: it adds another name for the same object. Learn when two names share one list, how to make a real copy, and how deep that copy goes.',
  minutes: 9,
  learn: [
    '`b = a` makes an alias, not a copy',
    'A change through one alias shows in all',
    '`a[:]`, `list(a)` and `a.copy()` make shallow copies',
    '`copy.deepcopy` copies nested lists too',
  ],
  steps: [
    /* 1 */
    {
      short: 'Alias',
      kind: 'concept',
      title: 'b = a copies the reference',
      learn: 0,
      body: [
        'A name holds a **reference** to an object. So `b = a` copies that reference, not the list. Afterwards two names refer to **one** list object.',
        'Two names for the same object are called **aliases**. The operator `is` confirms it: `a is b` is `True`.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> a = [1, 2, 3]', '>>> b = a', '>>> a is b', 'True'] }],
      scene: {
        items: [
          aliasCode(ALIAS, { highlight: 2, reveal: 2 }),
          list('la', LA, ['1', '2', '3'], { label: 'list' }),
          tag('n-a', [-1.2, -0.6], 'a', 'la'),
          tag('n-b', [-1.2, 2], 'b', 'la'),
          { id: 'q', type: 'chip', at: [5.2, 2.6], text: 'a is b → True', color: 'accent', upright: true, dim: false },
        ],
        focus: ['n-a', 'n-b', 'la'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 2000 },
            { target: 'n-b', do: 'show', at: 1000 },
            { target: 'la', do: 'pulse', at: 1700 },
            { target: 'q', do: 'show', at: 2500 },
          ],
          duration: 4600,
        },
      },
    },

    /* 2 */
    {
      short: 'Shared',
      kind: 'example',
      title: 'A change through one alias shows in all',
      learn: 1,
      body: [
        '`b[0] = 10` follows `b` to the list and replaces item 0. There is only one list, so `a` sees the change too.',
        'Nothing "spread" from `b` to `a`. Both names simply lead to the **same object**, and that object was mutated.',
      ],
      blocks: [
        { type: 'code', title: 'alias.py', code: ALIAS.join('\n'), highlight: 3 },
        { type: 'output', text: '[10, 2, 3]' },
      ],
      scene: {
        items: [
          aliasCode(ALIAS, { highlight: 4 }),
          list('la', LA, ['10', '2', '3'], { label: 'list', highlight: 0 }),
          tag('n-a', [-1.2, -0.6], 'a', 'la'),
          tag('n-b', [-1.2, 2], 'b', 'la'),
          { id: 'new', type: 'chip', at: [LA[0] - 1, LA[1], 2], text: '10', color: 'mint', size: 'md' },
          { id: 'out', type: 'chip', at: [5.2, 2.6], text: 'a → [10, 2, 3]', color: 'accent', upright: true, dim: false },
        ],
        focus: ['la', 'n-b', 'out'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4], at: 0, dur: 3600 },
            { target: 'n-b', do: 'pulse', at: 300 },
            { target: 'new', do: 'show', at: 700 },
            { target: 'new', do: 'move', path: [[LA[0] - 1, LA[1], 2], [LA[0] - 1, LA[1], 0.35]], at: 700, dur: 700, ease: 'in' },
            { target: 'new', do: 'hide', at: 1400, dur: 150 },
            { target: 'la', do: 'steps', prop: 'values', values: [['1', '2', '3'], ['10', '2', '3']], at: 0, dur: 2800 },
            { target: 'la', do: 'set', prop: 'highlight', value: -1, at: 0 },
            { target: 'la', do: 'set', prop: 'highlight', value: 0, at: 1400 },
            { target: 'n-a', do: 'pulse', at: 2400 },
            { target: 'out', do: 'show', at: 2600 },
          ],
          duration: 4800,
        },
      },
    },

    /* 3 */
    {
      short: 'Copy',
      kind: 'how',
      title: 'Slicing builds a new list',
      learn: 2,
      body: [
        'To get an independent list, **copy** it. The slice `a[:]` builds a **new list** with the same items; `list(a)` and `a.copy()` do exactly the same.',
        'Now `c` refers to a different object. `c[0] = 99` changes only the copy. The two lists are equal at first (`c == a`), but never identical (`c is a` is `False`).',
      ],
      blocks: [
        { type: 'code', title: 'copy.py', code: COPY.join('\n'), highlight: 2 },
        { type: 'terminal', title: 'Python shell', lines: ['>>> a = [1, 2, 3]', '>>> c = a[:]', '>>> c == a, c is a', '(True, False)'] },
      ],
      scene: {
        items: [
          aliasCode(COPY, { title: 'copy.py', highlight: 3 }),
          list('la', LA, ['1', '2', '3'], { label: 'list' }),
          list('lc', LC, ['99', '2', '3'], { label: 'new list', highlight: 0 }),
          tag('n-a', [-1.2, -0.6], 'a', 'la'),
          tag('n-c', [-1.2, 3.6], 'c', 'lc'),
        ],
        focus: ['lc', 'n-c', 'la'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3], at: 0, dur: 4000 },
            { target: 'lc', do: 'show', at: 300 },
            { target: 'lc', do: 'move', path: [[...LA, 0.6], [...LC, 0]], at: 300, dur: 1100 },
            { target: 'n-c', do: 'show', at: 1300 },
            { target: 'lc', do: 'steps', prop: 'values', values: [['1', '2', '3'], ['99', '2', '3']], at: 0, dur: 4000 },
            { target: 'lc', do: 'set', prop: 'highlight', value: -1, at: 0 },
            { target: 'lc', do: 'set', prop: 'highlight', value: 0, at: 2000 },
            { target: 'la', do: 'pulse', at: 2800 },
          ],
          duration: 5400,
        },
      },
    },

    /* 4 */
    {
      short: 'Shallow',
      kind: 'problem',
      title: 'A copy shares the inner lists',
      learn: 2,
      body: [
        'Those copies are **shallow**: they build a new outer list, but copy only its **references**. For a list of lists, both outer lists point at the same row lists.',
        'So `s[0].append(9)` changes a row that `n` also uses. Copying one level is not enough when the items themselves are mutable.',
      ],
      blocks: [
        { type: 'code', title: 'shallow.py', code: SHALLOW.join('\n'), highlight: 3 },
        { type: 'terminal', title: 'Python shell', lines: ['>>> s is n', 'False', '>>> s[0] is n[0]', 'True'] },
      ],
      scene: {
        items: [
          aliasCode(SHALLOW, { title: 'shallow.py', highlight: 3, at: [10.6, -2.6] }),
          outer('n', { label: 'outer list' }),
          outer('s', { label: 'shallow copy' }),
          inner('i0', ['1', '2', '9'], { highlight: 2 }),
          inner('i1', ['3', '4']),
          tag('n-n', [-2, -1.4], 'n', 'n'),
          tag('n-s', [-2, 4.2], 's', 's'),
        ],
        links: [
          ref('n0', { id: 'n', cell: 0 }, 'i0'),
          ref('n1', { id: 'n', cell: 1 }, 'i1'),
          ref('s0', { id: 's', cell: 0 }, 'i0', { color: 'accent' }),
          ref('s1', { id: 's', cell: 1 }, 'i1', { color: 'accent' }),
        ],
        focus: ['s', 'i0', 'i1', 'n'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3, 4], at: 0, dur: 4500 },
            { target: 's', do: 'show', at: 300 },
            { target: 's0', do: 'show', at: 900 },
            { target: 's1', do: 'show', at: 1200 },
            { target: 'i0', do: 'steps', prop: 'values', values: [['1', '2'], ['1', '2', '9']], at: 0, dur: 4000 },
            { target: 'i0', do: 'set', prop: 'highlight', value: -1, at: 0 },
            { target: 'i0', do: 'set', prop: 'highlight', value: 2, at: 2000 },
            { target: 'n-n', do: 'pulse', at: 3200 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 */
    {
      short: 'Deep',
      kind: 'how',
      title: 'deepcopy copies all the way down',
      learn: 3,
      body: [
        '`copy.deepcopy(n)` copies the outer list **and** every mutable object inside it, recursively. The copy shares no lists with the original.',
        'Now `d[0].append(9)` changes only the copy’s row. Use a deep copy when the structure is nested and you want full independence.',
      ],
      blocks: [
        { type: 'code', title: 'deep.py', code: DEEP.join('\n'), highlight: 3 },
        { type: 'callout', tone: 'info', text: 'Immutable items such as ints and strings are never duplicated by `deepcopy`: sharing them is harmless, because nobody can change them.' },
      ],
      scene: {
        items: [
          aliasCode(DEEP, { title: 'deep.py', highlight: 4, at: [10.6, -2.6] }),
          outer('n', { label: 'original' }),
          outer('d', { at: NESTED.s, label: 'deep copy' }),
          inner('i0', ['1', '2']),
          inner('i1', ['3', '4']),
          inner('j0', ['1', '2', '9'], { highlight: 2 }),
          inner('j1', ['3', '4']),
          tag('n-n', [-2, -1.4], 'n', 'n'),
          tag('n-d', [-2, 4.2], 'd', 'd'),
        ],
        links: [
          ref('n0', { id: 'n', cell: 0 }, 'i0'),
          ref('n1', { id: 'n', cell: 1 }, 'i1'),
          ref('d0', { id: 'd', cell: 0 }, 'j0', { color: 'accent' }),
          ref('d1', { id: 'd', cell: 1 }, 'j1', { color: 'accent' }),
        ],
        focus: ['d', 'j0', 'j1', 'n-d'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4, 5], at: 0, dur: 4800 },
            { target: 'd', do: 'show', at: 300 },
            { target: 'n-d', do: 'show', at: 300 },
            { target: 'j0', do: 'show', at: 800 },
            { target: 'j0', do: 'move', path: [[...NESTED.i0, 0.6], [...NESTED.j0, 0]], at: 800, dur: 900 },
            { target: 'j1', do: 'show', at: 1100 },
            { target: 'j1', do: 'move', path: [[...NESTED.i1, 0.6], [...NESTED.j1, 0]], at: 1100, dur: 900 },
            { target: 'j0', do: 'steps', prop: 'values', values: [['1', '2'], ['1', '2', '9']], at: 0, dur: 5000 },
            { target: 'j0', do: 'set', prop: 'highlight', value: -1, at: 0 },
            { target: 'j0', do: 'set', prop: 'highlight', value: 2, at: 2500 },
            { target: 'i0', do: 'pulse', at: 3600 },
          ],
          duration: 6200,
        },
      },
    },

    /* 6 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Alias, shallow copy, deep copy',
      body: [
        'Ask one question before you change a list: **who else refers to this object?** Assignment shares it, a shallow copy shares its items, a deep copy shares nothing mutable.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Code', 'New outer list?', 'New inner lists?'],
          rows: [['`b = a`', 'no', 'no'], ['`a[:]`, `list(a)`, `a.copy()`', 'yes', 'no'], ['`copy.deepcopy(a)`', 'yes', 'yes']],
        },
        { type: 'callout', tone: 'tip', text: 'For a flat list of numbers or strings, a shallow copy is all you need.' },
      ],
      scene: {
        items: [
          aliasCode(['b = a', 'c = a[:]'], { title: 'summary.py' }),
          list('la', LA, ['1', '2', '3'], { label: 'list' }),
          list('lc', LC, ['1', '2', '3'], { label: 'copy' }),
          tag('n-a', [-1.2, -0.6], 'a', 'la'),
          tag('n-b', [-1.2, 1.4], 'b', 'la'),
          tag('n-c', [-1.2, 3.6], 'c', 'lc'),
        ],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 0], at: 0, dur: 4200 },
            { target: 'n-b', do: 'pulse', at: 300 },
            { target: 'la', do: 'pulse', at: 900 },
            { target: 'n-c', do: 'pulse', at: 1700 },
            { target: 'lc', do: 'pulse', at: 2300 },
          ],
          duration: 5000,
        },
      },
    },
  ],
};

/* ════════════════════════ 3. mutating-arguments ════════════════════════ */

const MX = 4.6; // the shared list
const MY = 1.8;
const modZone = { id: 'z-mod', type: 'zone', at: [-0.4, 0.4], w: 3, d: 2.2, label: 'module', color: 'sky' };
const frameZone = (fn, extra = {}) => ({ id: 'z-frame', type: 'zone', at: [-0.2, 4.2], w: 3.4, d: 2.6, label: `frame · ${fn}()`, color: 'lilac', ...extra });
const mutCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [9.6, -1.4], title: 'scores.py', lines, w: 5.6, dim: false, ...extra });
const shared = (values, extra = {}) => list('lst', [MX, MY], values, { label: 'list', ...extra });
const outerName = (name = 'scores', extra = {}) => tag('n-out', [-0.6, 0.6], name, 'lst', extra);
const param = (name = 'points', to = 'lst', extra = {}) => tag('n-par', [-1, 4.0], name, to, { color: 'lilac', lift: 44, ...extra });
const BONUS = ['def add_bonus(points):', '    points.append(10)', '', 'scores = [7, 9]', 'add_bonus(scores)', 'print(scores)   # [7, 9, 10]'];
const RESET = ['def reset(points):', '    points = []', '', 'scores = [7, 9]', 'reset(scores)', 'print(scores)   # [7, 9]'];
const ADD10 = ['def add_ten(points):', '    for i in range(len(points)):', '        points[i] += 10', '', 'scores = [7, 9]', 'add_ten(scores)', 'print(scores)   # [17, 19]'];
const MED_BAD = ['def median(nums):', '    nums.sort()', '    return nums[len(nums) // 2]', '', 'data = [5, 1, 3]', 'print(median(data))   # 3', 'print(data)   # [1, 3, 5] !'];
const MED_OK = ['def median(nums):', '    ordered = sorted(nums)', '    return ordered[len(ordered) // 2]', '', 'data = [5, 1, 3]', 'print(median(data))   # 3', 'print(data)   # [5, 1, 3]'];

const mutatingArguments = {
  id: 'mutating-arguments',
  title: 'Functions that Change Their Arguments',
  summary:
    'Passing a list to a function passes a reference. The function can mutate the caller’s list, but rebinding its parameter changes nothing outside. Know which one you are doing.',
  minutes: 9,
  learn: [
    'A parameter is a new name for the caller’s object',
    'Mutating through a parameter is visible outside',
    'Rebinding a parameter is not',
    'Returning a new list avoids side effects',
  ],
  steps: [
    /* 1 */
    {
      short: 'Pass',
      kind: 'concept',
      title: 'A parameter is one more name',
      learn: 0,
      body: [
        'A call creates a new **frame**: a fresh namespace for the function’s local names. Python binds each parameter in it to the **argument object**.',
        'Nothing is copied. During `add_bonus(scores)`, the local name `points` and the global name `scores` refer to the **same list**.',
      ],
      blocks: [{ type: 'code', title: 'scores.py', code: BONUS.join('\n'), highlight: [1, 5] }],
      scene: {
        items: [
          mutCode(BONUS, { highlight: 5 }),
          modZone,
          frameZone('add_bonus'),
          shared(['7', '9']),
          outerName(),
          param(),
        ],
        focus: ['n-par', 'n-out', 'lst', 'z-frame'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [4, 5, 1], at: 0, dur: 2700 },
            { target: 'z-frame', do: 'show', at: 1800 },
            { target: 'n-par', do: 'show', at: 2200 },
            { target: 'lst', do: 'pulse', at: 2900 },
          ],
          duration: 4800,
        },
      },
    },

    /* 2 */
    {
      short: 'Mutate',
      kind: 'example',
      title: 'Mutation is visible to the caller',
      learn: 1,
      body: [
        '`points.append(10)` follows `points` to the list and changes **that object**. When the function returns, its frame and the name `points` disappear.',
        'The list stays, with the new item, and `scores` still refers to it. Changing an argument object like this is called a **side effect**.',
      ],
      blocks: [{ type: 'output', text: '[7, 9, 10]' }],
      scene: {
        items: [
          mutCode(BONUS, { highlight: 6 }),
          modZone,
          frameZone('add_bonus'),
          shared(['7', '9', '10'], { highlight: 2 }),
          outerName(),
          param(),
        ],
        focus: ['lst', 'n-out'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 6], at: 0, dur: 4400 },
            { target: 'lst', do: 'steps', prop: 'values', values: [['7', '9'], ['7', '9', '10']], at: 0, dur: 1600 },
            { target: 'lst', do: 'set', prop: 'highlight', value: -1, at: 0 },
            { target: 'lst', do: 'set', prop: 'highlight', value: 2, at: 800 },
            { target: 'n-par', do: 'hide', at: 2200, dur: 500 },
            { target: 'z-frame', do: 'hide', at: 2300, dur: 500 },
            { target: 'n-out', do: 'pulse', at: 3200 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 */
    {
      short: 'Rebind',
      kind: 'problem',
      title: 'Rebinding a parameter stays local',
      learn: 2,
      body: [
        '`points = []` does not touch the caller’s list. It builds a **new** empty list and moves the local tag `points` onto it.',
        '`scores` still refers to the old list, unchanged. When the frame ends, the new list has no names left and is freed. Assignment rebinds a name; only methods and item assignment **mutate**.',
      ],
      blocks: [
        { type: 'code', title: 'reset.py', code: RESET.join('\n'), highlight: 2 },
        { type: 'callout', tone: 'tip', text: 'To empty the caller’s list for real, mutate it: `points.clear()`.' },
      ],
      scene: {
        items: [
          mutCode(RESET, { title: 'reset.py', highlight: 2 }),
          modZone,
          frameZone('reset'),
          shared(['7', '9']),
          list('lnew', [MX, 4.4], [{ v: '', empty: true }], { label: 'new list', indices: false }),
          outerName(),
          param('points', 'lnew'),
        ],
        focus: ['n-par', 'lnew', 'lst', 'n-out'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [5, 2, 6], at: 0, dur: 4800 },
            { target: 'n-par', do: 'steps', prop: 'to', values: ['lst', 'lnew'], at: 600, dur: 2400 },
            { target: 'lnew', do: 'show', at: 1700 },
            { target: 'n-par', do: 'pulse', at: 1900 },
            { target: 'lst', do: 'pulse', at: 3600 },
            { target: 'n-out', do: 'pulse', at: 3900 },
          ],
          duration: 6000,
        },
      },
    },

    /* 4 */
    {
      short: 'In place',
      kind: 'how',
      title: 'Change the items, not the name',
      learn: 1,
      body: [
        'If a function should update the caller’s list, it must **mutate** it: assign to `points[i]`, or call a method such as `append`, `sort` or `clear`.',
        'Item assignment writes a new reference into a slot of the shared list. The caller sees every change.',
      ],
      blocks: [{ type: 'code', title: 'add_ten.py', code: ADD10.join('\n'), highlight: 3 }],
      scene: {
        items: [
          mutCode(ADD10, { title: 'add_ten.py', highlight: 3 }),
          modZone,
          frameZone('add_ten'),
          shared(['17', '19'], { highlight: 1 }),
          outerName(),
          param('points', { id: 'lst', cell: 1 }),
        ],
        focus: ['lst', 'n-par'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3, 2, 3], at: 300, dur: 4000 },
            { target: 'n-par', do: 'steps', prop: 'to', values: [{ id: 'lst', cell: 0 }, { id: 'lst', cell: 1 }], at: 300, dur: 4000 },
            { target: 'lst', do: 'steps', prop: 'values', values: [['7', '9'], ['17', '9'], ['17', '9'], ['17', '19']], at: 300, dur: 4000 },
            { target: 'lst', do: 'steps', prop: 'highlight', values: [-1, 0, -1, 1], at: 300, dur: 4000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 */
    {
      short: 'Surprise',
      kind: 'problem',
      title: 'A hidden side effect',
      body: [
        'This `median` returns the right answer, yet it has a nasty **side effect**: `nums.sort()` reorders the **caller’s** list in place.',
        'The caller asked a question and got its data rearranged. A function whose name promises "compute" should not silently mutate its arguments.',
      ],
      blocks: [
        { type: 'code', title: 'median.py', code: MED_BAD.join('\n'), highlight: 2 },
        { type: 'terminal', title: 'Output', lines: ['3', '[1, 3, 5]'] },
      ],
      scene: {
        items: [
          mutCode(MED_BAD, { title: 'median.py', highlight: 2 }),
          modZone,
          frameZone('median'),
          shared(['1', '3', '5'], { color: 'rose' }),
          outerName('data'),
          param('nums'),
        ],
        focus: ['lst', 'n-out'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [5, 2, 7], at: 0, dur: 4500 },
            { target: 'lst', do: 'steps', prop: 'values', values: [['5', '1', '3'], ['1', '3', '5']], at: 0, dur: 3000 },
            { target: 'lst', do: 'set', prop: 'color', value: 'paper', at: 0 },
            { target: 'lst', do: 'set', prop: 'color', value: 'rose', at: 1500 },
            { target: 'n-par', do: 'hide', at: 2800, dur: 400 },
            { target: 'z-frame', do: 'hide', at: 2800, dur: 400 },
            { target: 'n-out', do: 'pulse', at: 3600 },
          ],
          duration: 5600,
        },
      },
    },

    /* 6 */
    {
      short: 'New list',
      kind: 'tradeoff',
      title: 'Return a new list instead',
      learn: 3,
      body: [
        '`sorted(nums)` builds a **new** sorted list and leaves its argument alone. The function now works on its own object and the caller’s data is safe.',
        'Prefer functions that return new values. Mutate an argument only when that is the function’s documented job, like `list.sort` itself.',
      ],
      blocks: [
        { type: 'code', title: 'median.py', code: MED_OK.join('\n'), highlight: 2 },
        { type: 'compare', left: { title: 'Mutates (side effect)', items: ['`nums.sort()`', '`nums.append(x)`', 'caller’s list changes'] }, right: { title: 'Returns a new list', items: ['`sorted(nums)`', '`nums + [x]`', 'caller’s list is untouched'] } },
      ],
      scene: {
        items: [
          mutCode(MED_OK, { title: 'median.py', highlight: 2 }),
          modZone,
          frameZone('median'),
          shared(['5', '1', '3']),
          list('lnew', [MX, 4.4], ['1', '3', '5'], { label: 'new list', color: 'mint' }),
          outerName('data'),
          param('nums'),
          tag('n-ord', [1.8, 5.6], 'ordered', 'lnew', { color: 'lilac' }),
        ],
        focus: ['lnew', 'n-ord', 'lst'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [5, 2, 3, 7], at: 0, dur: 5200 },
            { target: 'lnew', do: 'show', at: 1300 },
            { target: 'lnew', do: 'move', path: [[MX, MY, 0.6], [MX, 4.4, 0]], at: 1300, dur: 900 },
            { target: 'lnew', do: 'steps', prop: 'values', values: [['5', '1', '3'], ['1', '3', '5']], at: 1300, dur: 1800 },
            { target: 'n-ord', do: 'show', at: 2200 },
            { target: 'lst', do: 'pulse', at: 4200 },
          ],
          duration: 6200,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Mutate or rebind: know which',
      body: [
        'Arguments are passed **by reference to an object**: the parameter is a new name for the caller’s object. What the function does with that name decides what the caller sees.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Inside the function', 'Caller sees it?'],
          rows: [['`points.append(x)`, `points.sort()`', 'yes: same object mutated'], ['`points[i] = v`', 'yes: same object mutated'], ['`points = [...]`', 'no: local name rebound'], ['`return sorted(points)`', 'no change; a new list comes back']],
        },
      ],
      scene: {
        items: [
          mutCode(BONUS, { highlight: 2 }),
          modZone,
          frameZone('add_bonus'),
          shared(['7', '9', '10']),
          list('lnew', [MX, 4.4], [{ v: '', empty: true }], { label: 'new list', indices: false }),
          outerName(),
          param(),
        ],
        timeline: {
          tracks: [
            { target: 'lst', do: 'pulse', at: 400 },
            { target: 'lnew', do: 'show', at: 1800 },
            { target: 'n-par', do: 'steps', prop: 'to', values: ['lst', 'lnew'], at: 0, dur: 3600 },
          ],
          duration: 5200,
        },
      },
    },
  ],
};

/* ════════════════════════ 4. dictionaries ════════════════════════ */

const DT = [4, -1.4]; // the dict panel
const dict = (rows, extra = {}) => ({ id: 'd', type: 'table', at: DT, title: 'dict', color: 'butter', rows, minRows: 3, w: 3.6, fontSize: 14, ...extra });
const STOCK = [['"apple"', '3'], ['"pear"', '5'], ['"fig"', '2']];
const stockTag = (extra = {}) => tag('n-d', [-0.6, 1.6], 'stock', 'd', extra);
const keyChip = (id, text, at, extra = {}) => ({ id, type: 'chip', at, text, color: 'butter', upright: true, ...extra });
const valChip = (id, text, at, extra = {}) => ({ id, type: 'chip', at, text, color: 'mint', upright: true, ...extra });
const dscreen = (lines, extra = {}) => ({ id: 'term', type: 'screen', at: [9.4, -2.2], w: 3.6, rows: 4, title: 'Python shell', lines, dim: false, ...extra });
const K0 = [1.2, 3.4, 0]; // where key chips start
const KT = [DT[0], DT[1] + 0.6, 1.2]; // in front of the panel

const dictionaries = {
  id: 'dictionaries',
  title: 'Dictionaries',
  summary:
    'A dictionary stores values under keys instead of positions. Look a value up by its key, add and update entries, remove them, and loop over them.',
  minutes: 9,
  learn: [
    'A dict maps unique keys to values',
    'Read, add, update and delete by key',
    'Check with `in` and `get` before you read',
    'Loop over keys and items',
  ],
  steps: [
    /* 1 */
    {
      short: 'Map',
      kind: 'concept',
      title: 'A dictionary maps keys to values',
      learn: 0,
      body: [
        'A list finds things by **position**. A **dictionary** (`dict`) finds them by **key**: each entry pairs a key with a value.',
        'Write it with braces and colons. Here each fruit name is a key and its stock count is the value. Keys are **unique**; values can repeat.',
      ],
      blocks: [
        { type: 'code', title: 'stock.py', code: 'stock = {"apple": 3, "pear": 5, "fig": 2}\nprint(stock)\nprint(len(stock))    # 3 entries' },
        { type: 'output', text: "{'apple': 3, 'pear': 5, 'fig': 2}" },
      ],
      scene: {
        items: [dict(STOCK), stockTag(), keyChip('k', '"apple"', [0.4, 3.4, 0]), valChip('v', '3', [2.4, 1.4, 0])],
        focus: ['d', 'k', 'v'],
        timeline: {
          tracks: [
            { target: 'd', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 300, dur: 2400, ease: 'linear' },
            { target: 'd', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: 3200 },
            { target: 'k', do: 'pulse', at: 3800 },
            { target: 'v', do: 'pulse', at: 4100 },
          ],
          duration: 5400,
        },
      },
    },

    /* 2 */
    {
      short: 'Look up',
      kind: 'how',
      title: 'Square brackets look up a key',
      learn: 1,
      body: [
        '`stock["pear"]` hands the key to the dict, which goes **straight** to that entry and returns its value, `5`. No index, no counting.',
        'Asking for a key that is not there is an error: a **`KeyError`** that names the missing key.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> stock["pear"]', '5', '>>> stock["kiwi"]', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "KeyError: 'kiwi'"] },
      ],
      scene: {
        items: [
          dict(STOCK, { highlight: 1 }),
          stockTag(),
          keyChip('k', '"pear"', K0),
          valChip('v', '5', [6.8, 2.6, 0]),
          dscreen(['>>> stock["pear"]', '5']),
        ],
        focus: ['d', 'k', 'v', 'term'],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [K0, KT], at: 300, dur: 1000 },
            { target: 'k', do: 'hide', at: 1300, dur: 200 },
            { target: 'd', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 2800 },
            { target: 'v', do: 'show', at: 1700 },
            { target: 'v', do: 'move', path: [KT, [6.8, 2.6, 0]], at: 1700, dur: 900 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['>>> stock["pear"]'], ['>>> stock["pear"]', '5']], at: 0, dur: 5200 },
          ],
          duration: 5200,
        },
      },
    },

    /* 3 */
    {
      short: 'Add',
      kind: 'how',
      title: 'Assigning adds or updates',
      learn: 1,
      body: [
        'Assigning to a key **adds** an entry if the key is new: `stock["kiwi"] = 4`. If the key exists, the same syntax **replaces** its value: `stock["apple"] = 7`.',
        'A key can never appear twice. That is what makes a dict a good fit for "one value per name".',
      ],
      blocks: [
        { type: 'code', title: 'stock.py', code: 'stock = {"apple": 3, "pear": 5, "fig": 2}\nstock["kiwi"] = 4     # new key: added\nstock["apple"] = 7    # existing key: updated\nprint(stock)' },
        { type: 'output', text: "{'apple': 7, 'pear': 5, 'fig': 2, 'kiwi': 4}" },
      ],
      scene: {
        items: [
          dict([['"apple"', '7'], ['"pear"', '5'], ['"fig"', '2'], ['"kiwi"', '4']], { highlight: [0, 3] }),
          stockTag(),
          keyChip('k', '"kiwi"', K0),
          keyChip('k2', '"apple"', K0),
          dscreen(['>>> stock["kiwi"] = 4', '>>> stock["apple"] = 7']),
        ],
        focus: ['d', 'k', 'k2'],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [K0, KT], at: 300, dur: 900 },
            { target: 'k', do: 'hide', at: 1200, dur: 200 },
            {
              target: 'd',
              do: 'steps',
              prop: 'rows',
              values: [STOCK, [...STOCK, ['"kiwi"', '4']], [['"apple"', '7'], ['"pear"', '5'], ['"fig"', '2'], ['"kiwi"', '4']]],
              at: 0,
              dur: 4200,
            },
            { target: 'd', do: 'steps', prop: 'highlight', values: [-1, 3, 0], at: 0, dur: 4200 },
            { target: 'k2', do: 'show', at: 2000 },
            { target: 'k2', do: 'move', path: [K0, KT], at: 2000, dur: 900 },
            { target: 'k2', do: 'hide', at: 2900, dur: 200 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['>>> stock["kiwi"] = 4'], ['>>> stock["kiwi"] = 4', '>>> stock["apple"] = 7']], at: 0, dur: 4200 },
          ],
          duration: 5600,
        },
      },
    },

    /* 4 */
    {
      short: 'Delete',
      kind: 'how',
      title: 'del removes an entry',
      learn: 1,
      body: [
        '`del stock["pear"]` removes the key **and** its value. The other entries keep their order.',
        '`stock.pop("fig")` also removes an entry, and returns the value it took out. Both raise `KeyError` if the key is missing.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> del stock["pear"]', '>>> stock.pop("fig")', '2', '>>> stock', "{'apple': 7, 'kiwi': 4}"] },
      ],
      scene: {
        items: [
          dict([['"apple"', '7'], ['"kiwi"', '4']]),
          stockTag(),
          valChip('v', '2', [6.8, 2.6, 0]),
          dscreen(['>>> del stock["pear"]', '>>> stock.pop("fig")', '2']),
        ],
        focus: ['d', 'v'],
        timeline: {
          tracks: [
            {
              target: 'd',
              do: 'steps',
              prop: 'rows',
              values: [
                [['"apple"', '7'], ['"pear"', '5'], ['"fig"', '2'], ['"kiwi"', '4']],
                [['"apple"', '7'], ['"fig"', '2'], ['"kiwi"', '4']],
                [['"apple"', '7'], ['"kiwi"', '4']],
              ],
              at: 0,
              dur: 4200,
            },
            { target: 'd', do: 'steps', prop: 'highlight', values: [1, 1, -1], at: 0, dur: 4200 },
            { target: 'v', do: 'show', at: 2800 },
            { target: 'v', do: 'move', path: [KT, [6.8, 2.6, 0]], at: 2800, dur: 900 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['>>> del stock["pear"]'], ['>>> del stock["pear"]', '>>> stock.pop("fig")', '2']], at: 0, dur: 4200 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 */
    {
      short: 'Safe',
      kind: 'how',
      title: 'Ask first: in and get',
      learn: 2,
      body: [
        '`key in d` asks whether a **key** exists and gives `True` or `False`. It looks at keys only, never at values.',
        '`d.get(key, default)` returns the value if the key exists, and the **default** otherwise, with no error. Without a default, `get` returns `None`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> "plum" in stock', 'False', '>>> stock.get("plum", 0)', '0', '>>> stock.get("kiwi", 0)', '4'] },
        { type: 'callout', tone: 'tip', text: '`4 in stock` is `False` even though 4 is a value: `in` checks keys.' },
      ],
      scene: {
        items: [
          dict([['"apple"', '7'], ['"kiwi"', '4']]),
          stockTag(),
          keyChip('k', '"plum"', K0),
          { id: 'miss', type: 'bubble', at: [K0[0], K0[1], 1.0], text: 'no such key', tone: 'dark', offset: [80, -36], size: 13 },
          valChip('v', '0', [6.8, 2.6, 0], { color: 'gray' }),
          dscreen(['>>> "plum" in stock', 'False', '>>> stock.get("plum", 0)', '0']),
        ],
        focus: ['d', 'k', 'v'],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [K0, KT], at: 300, dur: 900 },
            { target: 'miss', do: 'show', at: 1200 },
            { target: 'k', do: 'move', path: [KT, K0], at: 2000, dur: 700 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['>>> "plum" in stock'], ['>>> "plum" in stock', 'False'], ['>>> "plum" in stock', 'False', '>>> stock.get("plum", 0)', '0']], at: 300, dur: 4200 },
            { target: 'v', do: 'show', at: 3100 },
            { target: 'v', do: 'move', path: [K0, [6.8, 2.6, 0]], at: 3100, dur: 800 },
          ],
          duration: 5800,
        },
      },
    },

    /* 6 */
    {
      short: 'Loop',
      kind: 'how',
      title: 'Looping over keys and items',
      learn: 3,
      body: [
        '`for key in d:` visits the **keys**. To get key and value together, loop over `d.items()`: each pass gives one `(key, value)` pair, which you unpack into two names.',
        'Dicts remember **insertion order**, so the loop visits entries in the order they were added.',
      ],
      blocks: [
        { type: 'code', title: 'report.py', code: 'stock = {"apple": 7, "kiwi": 4, "fig": 2}\nfor fruit, count in stock.items():\n    print(f"{fruit}: {count}")' },
        { type: 'terminal', title: 'Output', lines: ['apple: 7', 'kiwi: 4', 'fig: 2'] },
      ],
      scene: {
        items: [
          dict([['"apple"', '7'], ['"kiwi"', '4'], ['"fig"', '2']], { highlight: 2 }),
          stockTag(),
          tag('n-k', [1.6, 3.6], 'fruit', { id: 'd', row: 2, side: 'left' }, { color: 'accent' }),
          dscreen(['apple: 7', 'kiwi: 4', 'fig: 2'], { title: 'Output' }),
        ],
        focus: ['d', 'n-k', 'term'],
        timeline: {
          tracks: [
            { target: 'd', do: 'steps', prop: 'highlight', values: [0, 1, 2], at: 300, dur: 4200 },
            { target: 'n-k', do: 'steps', prop: 'to', values: [0, 1, 2].map((r) => ({ id: 'd', row: r, side: 'left' })), at: 300, dur: 4200 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['apple: 7'], ['apple: 7', 'kiwi: 4'], ['apple: 7', 'kiwi: 4', 'fig: 2']], at: 300, dur: 4200 },
          ],
          duration: 5800,
        },
      },
    },

    /* 7 */
    {
      short: 'Count',
      kind: 'example',
      title: 'Counting with a dictionary',
      learn: 2,
      body: [
        'A classic pattern: count how often each word appears. For each word, read its current count with `get(word, 0)`, add one, and store it back.',
        'The first time a word is seen, `get` supplies `0`, so the entry is created with `1`. Later sightings update it.',
      ],
      blocks: [
        { type: 'code', title: 'count.py', code: 'words = ["red", "blue", "red", "green", "red"]\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)', highlight: 4 },
        { type: 'output', text: "{'red': 3, 'blue': 1, 'green': 1}" },
      ],
      scene: {
        items: [
          dict([['"red"', '3'], ['"blue"', '1'], ['"green"', '1']], { title: 'counts', highlight: 0 }),
          tag('n-d', [-0.6, 1.6], 'counts', 'd'),
          list('words', [4, 3.6], ['"red"', '"blue"', '"red"', '"green"', '"red"'], { color: 'butter', label: 'words', highlight: 4, cellW: 1.6 }),
          tag('n-w', [9.6, 5.4], 'w', { id: 'words', cell: 4 }, { color: 'accent', lift: 40 }),
        ],
        focus: ['d', 'words', 'n-w'],
        timeline: {
          tracks: [
            { target: 'n-w', do: 'steps', prop: 'to', values: [0, 1, 2, 3, 4].map((c) => ({ id: 'words', cell: c })), at: 300, dur: 5500 },
            { target: 'words', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4], at: 300, dur: 5500 },
            {
              target: 'd',
              do: 'steps',
              prop: 'rows',
              values: [
                [['"red"', '1']],
                [['"red"', '1'], ['"blue"', '1']],
                [['"red"', '2'], ['"blue"', '1']],
                [['"red"', '2'], ['"blue"', '1'], ['"green"', '1']],
                [['"red"', '3'], ['"blue"', '1'], ['"green"', '1']],
              ],
              at: 300,
              dur: 5500,
            },
            { target: 'd', do: 'steps', prop: 'highlight', values: [0, 1, 0, 2, 0], at: 300, dur: 5500 },
          ],
          duration: 7200,
        },
      },
    },

    /* 8 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Dictionaries at a glance',
      body: [
        'A dict maps unique keys to values. Use one whenever you would otherwise search a list for "the entry belonging to X", or to bundle the named fields of one **record**.',
      ],
      blocks: [
        { type: 'table', head: ['Code', 'Meaning'], rows: [['`d[k]`', 'value for `k` (`KeyError` if missing)'], ['`d[k] = v`', 'add or update'], ['`del d[k]`, `d.pop(k)`', 'remove'], ['`k in d`, `d.get(k, x)`', 'check safely'], ['`d.items()`', '(key, value) pairs for a loop']] },
        { type: 'code', title: 'record.py', code: 'person = {"name": "Ada", "born": 1815, "langs": ["English", "French"]}\nprint(person["name"], person["born"])' },
      ],
      scene: {
        items: [
          dict([['"name"', '"Ada"'], ['"born"', '1815'], ['"langs"', '→ list']], { title: 'person', w: 4 }),
          tag('n-d', [-0.6, 1.6], 'person', 'd'),
          list('langs', [7.6, 2.6], ['"English"', '"French"'], { color: 'butter', label: 'list', cellW: 2.2 }),
        ],
        links: [ref('l-langs', { id: 'd', row: 2 }, 'langs')],
        timeline: {
          tracks: [
            { target: 'd', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 300, dur: 2100, ease: 'linear' },
            { target: 'langs', do: 'show', at: 2400 },
            { target: 'd', do: 'steps', prop: 'highlight', values: [-1, 0, 1, 2, -1], at: 2800, dur: 3000 },
          ],
          duration: 6800,
        },
      },
    },
  ],
};

/* ════════════════════════ 5. how-dicts-work ════════════════════════ */

// Hash values come from one CPython 3.12 run with PYTHONHASHSEED=0 (string hashes are randomised per run).
const fx = (i) => 3 + (i - 2.5) * 1.5; // cell i of the fruits list
const H = { apple: '-2003999543335776700', pear: '3751709727703142314', fig: '2533226310159004357', kiwi: '-8292140047809600230' };
const SC = [4.4, 2.6]; // slot row centre
const SW = 1.2; // slot width
const sx = (i) => SC[0] + (i - 3.5) * (SW + 0.1);
const slotVals = (filled) => Array.from({ length: 8 }, (_, i) => (filled[i] ? { v: filled[i], color: 'butter' } : { v: '', empty: true }));
const slots = (filled, extra = {}) => ({ id: 'slots', type: 'cells', at: SC, values: slotVals(filled), cellW: SW, fontSize: 11.5, label: '8 slots', ...extra });
const hasher = { id: 'hash', type: 'machine', at: [-1.6, -0.6], w: 2.4, d: 2.4, label: 'hash()', chipLabel: '#', labelSize: 15 };
const calc = (lines, extra = {}) => ({ id: 'calc', type: 'screen', at: [5.2, -2.4], w: 5.8, rows: 4, title: 'Python shell', lines, dim: false, ...extra });
const HK0 = [-4.4, -0.6, 0];
const HIN = [-1.6, -0.6, 0.8];
const slotTop = (i) => [sx(i), SC[1], 0.4];
const FILLED3 = { 4: 'apple', 2: 'pear', 5: 'fig' };

const howDictsWork = {
  id: 'how-dicts-work',
  title: 'How a Dictionary Finds a Key',
  summary:
    'Why d[key] is fast even with millions of entries: the key is hashed to a number, the number picks a slot, and Python looks only there.',
  minutes: 10,
  learn: [
    '`hash()` turns a key into an integer',
    'The hash picks a slot: no searching',
    'Collisions are resolved by probing other slots',
    'Keys must be hashable (immutable)',
  ],
  steps: [
    /* 1 */
    {
      short: 'Search',
      kind: 'concept',
      title: 'Searching a list means comparing',
      body: [
        '`"sloe" in fruits` on a **list** compares the target with item 0, then item 1, and so on, until it finds a match or runs out. The work grows with the length: **linear search**.',
        'A dict answers the same question about its keys almost instantly, however many entries it has. The rest of this lesson shows how.',
      ],
      blocks: [
        { type: 'table', head: ['1,000,000 items', 'time for `x in …`'], rows: [['list (worst case)', 'about 4 ms'], ['dict or set', 'about 0.00002 ms']] },
        { type: 'callout', tone: 'info', text: 'Measured with `timeit` on CPython 3.12. Your numbers will differ; the gap of many thousands of times will not.' },
      ],
      scene: {
        items: [
          list('fruits', [3, 1.2], ['"apple"', '"pear"', '"fig"', '"kiwi"', '"plum"', '"sloe"'], { color: 'butter', label: 'fruits (a list)', highlight: 5, cellW: 1.4 }),
          keyChip('probe', '"sloe"', [fx(5), 0.3, 0.35], { opacity: 0 }),
          { id: 'cmp', type: 'chip', at: [3, -1.4], text: '6 comparisons', color: 'rose', upright: true },
        ],
        focus: ['fruits', 'probe', 'cmp'],
        timeline: {
          tracks: [
            ...walk('probe', [0, 1, 2, 3, 4, 5].map((c) => ({ id: 'fruits', cell: c, offset: [0, -0.9, 0] })), { hits: [false, false, false, false, false, true], at: 300, hop: 300, pause: 400 }),
            { target: 'fruits', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, 5], at: 300, dur: 4200 },
            { target: 'cmp', do: 'steps', prop: 'text', values: [1, 2, 3, 4, 5, 6].map((n) => `${n} comparison${n > 1 ? 's' : ''}`), at: 300, dur: 4200 },
          ],
          duration: 5800,
        },
      },
    },

    /* 2 */
    {
      short: 'hash()',
      kind: 'how',
      title: 'hash() turns a key into a number',
      learn: 0,
      body: [
        'Every key goes through **`hash()`**, a function that turns an object into a large integer. Equal keys always give equal hashes; different keys almost always give different ones.',
        'For strings the hash is **randomised** each time Python starts (a security measure), so your numbers will differ. Within one run they never change.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> hash("apple")', H.apple, '>>> hash(42)', '42'] }],
      scene: {
        items: [
          hasher,
          keyChip('k', '"apple"', HK0),
          { id: 'hv', type: 'chip', at: [0.4, 3.6, 0], text: H.apple, color: 'mint', upright: true },
          calc(['>>> hash("apple")', H.apple]),
        ],
        focus: ['hash', 'k', 'hv', 'calc'],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [HK0, HIN], at: 300, dur: 1000 },
            { target: 'k', do: 'hide', at: 1300, dur: 200 },
            { target: 'hash', do: 'pulse', at: 1400 },
            { target: 'hv', do: 'show', at: 1900 },
            { target: 'hv', do: 'move', path: [HIN, [0.4, 3.6, 0]], at: 1900, dur: 900 },
            { target: 'calc', do: 'steps', prop: 'lines', values: [['>>> hash("apple")'], ['>>> hash("apple")', H.apple]], at: 0, dur: 3800 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 */
    {
      short: 'Slot',
      kind: 'how',
      title: 'The hash picks a slot',
      learn: 1,
      body: [
        'A small dict keeps its entries in a table of **8 slots**. Python reduces the hash to a slot number, in effect `hash % 8`, and stores the entry **there**.',
        '`"apple"` lands in slot 4. `"pear"` and `"fig"` go through the same steps and land in slots 2 and 5. The slot depends only on the key.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> hash("apple") % 8', '4', '>>> hash("pear") % 8, hash("fig") % 8', '(2, 5)'] },
        { type: 'callout', tone: 'info', text: 'We draw only the key in each slot. The real table keeps the value too; step 6 shows its true layout.' },
      ],
      scene: {
        items: [
          hasher,
          slots(FILLED3, { highlight: 4 }),
          keyChip('k', '"apple"', HK0),
          { id: 'hv', type: 'chip', at: slotTop(4), text: '% 8 → 4', color: 'mint', upright: true },
          calc(['>>> hash("apple") % 8', '4', '>>> hash("pear") % 8, hash("fig") % 8', '(2, 5)']),
        ],
        focus: ['slots', 'hv', 'hash'],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [HK0, HIN], at: 200, dur: 800 },
            { target: 'k', do: 'hide', at: 1000, dur: 200 },
            { target: 'hv', do: 'show', at: 1200 },
            { target: 'hv', do: 'move', path: [HIN, [sx(4), SC[1], 1.6], slotTop(4)], at: 1200, dur: 1200 },
            { target: 'hv', do: 'hide', at: 2500, dur: 200 },
            { target: 'slots', do: 'steps', prop: 'values', values: [slotVals({}), slotVals({ 4: 'apple' }), slotVals({ 4: 'apple', 2: 'pear' }), slotVals(FILLED3)], at: 0, dur: 4400 },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [-1, 4, 2, 5], at: 0, dur: 4400 },
            { target: 'calc', do: 'steps', prop: 'lines', values: [['>>> hash("apple") % 8'], ['>>> hash("apple") % 8', '4'], ['>>> hash("apple") % 8', '4', '>>> hash("pear") % 8, hash("fig") % 8', '(2, 5)']], at: 0, dur: 3300 },
          ],
          duration: 5800,
        },
      },
    },

    /* 4 */
    {
      short: 'Lookup',
      kind: 'how',
      title: 'Lookup: hash, jump, compare',
      learn: 1,
      body: [
        '`stock["fig"]` repeats the recipe: hash `"fig"`, reduce it to slot **5**, jump there, and check with `==` that the key stored there really is `"fig"`. It is, so the value comes back.',
        'One hash and usually one comparison, whether the dict holds 3 entries or 3 million. That is why dict lookup is **O(1) on average**.',
      ],
      blocks: [{ type: 'sequence', items: ['`hash("fig")` → slot 5', 'jump to slot 5', 'stored key `== "fig"`? yes', 'return the value `2`'] }],
      scene: {
        items: [
          hasher,
          slots(FILLED3, { highlight: 5 }),
          keyChip('k', '"fig"', HK0),
          { id: 'hv', type: 'chip', at: slotTop(5), text: 'slot 5', color: 'mint', upright: true },
          valChip('v', '2', [sx(5) + 0.4, SC[1] + 2.2, 0]),
          { id: 'eq', type: 'bubble', at: [sx(5), SC[1], 0.4], text: '"fig" == "fig" ✓', tone: 'accent', offset: [70, -70], size: 13 },
        ],
        focus: ['slots', 'hv', 'v', 'eq'],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [HK0, HIN], at: 200, dur: 800 },
            { target: 'k', do: 'hide', at: 1000, dur: 200 },
            { target: 'hv', do: 'show', at: 1200 },
            { target: 'hv', do: 'move', path: [HIN, [sx(5), SC[1], 1.6], slotTop(5)], at: 1200, dur: 1200 },
            { target: 'hv', do: 'hide', at: 2500, dur: 200 },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [-1, 5], at: 0, dur: 4800 },
            { target: 'eq', do: 'show', at: 2600 },
            { target: 'v', do: 'show', at: 3300 },
            { target: 'v', do: 'move', path: [slotTop(5), [sx(5) + 0.4, SC[1] + 2.2, 0]], at: 3300, dur: 800 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 */
    {
      short: 'Collision',
      kind: 'problem',
      title: 'Two keys, one slot: a collision',
      learn: 2,
      body: [
        'Eight slots, endless keys: sometimes two keys reduce to the same slot. `"kiwi"` also maps to slot **2**, already taken by `"pear"`. The keys differ (`==` says no), so this is a **collision**.',
        'Python then **probes**: it computes another slot from the hash’s remaining bits and tries there. Slot 3 is free, so `"kiwi"` is stored in slot 3. A later lookup follows exactly the same path.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> hash("kiwi") % 8', '2'] },
        { type: 'callout', tone: 'info', text: 'CPython’s probe rule: `perturb >>= 5`, then `slot = (5 * slot + 1 + perturb) % size`, where `perturb` starts as the full hash. For `"kiwi"` that gives slot 3. Simplified here to "try another slot".' },
      ],
      scene: {
        items: [
          hasher,
          slots({ ...FILLED3, 3: 'kiwi' }, { highlight: 3 }),
          { id: 'hv', type: 'chip', at: slotTop(3), text: '"kiwi"', color: 'accent', upright: true },
          { id: 'eq', type: 'bubble', at: [sx(2), SC[1], 0.4], text: '"pear" == "kiwi"? ✗', tone: 'dark', offset: [-60, -80], size: 13 },
        ],
        focus: ['slots', 'hv', 'eq'],
        timeline: {
          tracks: [
            { target: 'hv', do: 'move', path: [HIN, [sx(2), SC[1], 1.6], [sx(2), SC[1], 0.9]], at: 300, dur: 1200 },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [-1, 2, 3], at: 0, dur: 4200 },
            { target: 'eq', do: 'show', at: 1500 },
            { target: 'hv', do: 'move', path: [[sx(2), SC[1], 0.9], [sx(2.5), SC[1], 1.4], slotTop(3)], at: 2700, dur: 900 },
            { target: 'hv', do: 'hide', at: 3700, dur: 200 },
            { target: 'slots', do: 'steps', prop: 'values', values: [slotVals(FILLED3), slotVals({ ...FILLED3, 3: 'kiwi' })], at: 2200, dur: 3000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 6 */
    {
      short: 'Layout',
      kind: 'depth',
      title: 'Slots point into an ordered entry list',
      body: [
        'We simplified one thing. In CPython the slots hold only small **numbers**. Each points to a row of a separate **entries** array, which stores keys and values in **insertion order**. That is why dicts remember the order you added keys.',
        'When two thirds of the slots are used, the dict **grows**: here the 6th key triggers a resize to 16 slots, and every key is placed again.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> import sys', '>>> d = {}', '>>> for i in range(6):', '...     d[str(i)] = i', '...     print(sys.getsizeof(d), end=" ")', '184 184 184 184 184 272'] }],
      scene: {
        items: [
          slots({ 4: '0', 2: '1', 5: '2', 3: '3' }, { label: 'slots → entry number', color: 'sky', highlight: 3 }),
          {
            id: 'entries',
            type: 'grid',
            at: [4.4, -2],
            title: 'entries (insertion order)',
            head: ['#', 'key', 'value'],
            rows: [['0', '"apple"', '3'], ['1', '"pear"', '5'], ['2', '"fig"', '2'], ['3', '"kiwi"', '4']],
            highlight: 3,
            dim: false,
          },
        ],
        links: [ref('l-e', { id: 'slots', cell: 3 }, { id: 'entries', row: 3 }, { color: 'accent', route: 'direct' })],
        focus: ['slots', 'entries'],
        timeline: {
          tracks: [
            { target: 'entries', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 300, dur: 2400, ease: 'linear' },
            { target: 'slots', do: 'steps', prop: 'values', values: [slotVals({}), slotVals({ 4: '0' }), slotVals({ 4: '0', 2: '1' }), slotVals({ 4: '0', 2: '1', 5: '2' }), slotVals({ 4: '0', 2: '1', 5: '2', 3: '3' })], at: 0, dur: 3000 },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [-1, 4, 2, 5, 3], at: 0, dur: 3000 },
            { target: 'entries', do: 'steps', prop: 'highlight', values: [-1, 0, 1, 2, 3], at: 0, dur: 3000 },
            { target: 'l-e', do: 'show', at: 2600 },
          ],
          duration: 5400,
        },
      },
    },

    /* 7 */
    {
      short: 'Hashable',
      kind: 'problem',
      title: 'Keys must be hashable',
      learn: 3,
      body: [
        'A key’s slot comes from its hash. If a key could change after insertion, its hash would change too, and the dict would look in the **wrong slot** forever.',
        'So Python refuses mutable keys: lists, dicts and sets are **unhashable**. Immutable objects such as numbers, strings and tuples of immutables can be keys.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> d = {}', '>>> d[[1, 2]] = "x"', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "TypeError: unhashable type: 'list'", '>>> d[(1, 2)] = "x"     # a tuple is fine'] },
      ],
      scene: {
        items: [
          hasher,
          slots(FILLED3),
          { id: 'bad', type: 'chip', at: [-4.4, -0.6, 0], text: '[1, 2]', color: 'rose', upright: true },
          { id: 'good', type: 'chip', at: [sx(7), SC[1], 0.4], text: '(1, 2)', color: 'peach', upright: true },
          { id: 'err', type: 'bubble', at: [-1.6, -0.6, 0.8], text: "TypeError: unhashable type: 'list'", tone: 'dark', offset: [-20, -90], size: 13 },
        ],
        focus: ['bad', 'good', 'hash', 'err'],
        timeline: {
          tracks: [
            { target: 'bad', do: 'move', path: [HK0, [-2.8, -0.6, 0.6], HK0], at: 300, dur: 1400 },
            { target: 'hash', do: 'blink', times: 2, at: 900, dur: 600 },
            { target: 'err', do: 'show', at: 1100 },
            { target: 'good', do: 'show', at: 2600 },
            { target: 'good', do: 'move', path: [[-4.4, 1.4, 0], HIN, [sx(7), SC[1], 1.6], [sx(7), SC[1], 0.4]], at: 2600, dur: 1800 },
          ],
          duration: 6000,
        },
      },
    },

    /* 8 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Hash, slot, compare',
      body: [
        'A dict is a **hash table**: the key’s hash chooses a slot, probing settles collisions, and `==` confirms the match. That gives average **O(1)** lookups, at the price of requiring hashable keys.',
      ],
      blocks: [
        { type: 'checklist', items: ['`hash(key)` → integer, fixed for the run', 'slot from the hash; jump, don’t search', 'collision → probe another slot', 'keys must be hashable; `list` keys raise `TypeError`', 'entries are kept in insertion order'] },
      ],
      scene: {
        items: [hasher, slots({ ...FILLED3, 3: 'kiwi' }), keyChip('k', '"pear"', HK0), { id: 'hv', type: 'chip', at: slotTop(2), text: 'slot 2', color: 'mint', upright: true }],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [HK0, HIN], at: 300, dur: 800 },
            { target: 'k', do: 'hide', at: 1100, dur: 200 },
            { target: 'hv', do: 'show', at: 1300 },
            { target: 'hv', do: 'move', path: [HIN, [sx(2), SC[1], 1.6], slotTop(2)], at: 1300, dur: 1100 },
            { target: 'hv', do: 'hide', at: 2500, dur: 200 },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [-1, 2], at: 0, dur: 4800 },
          ],
          duration: 5400,
        },
      },
    },
  ],
};

/* ════════════════════════ 6. tuples-and-unpacking ════════════════════════ */

const TP = [3.4, 0.6];
const tuple = (values, extra = {}) => ({ id: 'tp', type: 'cells', at: TP, values, cellW: 0.9, color: 'peach', label: 'tuple', ...extra });
const obj = (id, at, label, extra = {}) => ({ id, type: 'box', at, w: 1.1, d: 1.1, h: 0.8, color: 'mint', label, sub: 'int', labelSize: 15, ...extra });
const tpTag = (name = 'point', extra = {}) => tag('n-t', [-0.8, 1.8], name, 'tp', extra);
const SWAP_A = [2.2, 0.2];
const SWAP_B = [5.2, 0.2];

const tuplesAndUnpacking = {
  id: 'tuples-and-unpacking',
  title: 'Tuples and Unpacking',
  summary:
    'A tuple is a list that can never change. Tuples group a fixed handful of values, and unpacking takes them apart again: one assignment, several names.',
  minutes: 9,
  learn: [
    'A tuple is an immutable sequence',
    'The comma makes the tuple',
    'Unpacking binds several names at once',
    'Tuples can be dict keys; lists cannot',
  ],
  steps: [
    /* 1 */
    {
      short: 'Tuple',
      kind: 'concept',
      title: 'A tuple is a sequence that cannot change',
      learn: 0,
      body: [
        'A **tuple** is written with parentheses: `point = (3, 4)`. Like a list, it is an ordered sequence: you can index it, slice it, loop over it and take its `len`.',
        'Unlike a list it is **immutable**. Once created, its slots can never be reassigned, and it has no `append` or `remove`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> point = (3, 4)', '>>> point[0]', '3', '>>> point[0] = 5', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "TypeError: 'tuple' object does not support item assignment"] },
      ],
      scene: {
        items: [
          tuple(['3', '4']),
          tpTag(),
          { id: 'five', type: 'chip', at: [TP[0] - 0.5, TP[1], 2.2], text: '5', color: 'rose', size: 'md' },
          { id: 'err', type: 'bubble', at: [TP[0] - 0.5, TP[1], 0.4], text: 'TypeError: no item assignment', tone: 'dark', offset: [60, -90], size: 13 },
        ],
        focus: ['tp', 'five', 'err'],
        timeline: {
          tracks: [
            { target: 'tp', do: 'steps', prop: 'highlight', values: [0, -1], at: 300, dur: 1600 },
            { target: 'five', do: 'show', at: 1400 },
            { target: 'five', do: 'move', path: [[TP[0] - 0.5, TP[1], 2.2], [TP[0] - 0.5, TP[1], 0.6], [TP[0] - 0.5, TP[1], 1.6]], at: 1400, dur: 1100 },
            { target: 'tp', do: 'blink', times: 2, at: 2000, dur: 500 },
            { target: 'err', do: 'show', at: 2100 },
          ],
          duration: 5200,
        },
      },
    },

    /* 2 */
    {
      short: 'Comma',
      kind: 'how',
      title: 'The comma makes the tuple',
      learn: 1,
      body: [
        'Parentheses are mostly decoration: it is the **comma** that builds a tuple. `t = 1, 2, 3` packs three values into one tuple. This is called **packing**.',
        'The catch is a single item. `(5)` is just the number 5 in brackets; a one-item tuple needs a trailing comma: `(5,)`. An empty tuple is `()`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> t = 1, 2, 3', '>>> t', '(1, 2, 3)', '>>> type((5)), type((5,))', "(<class 'int'>, <class 'tuple'>)"] },
      ],
      scene: {
        items: [
          tuple(['1', '2', '3']),
          tpTag('t'),
          { id: 'c-int', type: 'chip', at: [2.2, 5.8], text: '(5) → int', color: 'mint', upright: true },
          { id: 'c-tup', type: 'chip', at: [4.8, 3.2], text: '(5,) → tuple', color: 'peach', upright: true },
        ],
        focus: ['tp', 'c-int', 'c-tup'],
        timeline: {
          tracks: [
            { target: 'tp', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 300, dur: 1500, ease: 'linear' },
            { target: 'tp', do: 'pulse', at: 1900 },
            { target: 'c-int', do: 'show', at: 2600 },
            { target: 'c-tup', do: 'show', at: 3300 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 */
    {
      short: 'Unpack',
      kind: 'how',
      title: 'Unpacking binds several names',
      learn: 2,
      body: [
        '`x, y = point` is **unpacking**: Python takes the items of the tuple in order and binds one name to each. `x` gets item 0, `y` gets item 1.',
        'The counts must match. Too few or too many names raises a `ValueError` that says how many values were expected.',
      ],
      blocks: [
        { type: 'code', title: 'unpack.py', code: 'point = (3, 4)\nx, y = point\nprint(x, y)    # 3 4' },
        { type: 'terminal', title: 'Python shell', lines: ['>>> x, y, z = point', 'ValueError: not enough values to unpack (expected 3, got 2)'] },
      ],
      scene: {
        items: [
          tuple(['3', '4']),
          tpTag(),
          tag('n-x', [1.8, 3.8], 'x', { id: 'tp', cell: 0 }, { color: 'accent' }),
          tag('n-y', [6.6, 2.4], 'y', { id: 'tp', cell: 1 }, { color: 'accent' }),
        ],
        focus: ['tp', 'n-x', 'n-y'],
        timeline: {
          tracks: [
            { target: 'n-x', do: 'show', at: 600 },
            { target: 'tp', do: 'steps', prop: 'highlight', values: [0, 1, -1], at: 600, dur: 2700 },
            { target: 'n-y', do: 'show', at: 1500 },
          ],
          duration: 4600,
        },
      },
    },

    /* 4 */
    {
      short: 'Swap',
      kind: 'example',
      title: 'Swap two names in one line',
      learn: 2,
      body: [
        '`a, b = b, a` swaps two variables without a temporary. Python evaluates the **whole right side first**, the objects of `b` and `a`, and only then rebinds the names on the left.',
        'No object moves or changes. The two tags simply trade objects.',
      ],
      blocks: [
        { type: 'code', title: 'swap.py', code: 'a = 1\nb = 2\na, b = b, a\nprint(a, b)    # 2 1' },
        { type: 'callout', tone: 'info', text: 'Under the hood CPython 3.12 does not even build a tuple here. At module level it loads both values and runs one `SWAP` instruction; inside a function it simply reorders the two stores (see `dis.dis`).' },
      ],
      scene: {
        items: [
          obj('o1', SWAP_A, '1'),
          obj('o2', SWAP_B, '2'),
          tag('n-a', [0.6, -1.6], 'a', 'o2'),
          tag('n-b', [3.6, -1.6], 'b', 'o1'),
        ],
        focus: ['n-a', 'n-b', 'o1', 'o2'],
        timeline: {
          tracks: [
            { target: 'o2', do: 'pulse', at: 400 },
            { target: 'o1', do: 'pulse', at: 900 },
            { target: 'n-a', do: 'steps', prop: 'to', values: ['o1', 'o2'], at: 0, dur: 3200 },
            { target: 'n-b', do: 'steps', prop: 'to', values: ['o2', 'o1'], at: 0, dur: 3200 },
          ],
          duration: 5000,
        },
      },
    },

    /* 5 */
    {
      short: 'Return',
      kind: 'example',
      title: 'Returning several values',
      body: [
        'A function returns exactly one object. To hand back two results, return a **tuple**: `return smallest, largest` packs them, thanks to the comma.',
        'The caller unpacks the tuple straight into two names. Packing on one side, unpacking on the other.',
      ],
      blocks: [
        { type: 'code', title: 'minmax.py', code: 'def min_max(nums):\n    return min(nums), max(nums)\n\nlo, hi = min_max([3, 8, 1])\nprint(lo, hi)    # 1 8', highlight: [2, 4] },
      ],
      scene: {
        items: [
          { id: 'fn', type: 'box', at: [-0.6, -1.4], w: 2, d: 2, h: 1.1, color: 'lilac', label: 'min_max', labelSize: 14, mono: true },
          tuple(['1', '8']),
          tag('n-lo', [1.8, 3.8], 'lo', { id: 'tp', cell: 0 }),
          tag('n-hi', [6.6, 2.4], 'hi', { id: 'tp', cell: 1 }),
        ],
        focus: ['fn', 'tp', 'n-lo', 'n-hi'],
        timeline: {
          tracks: [
            { target: 'fn', do: 'pulse', at: 300 },
            { target: 'tp', do: 'show', at: 900 },
            { target: 'tp', do: 'move', path: [[-0.6, -1.4, 1.1], [TP[0], TP[1], 0]], at: 900, dur: 1100 },
            { target: 'n-lo', do: 'show', at: 2300 },
            { target: 'n-hi', do: 'show', at: 2700 },
          ],
          duration: 4800,
        },
      },
    },

    /* 6 */
    {
      short: 'Keys',
      kind: 'tradeoff',
      title: 'Tuple or list?',
      learn: 3,
      body: [
        'Use a **list** for a collection that grows and changes: scores, words, tasks. Use a **tuple** for a fixed group whose positions mean something: a point `(x, y)`, a date, a record.',
        'Because a tuple of immutable values is **hashable**, it can be a dict key or a set member. A list never can.',
      ],
      blocks: [
        { type: 'code', title: 'board.py', code: 'board = {(0, 0): "start", (2, 1): "goal"}\nprint(board[(2, 1)])    # goal' },
        { type: 'compare', left: { title: 'list', items: ['mutable', 'many items of one kind', 'not hashable'] }, right: { title: 'tuple', items: ['immutable', 'fixed fields by position', 'hashable (if its items are)'] } },
      ],
      scene: {
        items: [
          { id: 'd', type: 'table', at: [4, -1.4], title: 'board', color: 'butter', rows: [['(0, 0)', '"start"'], ['(2, 1)', '"goal"']], w: 3.6, fontSize: 14, highlight: 1 },
          tag('n-d', [-0.6, 1.6], 'board', 'd'),
          { id: 'k', type: 'chip', at: [1.2, 3.4], text: '(2, 1)', color: 'peach', upright: true },
          { id: 'v', type: 'chip', at: [6.8, 2.6], text: '"goal"', color: 'butter', upright: true },
        ],
        focus: ['d', 'k', 'v'],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [[1.2, 3.4, 0], [4, -0.8, 1.2]], at: 300, dur: 1000 },
            { target: 'k', do: 'hide', at: 1300, dur: 200 },
            { target: 'd', do: 'steps', prop: 'highlight', values: [-1, 1], at: 0, dur: 2800 },
            { target: 'v', do: 'show', at: 1700 },
            { target: 'v', do: 'move', path: [[4, -0.8, 1.2], [6.8, 2.6, 0]], at: 1700, dur: 900 },
          ],
          duration: 4800,
        },
      },
    },

    /* 7 */
    {
      short: 'Inside',
      kind: 'problem',
      title: 'Immutable, but its items may not be',
      body: [
        'A tuple’s slots hold **references**, and those can never be replaced. But if a slot refers to a list, that list itself can still change.',
        '`t[1].append(4)` mutates the list, not the tuple, so it works. Such a tuple is no longer safely hashable: `hash(t)` fails, so it cannot be a dict key.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> t = (1, [2, 3])', '>>> t[1].append(4)', '>>> t', '(1, [2, 3, 4])', '>>> hash(t)', "TypeError: unhashable type: 'list'"] },
      ],
      scene: {
        items: [
          tuple(['1', DOT]),
          tpTag('t'),
          list('inner', [TP[0] + 1, TP[1] - 3], ['2', '3', '4'], { label: 'list', highlight: 2 }),
        ],
        links: [ref('l-in', { id: 'tp', cell: 1 }, 'inner', { color: 'peach' })],
        focus: ['tp', 'inner'],
        timeline: {
          tracks: [
            { target: 'inner', do: 'steps', prop: 'values', values: [['2', '3'], ['2', '3', '4']], at: 0, dur: 3000 },
            { target: 'inner', do: 'set', prop: 'highlight', value: -1, at: 0 },
            { target: 'inner', do: 'set', prop: 'highlight', value: 2, at: 1500 },
            { target: 'tp', do: 'pulse', at: 2600 },
          ],
          duration: 4800,
        },
      },
    },

    /* 8 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Pack with commas, unpack with names',
      body: [
        'A tuple is a fixed, immutable sequence. Commas **pack** values into one; a comma-separated list of names **unpacks** them again. That one idea gives you swaps, multiple return values and hashable composite keys.',
      ],
      blocks: [
        { type: 'checklist', items: ['`(3, 4)`, `3, 4` and `(5,)` are tuples; `(5)` is not', 'No item assignment, no `append`', '`x, y = pair` unpacks; counts must match', '`a, b = b, a` swaps', 'Hashable tuples can be dict keys'] },
      ],
      scene: {
        items: [tuple(['3', '4']), tpTag(), tag('n-x', [1.8, 3.8], 'x', { id: 'tp', cell: 0 }, { color: 'accent' }), tag('n-y', [6.6, 2.4], 'y', { id: 'tp', cell: 1 }, { color: 'accent' })],
        timeline: {
          tracks: [
            { target: 'tp', do: 'pulse', at: 300 },
            { target: 'n-x', do: 'show', at: 900 },
            { target: 'n-y', do: 'show', at: 1400 },
          ],
          duration: 4200,
        },
      },
    },
  ],
};

/* ════════════════════════ 7. sets ════════════════════════ */

// The Venn diagram: two overlapping floor zones; member pills stand in their regions. The set names float
// as captions at the outer corners, where no member can cover them.
const VA = { id: 'za', type: 'zone', at: [0, 0], w: 5, d: 3.8, color: 'sky', dim: false };
const VB = { id: 'zb', type: 'zone', at: [3.4, 0], w: 5, d: 3.8, color: 'lilac', dim: false };
const VNAMES = [
  { id: 'cap-a', type: 'caption', at: [-3.2, 2.4], text: 'python', plate: 'sky', dim: false },
  { id: 'cap-b', type: 'caption', at: [6.6, -2.4], text: 'chess', plate: 'lilac', dim: false },
];
const MEMBERS = { ada: [-1.4, -0.7], grace: [-1.2, 0.8], tim: [1.7, -0.7], ken: [1.7, 0.8], alan: [4.8, 0] };
const member = (n, extra = {}) => ({ id: `m-${n}`, type: 'chip', at: MEMBERS[n], text: `"${n}"`, color: 'butter', upright: true, ...extra });
const venn = (lit = [], extra = {}) => [
  VA,
  VB,
  ...VNAMES,
  ...Object.keys(MEMBERS).map((n) => member(n, lit.includes(n) ? { color: 'accent' } : extra)),
];
const vres = (lines, extra = {}) => ({ id: 'res', type: 'screen', at: [1.7, -4], w: 6.6, rows: 2, title: 'Python shell', lines, dim: false, ...extra });
const litTracks = (names, at) => names.map((n, i) => ({ target: `m-${n}`, do: 'set', prop: 'color', value: 'accent', at: at + i * 250 }));
// the set as a hash table (PYTHONHASHSEED=0 slots: tim 2, grace 3, ada 5, ken 6)
const SET_SLOTS = { 2: 'tim', 3: 'grace', 5: 'ada', 6: 'ken' };

const sets = {
  id: 'sets',
  title: 'Sets',
  summary:
    'A set is a bag of unique values with no order, built on the same hash table as a dict. Membership tests are instant, and the set operators answer Venn-diagram questions in one line.',
  minutes: 9,
  learn: [
    'A set stores each value at most once',
    'Sets are hash tables: `in` is fast, order is not kept',
    'Add and remove members',
    'Union, intersection and difference',
  ],
  steps: [
    /* 1 */
    {
      short: 'Unique',
      kind: 'concept',
      title: 'A set keeps each value once',
      learn: 0,
      body: [
        'A **set** is a collection of **unique** values, written with braces: `{3, 1, 2}`. Adding a value that is already there changes nothing.',
        'So `set(a_list)` is the quickest way to drop duplicates. Note that `{}` is an empty **dict**; an empty set is written `set()`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> votes = [3, 1, 3, 2, 1]', '>>> set(votes)', '{1, 2, 3}', '>>> len(set(votes))', '3', '>>> type({})', "<class 'dict'>"] },
      ],
      scene: {
        items: [
          list('votes', [1, -1.6], ['3', '1', '3', '2', '1'], { label: 'list', color: 'paper' }),
          { id: 'zs', type: 'zone', at: [1, 2.2], w: 5, d: 2.6, label: 'set', color: 'accent' },
          ...[
            ['v3', '3', 0],
            ['v1', '1', 1],
            ['v2', '2', 2],
          ].map(([id, t, i]) => ({ id, type: 'chip', at: [-0.4 + i * 1.4, 2.2], text: t, color: 'mint', size: 'md' })),
          { id: 'dup1', type: 'chip', at: [1, -1.6, 0.32], text: '3', color: 'rose', size: 'md' },
          { id: 'dup2', type: 'chip', at: [3, -1.6, 0.32], text: '1', color: 'rose', size: 'md' },
        ],
        focus: ['zs', 'v1', 'v2', 'v3', 'dup1', 'dup2'],
        timeline: {
          tracks: [
            { target: 'v3', do: 'move', path: [[-1, -1.6, 0.4], [-0.4, 2.2, 0]], at: 300, dur: 700 },
            { target: 'v1', do: 'move', path: [[0, -1.6, 0.4], [1, 2.2, 0]], at: 800, dur: 700 },
            { target: 'dup1', do: 'move', path: [[1, -1.6, 0.4], [-0.2, 1.4, 0.9], [-0.2, 1.4, 0.9]], at: 1300, dur: 800 },
            { target: 'dup1', do: 'hide', at: 2100, dur: 300 },
            { target: 'v2', do: 'move', path: [[2, -1.6, 0.4], [2.4, 2.2, 0]], at: 2200, dur: 700 },
            { target: 'dup2', do: 'move', path: [[3, -1.6, 0.4], [1.2, 1.4, 0.9], [1.2, 1.4, 0.9]], at: 2700, dur: 800 },
            { target: 'dup2', do: 'hide', at: 3500, dur: 300 },
            { target: 'zs', do: 'pulse', at: 3900 },
          ],
          duration: 5400,
        },
      },
    },

    /* 2 */
    {
      short: 'Hashed',
      kind: 'how',
      title: 'A set is a dict without values',
      learn: 1,
      body: [
        'A set is built like a dict: a **hash table** of slots. Each member is hashed to choose its slot; there is simply no value stored next to it.',
        'So `x in s` is as fast as a dict lookup: hash, jump, compare, done. The same rule applies too: members must be **hashable**, so a set cannot contain lists.',
      ],
      blocks: [
        { type: 'code', title: 'club.py', code: 'python = {"ada", "grace", "tim", "ken"}\nprint("ken" in python)     # True, found in one jump\nprint("eve" in python)     # False' },
        { type: 'callout', tone: 'tip', text: 'Need to test membership many times? Convert the list to a set once, then use `in` on the set.' },
      ],
      scene: {
        items: [
          hasher,
          slots(SET_SLOTS, { highlight: 6, label: 'the set python' }),
          keyChip('k', '"ken"', HK0),
          { id: 'hv', type: 'chip', at: slotTop(6), text: 'slot 6', color: 'mint', upright: true },
          { id: 'eq', type: 'bubble', at: [sx(6), SC[1], 0.4], text: 'found: True', tone: 'accent', offset: [70, -70], size: 13 },
        ],
        focus: ['slots', 'hv', 'eq'],
        timeline: {
          tracks: [
            { target: 'k', do: 'move', path: [HK0, HIN], at: 200, dur: 800 },
            { target: 'k', do: 'hide', at: 1000, dur: 200 },
            { target: 'hv', do: 'show', at: 1200 },
            { target: 'hv', do: 'move', path: [HIN, [sx(6), SC[1], 1.6], slotTop(6)], at: 1200, dur: 1200 },
            { target: 'hv', do: 'hide', at: 2500, dur: 200 },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [-1, 6], at: 0, dur: 4800 },
            { target: 'eq', do: 'show', at: 2600 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 */
    {
      short: 'No order',
      kind: 'problem',
      title: 'A set has no order and no indices',
      learn: 1,
      body: [
        'A set iterates in **slot order**, which comes from the hashes, not from the order you wrote. For strings that order can even change from one run to the next.',
        'There is no "first" member, so `s[0]` is an error. When you need a stable order, use `sorted(s)`, which returns a new **list**.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> python = {"ada", "grace", "tim", "ken"}', '>>> python', "{'tim', 'grace', 'ada', 'ken'}", '>>> python[0]', "TypeError: 'set' object is not subscriptable", '>>> sorted(python)', "['ada', 'grace', 'ken', 'tim']"] },
        { type: 'callout', tone: 'info', text: 'The printed order above is from one run. Yours will likely differ.' },
      ],
      scene: {
        items: [
          slots(SET_SLOTS, { label: 'the set python' }),
          { id: 'order', type: 'screen', at: [4.4, -1.2], w: 6.4, rows: 2, title: 'print(python)', lines: ["{'tim', 'grace', 'ada', 'ken'}"], dim: false },
        ],
        focus: ['slots', 'order'],
        timeline: {
          tracks: [
            { target: 'slots', do: 'steps', prop: 'highlight', values: [2, 3, 5, 6, -1], at: 300, dur: 3400 },
            { target: 'order', do: 'steps', prop: 'lines', values: [['{\'tim\''], ["{'tim', 'grace'"], ["{'tim', 'grace', 'ada'"], ["{'tim', 'grace', 'ada', 'ken'}"]], at: 300, dur: 2700 },
          ],
          duration: 5000,
        },
      },
    },

    /* 4 */
    {
      short: 'Add',
      kind: 'how',
      title: 'Adding and removing members',
      learn: 2,
      body: [
        'Sets are mutable. `s.add(x)` inserts a member, and does nothing if it is already there. `s.remove(x)` deletes one and raises `KeyError` if it is missing.',
        '`s.discard(x)` removes quietly: no error when `x` is absent. Use it when "make sure it is gone" is all you need.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> s = {"ada"}', '>>> s.add("ken"); s.add("ken")', '>>> len(s)', '2', '>>> s.remove("bob")', "KeyError: 'bob'", '>>> s.discard("bob")     # no error'] },
      ],
      scene: {
        items: [
          { id: 'zs', type: 'zone', at: [1.4, 1], w: 5, d: 3, label: 'set s', color: 'accent' },
          member('ada', { at: [0.2, 1] }),
          member('ken', { at: [2.4, 1] }),
          { id: 'ken2', type: 'chip', at: [2.4, 1, 1.4], text: '"ken"', color: 'butter', upright: true },
          { id: 'bob', type: 'chip', at: [6, 2.4], text: '"bob"', color: 'rose', upright: true },
          { id: 'err', type: 'bubble', at: [5, 2.4, 0.3], text: "remove: KeyError\ndiscard: no error", tone: 'dark', offset: [70, -70], size: 13 },
        ],
        focus: ['zs', 'm-ken', 'ken2', 'bob', 'err'],
        timeline: {
          tracks: [
            { target: 'm-ken', do: 'show', at: 300 },
            { target: 'm-ken', do: 'move', path: [[2.4, -2.2, 0.8], [2.4, 1, 0]], at: 300, dur: 800 },
            { target: 'ken2', do: 'show', at: 1500 },
            { target: 'ken2', do: 'move', path: [[2.4, -2.2, 0.8], [2.4, 1, 0.6], [2.4, 1, 0.6]], at: 1500, dur: 800 },
            { target: 'ken2', do: 'hide', at: 2300, dur: 300 },
            { target: 'bob', do: 'move', path: [[6, 2.4, 0], [4.6, 2, 0.6], [6, 2.4, 0]], at: 2900, dur: 1000 },
            { target: 'err', do: 'show', at: 3400 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 */
    {
      short: 'Union',
      kind: 'how',
      title: 'Union: in either set',
      learn: 3,
      body: [
        'Set operators answer questions about two groups at once. Who is in the python club **or** the chess club? That is the **union**, `a | b`: every member of either set, each once.',
        'The result is a new set; neither operand changes.',
      ],
      blocks: [
        { type: 'code', title: 'clubs.py', code: 'python = {"ada", "grace", "tim", "ken"}\nchess = {"tim", "ken", "alan"}\nprint(sorted(python | chess))' },
        { type: 'output', text: "['ada', 'alan', 'grace', 'ken', 'tim']" },
      ],
      scene: {
        items: [...venn(Object.keys(MEMBERS)), vres(['>>> sorted(python | chess)', "['ada', 'alan', 'grace', 'ken', 'tim']"])],
        focus: ['za', 'zb', 'res', ...Object.keys(MEMBERS).map((n) => `m-${n}`)],
        timeline: {
          tracks: [
            ...Object.keys(MEMBERS).map((n) => ({ target: `m-${n}`, do: 'set', prop: 'color', value: 'butter', at: 0 })),
            { target: 'za', do: 'pulse', at: 300 },
            { target: 'zb', do: 'pulse', at: 700 },
            ...litTracks(['ada', 'grace', 'tim', 'ken', 'alan'], 1200),
            { target: 'res', do: 'steps', prop: 'lines', values: [['>>> sorted(python | chess)'], ['>>> sorted(python | chess)', "['ada', 'alan', 'grace', 'ken', 'tim']"]], at: 0, dur: 4400 },
          ],
          duration: 5400,
        },
      },
    },

    /* 6 */
    {
      short: 'Both',
      kind: 'how',
      title: 'Intersection: in both sets',
      learn: 3,
      body: [
        'Who plays in **both** clubs? The **intersection**, `a & b`, keeps only the values present in both sets: the overlap of the two circles.',
        'Under the hood Python loops over the smaller set and asks the other one `in` for each member: one fast hash lookup each.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> sorted(python & chess)', "['ken', 'tim']"] },
      ],
      scene: {
        items: [...venn(['tim', 'ken'], { opacity: 0.5, dim: false }), vres(['>>> sorted(python & chess)', "['ken', 'tim']"])],
        focus: ['m-tim', 'm-ken', 'res'],
        timeline: {
          tracks: [
            ...['ada', 'grace', 'alan'].map((n) => ({ target: `m-${n}`, do: 'tween', prop: 'opacity', from: 1, to: 0.5, at: 900, dur: 500 })),
            ...['tim', 'ken'].map((n) => ({ target: `m-${n}`, do: 'set', prop: 'color', value: 'butter', at: 0 })),
            ...litTracks(['tim', 'ken'], 1500),
            { target: 'res', do: 'steps', prop: 'lines', values: [['>>> sorted(python & chess)'], ['>>> sorted(python & chess)', "['ken', 'tim']"]], at: 0, dur: 4000 },
          ],
          duration: 5200,
        },
      },
    },

    /* 7 */
    {
      short: 'Difference',
      kind: 'how',
      title: 'Difference: in one but not the other',
      learn: 3,
      body: [
        'Who codes but does not play chess? The **difference**, `a - b`, keeps the members of `a` that are not in `b`. Order matters: `chess - python` is a different set.',
        'The **symmetric difference**, `a ^ b`, keeps what is in exactly one of the two: both outer parts of the diagram.',
      ],
      blocks: [
        { type: 'table', head: ['Expression', 'Result (sorted)'], rows: [['`python - chess`', "`['ada', 'grace']`"], ['`chess - python`', "`['alan']`"], ['`python ^ chess`', "`['ada', 'alan', 'grace']`"]] },
      ],
      scene: {
        items: [...venn(['ada', 'grace'], { opacity: 0.5, dim: false }), vres(['>>> sorted(python - chess)', "['ada', 'grace']"])],
        focus: ['m-ada', 'm-grace', 'res'],
        timeline: {
          tracks: [
            ...['tim', 'ken', 'alan'].map((n) => ({ target: `m-${n}`, do: 'tween', prop: 'opacity', from: 1, to: 0.5, at: 900, dur: 500 })),
            ...['ada', 'grace'].map((n) => ({ target: `m-${n}`, do: 'set', prop: 'color', value: 'butter', at: 0 })),
            ...litTracks(['ada', 'grace'], 1500),
            { target: 'res', do: 'steps', prop: 'lines', values: [['>>> sorted(python - chess)'], ['>>> sorted(python - chess)', "['ada', 'grace']"]], at: 0, dur: 4000 },
          ],
          duration: 5200,
        },
      },
    },

    /* 8 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Sets in one picture',
      body: [
        'A set is a hash table of unique, hashable members, with no order. Reach for it to remove duplicates, to test membership fast, and to compare two groups with `|`, `&`, `-` and `^`.',
      ],
      blocks: [
        { type: 'table', head: ['Operator', 'Keeps', 'Method form'], rows: [['`a | b`', 'in either', '`a.union(b)`'], ['`a & b`', 'in both', '`a.intersection(b)`'], ['`a - b`', 'in `a` only', '`a.difference(b)`'], ['`a ^ b`', 'in exactly one', '`a.symmetric_difference(b)`']] },
      ],
      scene: {
        items: [...venn()],
        timeline: {
          tracks: [
            ...litTracks(['ada', 'grace', 'tim', 'ken', 'alan'], 300),
            ...['ada', 'grace', 'alan'].map((n) => ({ target: `m-${n}`, do: 'set', prop: 'color', value: 'butter', at: 1900 })),
            ...['ada', 'grace', 'tim', 'ken', 'alan'].map((n) => ({ target: `m-${n}`, do: 'set', prop: 'color', value: 'butter', at: 3500 })),
            ...litTracks(['ada', 'grace'], 3500),
          ],
          duration: 5600,
        },
      },
    },
  ],
};

export default {
  id: 'references-dicts-tuples',
  number: 5,
  title: 'References, Dicts & Tuples',
  icon: 'link',
  summary: 'Names that point to objects, mutability, dictionaries and tuples.',
  source: 'MOOC.fi part 5',
  lessons: [nestedLists, aliasingAndCopying, mutatingArguments, dictionaries, howDictsWork, tuplesAndUnpacking, sets],
};
