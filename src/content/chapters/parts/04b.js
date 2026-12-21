// Lessons for chapter 04, group b. Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE1.md.
// Lessons 7–11: range, best-and-worst, formatting, immutability, larger-programs.
// Adapted from MOOC.fi programming-26, part 4 (CC BY-NC-SA 4.0), rewritten.

/* ───────── shared helpers ───────── */

// With cellW 0.9 and gap 0.1, cell i of an n-cell row centred on cx sits at cx + i − (n − 1) / 2.
const cellX = (i, n, cx = 0) => cx + i - (n - 1) / 2;
const CELL_TOP = 0.32;

// One `steps` track whose values change every `tick` ms.
const seq = (target, prop, values, at, tick) => ({ target, do: 'steps', prop, values, at, dur: tick * values.length });

// A marker (tag) hopping between x positions on a row at depth y: one small arc per hop.
const hops = (target, xs, y, at, tick, hopDur = 520, lift = 0.75) =>
  xs.slice(1).map((x, k) => ({
    target,
    do: 'move',
    path: [[xs[k], y, CELL_TOP], [(xs[k] + x) / 2, y, CELL_TOP + lift], [x, y, CELL_TOP]],
    at: at + (k + 1) * tick - hopDur,
    dur: hopDur,
  }));

/* ═════════════════════════ 7. range ═════════════════════════ */

const LINE_Y = 2.2;
const LINE_N = 11; // 0 … 10
const lineX = (v) => v; // the number line is placed so that number v sits at x = v
const lineCells = (inRange = [], stop = null, extra = {}) => ({
  id: 'line',
  type: 'cells',
  at: [5, LINE_Y],
  cellW: 0.9,
  values: Array.from({ length: LINE_N }, (_, v) => ({
    v: String(v),
    color: v === stop ? 'rose' : inRange.includes(v) ? 'mint' : 'paper',
  })),
  indices: false,
  ...extra,
});
const rangeCode = (code, extra = {}) => ({ id: 'rcode', type: 'code', at: [1.6, -1.6], title: 'count.py', code, ...extra });
const rangeTerm = (lines = ['$ python3 count.py'], extra = {}) => ({
  id: 'rterm', type: 'screen', at: [9.8, -1.2], w: 4.4, rows: 6, title: 'Terminal', lines, ...extra,
});
const marker = (v, extra = {}) => ({ id: 'mark', type: 'tag', at: [lineX(v), LINE_Y, CELL_TOP], name: 'i', lift: 48, ...extra });
const floorNote = (id, x, text, color) => ({ id, type: 'label', at: [x, LINE_Y + 1.25], text, size: 12, anchor: 'middle', upper: true, color });

// Animate a range: the marker hops through the values, the screen prints each one.
const RTICK = 800;
const RSTART = 700;
const runRange = (vals, at = RSTART) => [
  ...hops('mark', vals.map(lineX), LINE_Y, at - RTICK, RTICK),
  seq('line', 'highlight', vals.map((v) => v), at - RTICK + RTICK, RTICK),
  seq('rterm', 'lines', vals.map((_, k) => ['$ python3 count.py', ...vals.slice(0, k + 1).map(String)]), at, RTICK),
];

const rangeLesson = {
  id: 'range',
  title: 'The range Function',
  summary:
    'range produces a sequence of whole numbers for a for loop: where to start, where to stop (exclusive) and how far to step. It does not store them; list(range(...)) does.',
  minutes: 8,
  learn: [
    'range(stop) counts from 0 up to, not including, stop',
    'Choosing start, stop and step (even a negative step)',
    'Why the stop value is never produced',
    'range is lazy; list(range(...)) builds a real list',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Count',
      kind: 'concept',
      title: 'range counts for your loop',
      learn: 0,
      body: [
        'Often you just want to repeat something a fixed number of times. `range(5)` gives a `for` loop the numbers **0, 1, 2, 3, 4**: five numbers, starting from 0.',
        'The argument is the **stop** value. The loop variable takes each number in turn, exactly like it takes each item of a list.',
      ],
      blocks: [
        { type: 'code', title: 'count.py', code: 'for i in range(5):\n    print(i)' },
        { type: 'terminal', lines: ['$ python3 count.py', '0', '1', '2', '3', '4'] },
      ],
      scene: {
        items: [
          lineCells([0, 1, 2, 3, 4], 5),
          rangeCode('for i in range(5):\n    print(i)', { highlight: 1 }),
          rangeTerm(),
          marker(0),
          floorNote('n-stop', lineX(5), 'stop', 'rose'),
        ],
        links: [{ id: 'rl-out', from: 'rcode', to: 'rterm', kind: 'flow', route: 'xy' }],
        focus: ['line', 'mark', 'rterm'],
        timeline: {
          tracks: [...runRange([0, 1, 2, 3, 4]), seq('rcode', 'highlight', [1, 2, 1, 2, 1, 2, 1, 2, 1, 2], RSTART, RTICK / 2)],
          duration: RSTART + 5 * RTICK + 1400,
        },
        alt: 'A number line from 0 to 10. A marker named i hops over 0, 1, 2, 3 and 4; the cell 5 is marked stop. The terminal prints 0 to 4.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Start',
      kind: 'how',
      title: 'Two arguments: start and stop',
      learn: 1,
      body: [
        'With two arguments, `range(start, stop)` begins at **start** instead of 0. `range(3, 7)` gives 3, 4, 5, 6.',
        'The start value is **included**, the stop value is **excluded**. A handy check: the range contains `stop - start` numbers, here 7 − 3 = 4.',
      ],
      blocks: [
        { type: 'code', title: 'count.py', code: 'for i in range(3, 7):\n    print(i)' },
        { type: 'output', text: '3  4  5  6   (one per line)' },
      ],
      scene: {
        items: [
          lineCells([3, 4, 5, 6], 7),
          rangeCode('for i in range(3, 7):\n    print(i)', { highlight: 1 }),
          rangeTerm(),
          marker(3),
          floorNote('n-start', lineX(3), 'start', 'mint'),
          floorNote('n-stop', lineX(7), 'stop', 'rose'),
        ],
        links: [{ id: 'rl-out', from: 'rcode', to: 'rterm', kind: 'flow', route: 'xy' }],
        focus: ['line', 'mark', 'rterm'],
        timeline: { tracks: runRange([3, 4, 5, 6]), duration: RSTART + 4 * RTICK + 1400 },
        alt: 'The marker starts on 3 and hops to 6. The cell 7 is marked stop and is never visited.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'Step',
      kind: 'how',
      title: 'A third argument sets the step',
      learn: 1,
      body: [
        '`range(start, stop, step)` jumps by **step** each time. `range(1, 9, 2)` gives 1, 3, 5, 7: the odd numbers below 9.',
        'The marker keeps hopping while it is still **below** stop. The next hop would land on 9, which is not below 9, so the range ends there.',
      ],
      blocks: [
        { type: 'code', title: 'count.py', code: 'for i in range(1, 9, 2):\n    print(i)' },
        { type: 'table', head: ['Call', 'Numbers'], rows: [['`range(5)`', '0 1 2 3 4'], ['`range(3, 7)`', '3 4 5 6'], ['`range(1, 9, 2)`', '1 3 5 7']] },
      ],
      scene: {
        items: [
          lineCells([1, 3, 5, 7], 9),
          rangeCode('for i in range(1, 9, 2):\n    print(i)', { highlight: 1 }),
          rangeTerm(),
          marker(1),
          floorNote('n-start', lineX(1), 'start', 'mint'),
          floorNote('n-stop', lineX(9), 'stop', 'rose'),
          { id: 'b-step', type: 'bubble', at: [lineX(2), LINE_Y, 1.4], text: '+2 each hop', offset: [-40, -70], size: 13 },
        ],
        links: [{ id: 'rl-out', from: 'rcode', to: 'rterm', kind: 'flow', route: 'xy' }],
        focus: ['line', 'mark', 'rterm'],
        timeline: {
          tracks: [...runRange([1, 3, 5, 7]), { target: 'line', do: 'pulse', at: RSTART + 4 * RTICK }],
          duration: RSTART + 4 * RTICK + 1500,
        },
        alt: 'The marker hops two cells at a time: 1, 3, 5, 7. It stops before reaching 9.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'Backward',
      kind: 'example',
      title: 'A negative step counts down',
      body: [
        'The step can be **negative**. Then the range runs backwards, so start must be the *larger* number: `range(6, 2, -1)` gives 6, 5, 4, 3.',
        'The rule is the same mirror image: the range stops as soon as the next number would *reach or pass* stop. 2 itself is never produced.',
      ],
      blocks: [
        { type: 'code', title: 'count.py', code: 'for i in range(6, 2, -1):\n    print(i)' },
        { type: 'callout', tone: 'warn', text: '`range(2, 6, -1)` is **empty**: you cannot get from 2 down to 6. The loop body simply never runs. No error is raised.' },
      ],
      scene: {
        items: [
          lineCells([6, 5, 4, 3], 2),
          rangeCode('for i in range(6, 2, -1):\n    print(i)', { highlight: 1 }),
          rangeTerm(),
          marker(6),
          floorNote('n-start', lineX(6), 'start', 'mint'),
          floorNote('n-stop', lineX(2), 'stop', 'rose'),
        ],
        links: [{ id: 'rl-out', from: 'rcode', to: 'rterm', kind: 'flow', route: 'xy' }],
        focus: ['line', 'mark', 'rterm'],
        timeline: { tracks: runRange([6, 5, 4, 3]), duration: RSTART + 4 * RTICK + 1400 },
        alt: 'The marker starts on 6 and hops leftwards to 3. The cell 2 is marked stop.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'Off by one',
      kind: 'problem',
      title: 'The off-by-one trap',
      learn: 2,
      body: [
        'Because stop is excluded, `range(1, 10)` gives 1 to **9**, not 10. Forgetting this is the classic **off-by-one** error.',
        'To include a number `n`, stop one past it: `range(1, n + 1)`. The payoff of this rule: `range(len(items))` gives exactly the valid indices of a list, 0 to `len - 1`.',
      ],
      blocks: [
        { type: 'code', title: 'one_to_ten.py', code: 'for i in range(1, 10):      # 1 … 9\n    print(i)\n\nfor i in range(1, 10 + 1):  # 1 … 10\n    print(i)', highlight: 4 },
      ],
      scene: {
        items: [
          lineCells([1, 2, 3, 4, 5, 6, 7, 8, 9], 10),
          rangeCode('for i in range(1, 10):\n    print(i)', { highlight: 1 }),
          marker(1),
          floorNote('n-start', lineX(1), 'start', 'mint'),
          floorNote('n-stop', lineX(10), 'stop', 'rose'),
          { id: 'b-miss', type: 'bubble', at: [lineX(10), LINE_Y, CELL_TOP], text: 'wanted 10?\nuse range(1, 11)', offset: [60, -90], tone: 'accent', size: 13 },
        ],
        focus: ['line', 'mark'],
        timeline: {
          tracks: [
            ...hops('mark', [1, 2, 3, 4, 5, 6, 7, 8, 9].map(lineX), LINE_Y, 0, 450, 380, 0.6),
            seq('line', 'highlight', [1, 2, 3, 4, 5, 6, 7, 8, 9], 0, 450),
            { target: 'line', do: 'steps', prop: 'highlight', values: [[]], at: 4300, dur: 100 },
            { target: 'b-miss', do: 'show', at: 4300 },
          ],
          duration: 6400,
        },
        alt: 'The marker hops from 1 to 9 and stops one short of 10. A bubble suggests range(1, 11) to include 10.',
      },
    },

    /* 6 ─────────── */
    {
      short: 'Lazy',
      kind: 'depth',
      title: 'range makes numbers on demand',
      learn: 3,
      body: [
        '`range` returns a **range object**, not a list. It stores just three numbers (start, stop and step) and computes each value only when the loop **asks for the next one**.',
        'That is why printing it shows `range(2, 7)` and not the numbers. It is also why `range(1_000_000_000)` costs no more memory than `range(5)`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> numbers = range(2, 7)', '>>> numbers', 'range(2, 7)', '>>> numbers[3]', '5'] },
        { type: 'number', value: '48 bytes', caption: 'the size of a range object in CPython 3.12, whether it covers 5 numbers or a billion.' },
      ],
      scene: {
        items: [
          { id: 'robj', type: 'table', at: [1.4, -1.4], w: 3, title: 'range(2, 7)', color: 'peach', rows: [['start', '2'], ['stop', '7'], ['step', '1']] },
          { id: 'n-numbers', type: 'tag', at: [-1.2, 1.2], name: 'numbers', to: 'robj' },
          { id: 'loop', type: 'machine', at: [7.4, 1.8], w: 2.8, d: 2.4, label: 'for loop', chipLabel: 'next?', busy: true },
          { id: 'tok', type: 'chip', at: [2.2, 1.2, 0.3], text: '2', color: 'mint', size: 'lg' },
          { id: 'b-lazy', type: 'bubble', at: [1.4, -1.4, 2.3], text: 'no list of numbers inside', offset: [-60, -40], size: 13 },
        ],
        links: [{ id: 'l-ask', from: 'loop', to: 'robj', kind: 'dashed', route: 'yx', label: 'asks for next' }],
        focus: ['robj', 'tok', 'loop'],
        timeline: {
          tracks: [2, 3, 4, 5, 6].flatMap((v, k) => {
            const t = 300 + k * 1000;
            return [
              { target: 'tok', do: 'steps', prop: 'text', values: [String(v)], at: t, dur: 50 },
              { target: 'tok', do: 'move', path: [[2.2, 1.2, 0.3], [4.8, 1.6, 0.9], [7.4, 1.8, 1.0]], at: t, dur: 800 },
              { target: 'loop', do: 'pulse', at: t + 800 },
            ];
          }).concat([{ target: 'tok', do: 'hide', at: 5100, dur: 300 }]),
          duration: 6600,
        },
        alt: 'A small range object holding start 2, stop 7, step 1. One number at a time, 2 to 6, travels to the for loop when it asks for the next value.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'list()',
      kind: 'how',
      title: 'list(range(...)) builds a real list',
      learn: 3,
      body: [
        'When you need the numbers **stored**, for example to print them, change them or append to them, pass the range to `list`. It asks the range for every value and puts each one into a new list.',
        'Now the name points to a list object with five cells. Unlike the range, its size grows with the number of values.',
      ],
      blocks: [
        { type: 'code', title: 'to_list.py', code: 'numbers = list(range(2, 7))\nprint(numbers)' },
        { type: 'output', text: '[2, 3, 4, 5, 6]' },
      ],
      scene: {
        items: [
          { id: 'robj', type: 'table', at: [1.4, -1.4], w: 3, title: 'range(2, 7)', color: 'peach', rows: [['start', '2'], ['stop', '7'], ['step', '1']] },
          { id: 'lst', type: 'cells', at: [7.2, 2.2], cellW: 0.9, values: ['2', '3', '4', '5', '6'], color: 'mint', reveal: 5 },
          { id: 'n-numbers', type: 'tag', at: [8.6, 5.6], name: 'numbers', to: 'lst', lift: 36 },
          { id: 'tok', type: 'chip', at: [2.2, 1.2, 0.3], text: '2', color: 'mint', size: 'lg' },
        ],
        links: [{ id: 'l-fill', from: 'robj', to: 'lst', kind: 'flow', route: 'yx', label: 'list() collects' }],
        focus: ['lst', 'n-numbers', 'robj'],
        timeline: {
          tracks: [
            { target: 'n-numbers', do: 'show', at: 4300 },
            ...[2, 3, 4, 5, 6].flatMap((v, k) => {
              const t = 200 + k * 800;
              const x = cellX(k, 5, 7.2);
              return [
                { target: 'tok', do: 'steps', prop: 'text', values: [String(v)], at: t, dur: 50 },
                { target: 'tok', do: 'move', path: [[2.2, 1.2, 0.3], [(2.2 + x) / 2, 1.8, 1.0], [x, 2.2, 0.5]], at: t, dur: 650 },
              ];
            }),
            { target: 'tok', do: 'hide', at: 4150, dur: 200 },
            { target: 'lst', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 200 + 650, dur: 4000, ease: 'linear' },
          ],
          duration: 6200,
        },
        alt: 'Values 2 to 6 travel from the range object into a new five-cell list; then the name numbers points to that list.',
      },
    },

    /* 8 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'range in one picture',
      body: [
        'A range is a compact recipe for a sequence of whole numbers: start (included), stop (excluded) and step. Loops pull the numbers out one at a time; `list()` stores them all.',
      ],
      blocks: [
        { type: 'table', head: ['Call', 'Gives'], rows: [['`range(4)`', '0 1 2 3'], ['`range(2, 5)`', '2 3 4'], ['`range(0, 10, 3)`', '0 3 6 9'], ['`range(3, 0, -1)`', '3 2 1'], ['`range(len(items))`', 'every valid index']] },
        { type: 'checklist', items: ['Start is included, stop never is', 'The count is `stop - start` when step is 1', 'Negative steps count down', 'Need the numbers stored? `list(range(...))`'] },
      ],
      scene: {
        items: [
          lineCells([0, 3, 6, 9], 10),
          marker(0),
          floorNote('n-start', lineX(0), 'start', 'mint'),
          floorNote('n-stop', lineX(10), 'stop', 'rose'),
          { id: 'robj', type: 'table', at: [3.2, -1.4], w: 3, title: 'range(0, 10, 3)', color: 'peach', rows: [['start', '0'], ['stop', '10'], ['step', '3']] },
        ],
        timeline: {
          tracks: [...hops('mark', [0, 3, 6, 9], LINE_Y, 0, 900), seq('line', 'highlight', [0, 3, 6, 9], 0, 900)],
          duration: 5000,
        },
        alt: 'Recap: a range object with start 0, stop 10, step 3, and the marker hopping 0, 3, 6, 9 on the number line.',
      },
    },
  ],
};

/* ═════════════════════════ 8. best-and-worst ═════════════════════════ */

const SCORES = [42, 17, 88, 63, 91, 55];
const SC_X = 3.5; // centre of the scores row
const SC_Y = 2.2;
const scX = (i) => cellX(i, SCORES.length, SC_X);
const scTop = (i) => [scX(i), SC_Y, CELL_TOP];
const scoreCells = (extra = {}) => ({
  id: 'scores', type: 'cells', at: [SC_X, SC_Y], cellW: 0.9, values: SCORES.map(String), color: 'mint', ...extra,
});
const cursor = (i, name = 'score', extra = {}) => ({ id: 'cur', type: 'tag', at: [scX(i), SC_Y, CELL_TOP], name, lift: 44, color: 'sky', ...extra });
const CMP_AT = [scX(5) + 0.5, SC_Y, CELL_TOP];
const BEST_DY = 2.4; // the best tag stands in front of the item it names
const bestAt = (x) => [x, SC_Y + BEST_DY];
const bestTag = (i, name = 'best', extra = {}) => ({ id: 'best', type: 'tag', at: bestAt(scX(i)), name, toPoint: scTop(i), note: 'so far', lift: 30, ...extra });
// Move the best tag (its stand and its string) to item i.
const bestTo = (idx, at, tick, xOf = scX, top = scTop) => [seq('best', 'toPoint', idx.map(top), at, tick), seq('best', 'at', idx.map((i) => bestAt(xOf(i))), at, tick)];

// Trace of the running-max loop over SCORES.
const traceBest = (better) => {
  let b = 0;
  return SCORES.map((s, i) => {
    const take = better(s, SCORES[b]) && i !== 0;
    const row = { i, best: take ? i : b, cmp: `${s} ${better === gt ? '>' : '<'} ${SCORES[b]}?  ${take ? 'yes' : 'no'}`, take };
    if (take) b = i;
    return row;
  });
};
const gt = (a, b) => a > b;
const lt = (a, b) => a < b;
const BTICK = 1000;
const traceTracks = (rows, codeLines) => [
  ...hops('cur', rows.map((r) => scX(r.i)), SC_Y, 300, BTICK, 450, 0.5),
  ...bestTo(rows.map((r) => r.best), 300 + 500, BTICK),
  seq('scores', 'highlight', rows.map((r) => r.best), 300 + 500, BTICK),
  seq('cmp', 'text', rows.map((r) => r.cmp), 300, BTICK),
  seq('bcode', 'highlight', rows.flatMap((r) => [codeLines.test, r.take ? codeLines.take : codeLines.test]), 300, BTICK / 2),
  ...rows.filter((r) => r.take).map((r) => ({ target: 'best', do: 'pulse', at: 300 + r.i * BTICK + 500 })),
];

const BEST_CODE = 'scores = [42, 17, 88, 63, 91, 55]\nbest = scores[0]\nfor score in scores:\n    if score > best:\n        best = score\nprint(best)';

const bestLesson = {
  id: 'best-and-worst',
  title: 'Finding the Best Item',
  summary:
    'The running-max pattern: walk through a list once, keep a helper variable that remembers the best item seen so far, and replace it whenever something better comes along.',
  minutes: 7,
  learn: [
    'The "best so far" helper variable',
    'Why to start from the first item, not 0',
    'Flipping the comparison to find the worst',
    'Choosing by a criterion, and remembering where',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Idea',
      kind: 'concept',
      title: 'Remember the best so far',
      learn: 0,
      body: [
        'How do you find the highest score in a list by hand? You look at each score once and keep **one candidate** in mind. When a better one appears, you swap.',
        'In code that candidate is a **helper variable**, usually called `best`. After the loop has seen every item, the candidate is the answer.',
      ],
      blocks: [
        { type: 'code', title: 'the pattern', code: 'best = <a starting candidate>\nfor item in items:\n    if <item is better than best>:\n        best = item\n# best now holds the winner' },
      ],
      scene: {
        items: [
          scoreCells({ highlight: 0 }),
          bestTag(0),
        ],
        focus: ['scores', 'best'],
        timeline: {
          tracks: [
            ...bestTo([0, 2, 4], 400, 1300),
            seq('scores', 'highlight', [0, 2, 4], 400, 1300),
            { target: 'best', do: 'pulse', at: 1700 },
            { target: 'best', do: 'pulse', at: 3000 },
          ],
          duration: 5600,
        },
        alt: 'A list of six scores. A name tag "best" points at 42, then jumps to 88, then to 91.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Trace',
      kind: 'example',
      title: 'Trace the running maximum',
      learn: 0,
      body: [
        'Watch two names. `score` moves to **every** item in turn. `best` moves **only** when the comparison `score > best` is true.',
        '42 starts as best. 17 loses. 88 wins, so `best` jumps. 63 loses to 88. 91 wins. 55 loses. The loop ends and `best` is 91.',
      ],
      blocks: [
        { type: 'code', title: 'highest.py', code: BEST_CODE, highlight: [4, 5] },
        { type: 'output', text: '91' },
      ],
      scene: {
        items: [
          { id: 'bcode', type: 'code', at: [SC_X - 0.6, -0.9], title: 'highest.py', code: BEST_CODE, highlight: 4, fontSize: 12 },
          scoreCells({ highlight: 0 }),
          cursor(0),
          bestTag(0),
          { id: 'cmp', type: 'bubble', at: CMP_AT, text: '42 > 42?  no', offset: [70, -70], size: 14 },
        ],
        focus: ['scores', 'cur', 'best', 'cmp'],
        timeline: { tracks: traceTracks(traceBest(gt), { test: 4, take: 5 }), duration: 300 + SCORES.length * BTICK + 1500 },
        alt: 'A cursor named score hops along all six scores. The tag best jumps from 42 to 88 to 91 only when the comparison says yes.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'Start value',
      kind: 'problem',
      title: 'Start from a real item, not 0',
      learn: 1,
      body: [
        'It is tempting to start with `best = 0`. That works only while some item is bigger than 0. With these temperatures **every** item is below 0, so nothing ever beats the start value.',
        'The function returns 0, a number that is **not even in the list**. Starting from the first item, `temps[0]`, is always safe for a non-empty list.',
      ],
      blocks: [
        { type: 'code', title: 'warmest.py', code: 'temps = [-5, -12, -3, -8]\nbest = 0              # wrong start\nfor t in temps:\n    if t > best:\n        best = t\nprint(best)           # prints 0!', highlight: 2 },
        { type: 'callout', tone: 'tip', text: 'Fix: `best = temps[0]`. Then the answer is −3, the warmest real day.' },
      ],
      scene: {
        items: [
          { id: 'scores', type: 'cells', at: [SC_X, SC_Y], cellW: 0.9, values: ['-5', '-12', '-3', '-8'], color: 'sky' },
          { id: 'zero', type: 'chip', at: [SC_X + 4.2, SC_Y + 2.4], text: '0', color: 'rose', size: 'lg', title: 'start value' },
          { id: 'cur', type: 'tag', at: [cellX(0, 4, SC_X), SC_Y, CELL_TOP], name: 't', lift: 44, color: 'sky' },
          { id: 'best', type: 'tag', at: [SC_X + 2.2, SC_Y + 4.2], name: 'best', to: 'zero', note: 'never moves' },
          { id: 'b-zero', type: 'bubble', at: [SC_X + 4.2, SC_Y + 2.4, 0.26], text: '0 is not in the list!', offset: [90, -50], tone: 'accent', size: 13 },
        ],
        focus: ['zero', 'best', 'scores'],
        timeline: {
          tracks: [
            ...hops('cur', [0, 1, 2, 3].map((i) => cellX(i, 4, SC_X)), SC_Y, 300, 900, 450, 0.5),
            { target: 'zero', do: 'pulse', at: 1200 },
            { target: 'zero', do: 'pulse', at: 2100 },
            { target: 'zero', do: 'pulse', at: 3000 },
            { target: 'b-zero', do: 'show', at: 3500 },
          ],
          duration: 5400,
        },
        alt: 'Four negative temperatures. The tag best points at a separate chip 0 and never moves, because no temperature is greater than 0.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'Worst',
      kind: 'example',
      title: 'Flip the test to find the worst',
      learn: 2,
      body: [
        'Finding the **smallest** item is the same pattern with the comparison flipped: replace the candidate when the new item is **smaller**.',
        'Here `worst` starts on 42 and moves once, to 17. Nothing later is lower, so it stays there.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'lowest.py', code: 'worst = scores[0]\nfor score in scores:\n    if score < worst:\n        worst = score\nprint(worst)    # 17', highlight: 3 },
      ],
      scene: {
        items: [
          { id: 'bcode', type: 'code', at: [SC_X - 0.6, -0.9], title: 'lowest.py', code: 'worst = scores[0]\nfor score in scores:\n    if score < worst:\n        worst = score\nprint(worst)', highlight: 3, fontSize: 12 },
          scoreCells({ highlight: 0, highlightColor: 'sky' }),
          cursor(0),
          bestTag(0, 'worst', { color: 'sky' }),
          { id: 'cmp', type: 'bubble', at: CMP_AT, text: '42 < 42?  no', offset: [70, -70], size: 14 },
        ],
        focus: ['scores', 'cur', 'best', 'cmp'],
        timeline: { tracks: traceTracks(traceBest(lt), { test: 3, take: 4 }), duration: 300 + SCORES.length * BTICK + 1500 },
        alt: 'The same scores. The tag worst starts on 42 and jumps once, to 17.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'Criterion',
      kind: 'example',
      title: 'Best by a criterion: the longest word',
      learn: 3,
      body: [
        '"Best" can mean anything you can compare. To find the **longest** word, compare lengths: `len(word) > len(best)`. The candidate is still the word itself.',
        'Note the strict `>`: when "cherry" ties with "banana" (6 letters each), the **first** one found is kept. With `>=` the last one would win.',
      ],
      blocks: [
        { type: 'code', title: 'longest.py', code: 'words = ["kiwi", "banana", "fig", "cherry", "apricot"]\nbest = words[0]\nfor word in words:\n    if len(word) > len(best):\n        best = word\nprint(best)     # apricot', highlight: 4 },
      ],
      scene: (() => {
        const W = ['kiwi', 'banana', 'fig', 'cherry', 'apricot'];
        // fixed-width cells (1.9 + gap 0.1) so the tags can land exactly on each word
        const xs = W.map((_, i) => SC_X + 2 * i - (W.length - 1));
        const top = (i) => [xs[i], SC_Y, CELL_TOP];
        const BEST = [0, 1, 1, 1, 4];
        return {
          items: [
            { id: 'scores', type: 'cells', at: [SC_X, SC_Y], values: W.map((w) => `"${w}"`), cellW: 1.9, color: 'butter', indices: W.map((w) => `len ${w.length}`), fontSize: 12.5 },
            { id: 'cur', type: 'tag', at: [xs[0], SC_Y, CELL_TOP], name: 'word', lift: 44, color: 'sky' },
            { id: 'best', type: 'tag', at: bestAt(xs[0]), name: 'best', toPoint: top(0), note: 'so far', lift: 30 },
            { id: 'cmp', type: 'bubble', at: [xs[4] + 1.2, SC_Y, CELL_TOP], text: '4 > 4?  no', offset: [70, -70], size: 14 },
          ],
          focus: ['scores', 'cur', 'best', 'cmp'],
          timeline: {
            tracks: [
              ...hops('cur', xs, SC_Y, 300, BTICK, 450, 0.5),
              ...bestTo(BEST, 800, BTICK, (i) => xs[i], top),
              seq('scores', 'highlight', BEST, 800, BTICK),
              seq('cmp', 'text', ['4 > 4?  no', '6 > 4?  yes', '3 > 6?  no', '6 > 6?  no', '7 > 6?  yes'], 300, BTICK),
              { target: 'best', do: 'pulse', at: 1800 },
              { target: 'best', do: 'pulse', at: 4800 },
            ],
            duration: 300 + 5 * BTICK + 1600,
          },
          alt: 'Five words with their lengths. The best tag moves from kiwi to banana, stays there when cherry ties, and finally moves to apricot.',
        };
      })(),
    },

    /* 6 ─────────── */
    {
      short: 'Where',
      kind: 'tradeoff',
      title: 'max() knows what, not where',
      learn: 3,
      body: [
        'For plain numbers, the built-in `max(scores)` does this loop for you. But sometimes you need **more than one helper variable**, for example the best value *and its position*.',
        'Loop over `range(len(scores))` so you have the index `i`, and update `best` and `best_index` **together**.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'where.py', code: 'best_index = 0\nfor i in range(len(scores)):\n    if scores[i] > scores[best_index]:\n        best_index = i\nprint(best_index, scores[best_index])', highlight: [3, 4] },
        { type: 'output', text: '4 91' },
      ],
      scene: {
        items: [
          scoreCells({ highlight: 0 }),
          cursor(0, 'i'),
          bestTag(0, 'best_index', { note: '0' }),
          { id: 'cmp', type: 'bubble', at: CMP_AT, text: 'max(scores) → 91', offset: [70, -70], size: 14 },
        ],
        focus: ['scores', 'best', 'cur'],
        timeline: {
          tracks: [
            ...hops('cur', SCORES.map((_, i) => scX(i)), SC_Y, 300, 800, 420, 0.5),
            ...bestTo([0, 0, 2, 2, 4, 4], 700, 800),
            seq('best', 'note', ['0', '0', '2', '2', '4', '4'], 700, 800),
            seq('scores', 'highlight', [0, 0, 2, 2, 4, 4], 700, 800),
            { target: 'cmp', do: 'pulse', at: 5400 },
          ],
          duration: 6600,
        },
        alt: 'An index cursor i walks the list; the tag best_index records the position of the best score: 0, then 2, then 4.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'The running-best pattern',
      body: [
        'One pass, one candidate. Start the candidate from a **real item**, compare each item against it, and replace it when the item is better. Change the comparison to change what "better" means.',
      ],
      blocks: [
        { type: 'checklist', items: ['`best = items[0]`, never a made-up value', '`>` for the largest, `<` for the smallest', 'Compare by a criterion, e.g. `len(...)`', 'Need the position too? Track an index'] },
        { type: 'callout', tone: 'info', text: 'The loop works for an empty list only if you check first: `items[0]` raises `IndexError` when there is no item.' },
      ],
      scene: {
        items: [scoreCells({ highlight: 4 }), cursor(5), bestTag(4)],
        timeline: {
          tracks: [
            ...hops('cur', SCORES.map((_, i) => scX(i)), SC_Y, 0, 650, 400, 0.5),
            ...bestTo([0, 0, 2, 2, 4, 4], 300, 650),
            seq('scores', 'highlight', [0, 0, 2, 2, 4, 4], 300, 650),
          ],
          duration: 5600,
        },
        alt: 'Recap: the cursor sweeps the list once while the best tag jumps to each new maximum.',
      },
    },
  ],
};

/* ═════════════════════════ 9. formatting ═════════════════════════ */

const SP = '·'; // a visible space
const charCells = (s, color, padColor = 'paper') => [...s].map((c) => (c === ' ' ? { v: SP, color: padColor } : { v: c, color }));
const ruler = (n, extra = {}) => ({
  id: 'ruler', type: 'cells', at: [4, RULER_Y], cellW: 0.62, gap: 0.08, size: 0.5, h: 0.12, fontSize: 10.5,
  values: Array.from({ length: n }, (_, i) => ({ v: String(i + 1), color: 'gray' })), indices: false, ...extra,
});
const RULER_Y = 4, ROW1_Y = 5.1, ROW2_Y = 6.5;
const rowLeft = (n) => 4 - (n * 0.7 - 0.08) / 2;
// A caption painted on the floor to the left of a row (cells' own labels hide behind raised cells).
const rowLabel = (id, text, xLeft, y, extra = {}) => ({ id, type: 'label', at: [xLeft - 0.35, y], text, size: 13, anchor: 'end', mono: true, ...extra });
const fieldRow = (id, s, color, y, extra = {}) => ({
  id, type: 'cells', at: [4, y], cellW: 0.62, gap: 0.08, size: 0.75, fontSize: 14, values: charCells(s, color), indices: false, ...extra,
});
const fmtCode = (code, extra = {}) => ({ id: 'fcode', type: 'code', at: [2.4, -1.8], title: 'format.py', code, ...extra });

const formattingLesson = {
  id: 'formatting',
  title: 'Formatting Output with f-strings',
  summary:
    'Inside an f-string, a colon after the value starts a format spec: how many decimals to show, how wide a field to reserve, and which side to align on. Plus print’s sep and end.',
  minutes: 8,
  learn: [
    'The parts of a format spec: {value:spec}',
    'Rounding the display with .2f',
    'Reserving width and choosing alignment',
    'Changing print’s separator and line ending',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Spec',
      kind: 'concept',
      title: 'A colon starts a format spec',
      learn: 0,
      body: [
        'You already use `{name}` holes in f-strings. Add a **colon** after the value and Python reads the rest as a **format spec**: instructions for how to display the value.',
        'Read `{price:>8.2f}` left to right: take `price`, align it **right** in a field **8** characters wide, show it as a float with **2** decimals.',
      ],
      blocks: [
        { type: 'code', title: 'format.py', code: 'price = 3.5\nprint(f"[{price:>8.2f}]")' },
        { type: 'output', text: '[    3.50]' },
      ],
      scene: {
        items: [
          {
            id: 'spec', type: 'cells', at: [4, 1.2], cellW: 1.25, gap: 0.12, size: 1, fontSize: 15,
            values: [
              { v: '{', color: 'paper' }, { v: 'price', color: 'sky' }, { v: ':', color: 'gray' }, { v: '>', color: 'peach' },
              { v: '8', color: 'mint' }, { v: '.2', color: 'lilac' }, { v: 'f', color: 'butter' }, { v: '}', color: 'paper' },
            ],
            indices: ['', 'value', 'colon', 'align', 'width', 'decimals', 'type', ''],
            reveal: 8,
          },
          ruler(8),
          fieldRow('field', '    3.50', 'mint', ROW1_Y),
        ],
        focus: ['spec', 'field'],
        timeline: {
          tracks: [
            { target: 'spec', do: 'tween', prop: 'reveal', from: 0, to: 8, at: 200, dur: 2000, ease: 'linear' },
            seq('spec', 'highlight', [3, 4, [5, 6], []], 2600, 800),
            { target: 'field', do: 'tween', prop: 'reveal', from: 0, to: 8, at: 2600, dur: 2400, ease: 'linear' },
          ],
          duration: 6400,
        },
        alt: 'The spec {price:>8.2f} split into coloured parts: value, colon, align, width, decimals, type. Below, a field eight columns wide fills with four spaces and 3.50.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Decimals',
      kind: 'how',
      title: '.2f rounds what you see',
      learn: 1,
      body: [
        'A float like `2/3` prints with about 16 digits. The spec `.2f` shows exactly **2 decimals**, and it **rounds**: 0.666… becomes `0.67`.',
        'Only the **display** changes. The variable still refers to the full-precision float; the f-string builds a new piece of text from it.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> x = 2 / 3', '>>> f"{x}"', "'0.6666666666666666'", '>>> f"{x:.2f}"', "'0.67'", '>>> f"{x:.0f}"', "'1'"] },
      ],
      scene: {
        items: [
          { id: 'xobj', type: 'box', at: [0.2, 1.4], w: 1.4, d: 1.2, h: 0.8, color: 'mint', label: '0.666…', labelSize: 13, sub: 'float' },
          { id: 'n-x', type: 'tag', at: [-1.6, 3.2], name: 'x', to: 'xobj', color: 'sky' },
          fieldRow('field', '0.6666666666666666', 'butter', 3.6, { at: [7.2, 3.6], cellW: 0.5, gap: 0.06, fontSize: 13 }),
          rowLabel('flabel', 'f"{x}"', 7.2, 4.7, { anchor: 'middle' }),
          { id: 'b-round', type: 'bubble', at: [5.6, 3.6, 0.32], text: '6|66… rounds up → 7', offset: [30, -80], size: 13 },
        ],
        links: [{ id: 'l-fmt', from: 'xobj', to: 'field', kind: 'flow', route: 'xy', label: 'format' }],
        focus: ['field', 'xobj'],
        timeline: {
          tracks: [
            { target: 'field', do: 'tween', prop: 'reveal', from: 0, to: 18, at: 200, dur: 1400, ease: 'linear' },
            { target: 'field', do: 'steps', prop: 'highlight', values: [[2, 3], [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]], at: 1900, dur: 1400 },
            { target: 'b-round', do: 'show', at: 2600 },
            { target: 'field', do: 'steps', prop: 'values', values: [charCells('0.67', 'butter')], at: 3600, dur: 100 },
            { target: 'field', do: 'steps', prop: 'highlight', values: [[3]], at: 3600, dur: 100 },
            { target: 'flabel', do: 'steps', prop: 'text', values: ['f"{x:.2f}"'], at: 3600, dur: 100 },
            { target: 'b-round', do: 'hide', at: 3600 },
            { target: 'n-x', do: 'pulse', at: 4600 },
          ],
          duration: 6400,
        },
        alt: 'A float 0.666… is formatted into 18 characters of text; then .2f cuts it to 0.67, rounding the last digit up. The variable x still points to the full float.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'Width',
      kind: 'how',
      title: 'Width reserves a field of columns',
      learn: 2,
      body: [
        'A number before the decimals, like `{name:9}`, reserves a **field** at least 9 characters wide. Python fills the unused columns with **spaces** (shown here as dots).',
        'By default **text** sits on the **left** of its field and **numbers** on the **right**, so columns of numbers line up on their last digit.',
      ],
      blocks: [
        { type: 'code', title: 'format.py', code: 'name = "Ada"\nage = 36\nprint(f"[{name:9}]")\nprint(f"[{age:9}]")' },
        { type: 'terminal', lines: ['[Ada      ]', '[       36]'] },
      ],
      scene: {
        items: [
          fmtCode('name = "Ada"\nage = 36\nprint(f"[{name:9}]")\nprint(f"[{age:9}]")', { highlight: 3 }),
          ruler(9),
          rowLabel('rlabel', 'column', rowLeft(9), RULER_Y),
          fieldRow('field', 'Ada      ', 'butter', ROW1_Y),
          rowLabel('flabel', '{name:9}', rowLeft(9), ROW1_Y),
          fieldRow('field2', '       36', 'mint', ROW2_Y),
          rowLabel('flabel2', '{age:9}', rowLeft(9), ROW2_Y),
        ],
        focus: ['field', 'field2', 'ruler'],
        timeline: {
          tracks: [
            { target: 'ruler', do: 'tween', prop: 'reveal', from: 0, to: 9, at: 100, dur: 900, ease: 'linear' },
            { target: 'field', do: 'tween', prop: 'reveal', from: 0, to: 9, at: 1100, dur: 1300, ease: 'linear' },
            seq('fcode', 'highlight', [3, 4], 1100, 1700),
            { target: 'field2', do: 'tween', prop: 'reveal', from: 0, to: 9, at: 2800, dur: 1300, ease: 'linear' },
          ],
          duration: 5600,
        },
        alt: 'A ruler of 9 columns. "Ada" fills the first three columns with six spaces after it; 36 fills the last two columns with seven spaces before it.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'Align',
      kind: 'how',
      title: 'Choose a side: <  >  ^',
      learn: 2,
      body: [
        'Put an **alignment** character before the width to override the default: `<` left, `>` right, `^` centre.',
        'The value never changes. Only **where the padding goes** changes: after it, before it, or split on both sides.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'format.py', code: 'print(f"[{name:<9}]")\nprint(f"[{name:>9}]")\nprint(f"[{name:^9}]")' },
        { type: 'terminal', lines: ['[Ada      ]', '[      Ada]', '[   Ada   ]'] },
      ],
      scene: {
        items: [
          fmtCode('print(f"[{name:<9}]")\nprint(f"[{name:>9}]")\nprint(f"[{name:^9}]")', { highlight: 1 }),
          ruler(9),
          rowLabel('rlabel', 'column', rowLeft(9), RULER_Y),
          fieldRow('field', 'Ada      ', 'butter', ROW1_Y),
          rowLabel('flabel', '{name:<9}', rowLeft(9), ROW1_Y),
        ],
        focus: ['field'],
        timeline: {
          tracks: [
            seq('fcode', 'highlight', [1, 2, 3], 0, 1700),
            seq('field', 'values', ['Ada      ', '      Ada', '   Ada   '].map((s) => charCells(s, 'butter')), 0, 1700),
            seq('flabel', 'text', ['{name:<9}', '{name:>9}', '{name:^9}'], 0, 1700),
            { target: 'field', do: 'pulse', at: 1700 },
            { target: 'field', do: 'pulse', at: 3400 },
          ],
          duration: 6200,
        },
        alt: 'The three letters of Ada slide inside a nine-column field: left aligned, right aligned, then centred with three spaces on each side.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'Table',
      kind: 'example',
      title: 'Fixed widths make tidy columns',
      learn: [1, 2],
      body: [
        'Combine the pieces to print a **receipt**. Each line has two fields: a name, left-aligned in 8 columns, and a price, right-aligned in 6 columns with 2 decimals.',
        'Because every line uses the **same widths**, the prices line up on the decimal point no matter how long the names are.',
      ],
      blocks: [
        { type: 'code', title: 'receipt.py', code: 'names = ["tea", "bread", "cheese"]\nprices = [2.5, 1.25, 12.0]\nfor i in range(len(names)):\n    print(f"{names[i]:<8}{prices[i]:>6.2f}")', highlight: 4 },
        { type: 'terminal', lines: ['tea       2.50', 'bread     1.25', 'cheese   12.00'] },
      ],
      scene: (() => {
        const LINES = ['tea       2.50', 'bread     1.25', 'cheese   12.00'];
        const row = (s) => [...s].map((c, k) => (c === ' ' ? { v: SP, color: 'paper' } : { v: c, color: k < 8 ? 'butter' : 'mint' }));
        return {
          items: [
            ruler(14, { at: [4, 2.4] }),
            { id: 'field', type: 'cells', at: [4, 3.4], cellW: 0.62, gap: 0.08, size: 0.75, fontSize: 14, values: row(LINES[0]), indices: ['', '', '', 'name', '', '', '', '', '', '', 'price', '', '', ''] },
            { id: 'rterm', type: 'screen', at: [4.6, -1.4], w: 4.4, rows: 4, title: 'Terminal', lines: [] },
          ],
          links: [{ id: 'l-print', from: 'field', to: 'rterm', kind: 'flow', route: 'yx', arrow: true, label: 'print' }],
          focus: ['field', 'rterm'],
          timeline: {
            tracks: [
              seq('field', 'values', LINES.map(row), 0, 1600),
              seq('rterm', 'lines', LINES.map((_, k) => LINES.slice(0, k + 1)), 700, 1600),
            ],
            duration: 6400,
          },
          alt: 'Each receipt line is built in fourteen columns: eight for the name, six for the price. The terminal shows three lines with the prices aligned.',
        };
      })(),
    },

    /* 6 ─────────── */
    {
      short: 'sep & end',
      kind: 'how',
      title: 'print has sep and end',
      learn: 3,
      body: [
        'Formatting is not only f-strings. `print` puts a **space** between its arguments and a **newline** at the end. Two keyword arguments change those: `sep` and `end`.',
        '`sep=""` glues the pieces together; `end=""` keeps the next `print` on the same line.',
      ],
      blocks: [
        { type: 'code', title: 'print.py', code: 'print("a", "b", "c")\nprint("a", "b", "c", sep="-")\nprint("Hi ", end="")\nprint("there!")' },
        { type: 'terminal', lines: ['a b c', 'a-b-c', 'Hi there!'] },
      ],
      scene: (() => {
        const ROWS = [
          [{ v: 'a', color: 'butter' }, { v: SP, color: 'gray' }, { v: 'b', color: 'butter' }, { v: SP, color: 'gray' }, { v: 'c', color: 'butter' }, { v: '\\n', color: 'lilac' }],
          [{ v: 'a', color: 'butter' }, { v: '-', color: 'accent' }, { v: 'b', color: 'butter' }, { v: '-', color: 'accent' }, { v: 'c', color: 'butter' }, { v: '\\n', color: 'lilac' }],
          [{ v: 'Hi ', color: 'butter' }, { v: '""', color: 'accent' }, { v: 'there!', color: 'butter' }, { v: '\\n', color: 'lilac' }],
        ];
        return {
          items: [
            { id: 'field', type: 'cells', at: [4, 3.4], size: 0.85, fontSize: 14, values: ROWS[0], indices: ['arg', 'sep', 'arg', 'sep', 'arg', 'end'] },
            { id: 'rterm', type: 'screen', at: [4.6, -1.4], w: 4.4, rows: 4, title: 'Terminal', lines: [] },
          ],
          links: [{ id: 'l-print', from: 'field', to: 'rterm', kind: 'flow', route: 'yx', arrow: true, label: 'print' }],
          focus: ['field', 'rterm'],
          timeline: {
            tracks: [
              seq('field', 'values', ROWS, 0, 1800),
              seq('field', 'indices', [['arg', 'sep', 'arg', 'sep', 'arg', 'end'], ['arg', 'sep', 'arg', 'sep', 'arg', 'end'], ['1st', 'end', '2nd', 'end']], 0, 1800),
              seq('rterm', 'lines', [['a b c'], ['a b c', 'a-b-c'], ['a b c', 'a-b-c', 'Hi there!']], 800, 1800),
            ],
            duration: 6800,
          },
          alt: 'The pieces print writes: arguments separated by sep and followed by end. With sep="-" the separators become dashes; with end="" two prints share one line.',
        };
      })(),
    },

    /* 7 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Format specs at a glance',
      body: [
        'A format spec only changes how a value is **shown**. Read it in order: alignment, width, decimals, type. An f-string is an ordinary string, so you can also store it in a variable before printing.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Spec', 'Value', 'Result'],
          rows: [['`{x:.2f}`', '`3.14159`', '`3.14`'], ['`{s:6}`', '`"ab"`', '`ab    `'], ['`{n:6}`', '`42`', '`    42`'], ['`{s:>6}`', '`"ab"`', '`    ab`'], ['`{s:^6}`', '`"ab"`', '`  ab  `'], ['`{x:>7.1f}`', '`2.25`', '`    2.2`']],
        },
        { type: 'callout', tone: 'info', text: 'Why `2.2` and not `2.3`? Floats are stored in binary and Python rounds halves to the nearest even digit. Do not rely on `.5` cases rounding up.' },
      ],
      scene: {
        items: [
          {
            id: 'spec', type: 'cells', at: [4, 1.2], cellW: 1.25, gap: 0.12, size: 1, fontSize: 15,
            values: [
              { v: '{', color: 'paper' }, { v: 'price', color: 'sky' }, { v: ':', color: 'gray' }, { v: '>', color: 'peach' },
              { v: '8', color: 'mint' }, { v: '.2', color: 'lilac' }, { v: 'f', color: 'butter' }, { v: '}', color: 'paper' },
            ],
            indices: ['', 'value', 'colon', 'align', 'width', 'decimals', 'type', ''],
          },
          ruler(8),
          fieldRow('field', '    3.50', 'mint', ROW1_Y),
        ],
        timeline: {
          tracks: [
            seq('spec', 'highlight', [3, 4, 5, []], 300, 1000),
            seq('field', 'highlight', [[0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7], [6, 7], []], 300, 1000),
          ],
          duration: 5400,
        },
        alt: 'Recap: the parts of {price:>8.2f} light up one by one with the columns of the field they control.',
      },
    },
  ],
};

/* ═════════════════════════ 10. immutability ═════════════════════════ */

const strCells = (id, s, at, extra = {}) => ({ id, type: 'cells', at, cellW: 0.9, values: [...s], color: 'butter', ...extra });
const listCells = (id, vals, at, extra = {}) => ({ id, type: 'cells', at, cellW: 0.9, values: vals.map(String), color: 'mint', ...extra });
// A small floor caption just past the right end of a row of cells.
const typeNote = (id, text, at, n) => ({ id, type: 'label', at: [at[0] + n / 2 + 0.3, at[1]], text, size: 12, upper: true });

const immutabilityLesson = {
  id: 'immutability',
  title: 'Immutable Strings, Mutable Lists',
  summary:
    'A string can never be changed; string methods build new strings. A list can be changed in place, and that includes changes made by a function you pass it to.',
  minutes: 9,
  learn: [
    'Strings are immutable: no item assignment',
    'String methods return a new string',
    'List methods change the same list object',
    'A function can change the list you pass it',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'No change',
      kind: 'concept',
      title: 'A string cannot be changed',
      learn: 0,
      body: [
        'Strings and lists both have indices, slices and `len`. But a string is **immutable**: once the object exists, its characters can never change.',
        'Trying to replace a character raises a `TypeError`. The string object rejects the change; it does not even try.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> s = "Hey"', '>>> s[0] = "J"', 'Traceback (most recent call last):', "TypeError: 'str' object does not support item assignment"] },
      ],
      scene: {
        items: [
          strCells('hey', 'Hey', [2, 2]),
          typeNote('hey-note', 'str', [2, 2], 3),
          { id: 'n-s', type: 'tag', at: [2, 4.6], name: 's', to: 'hey', color: 'sky' },
          { id: 'jchip', type: 'chip', at: [1, 2, 2.4], text: '"J"', color: 'butter', size: 'lg' },
          { id: 'b-err', type: 'bubble', at: [1, 2, 0.4], text: 'TypeError: no item assignment', offset: [-50, -110], tone: 'dark', size: 13 },
        ],
        focus: ['hey', 'jchip'],
        timeline: {
          tracks: [
            { target: 'jchip', do: 'move', path: [[1, 2, 2.4], [1, 2, 0.75]], at: 300, dur: 700, ease: 'in' },
            { target: 'hey', do: 'pulse', at: 1000 },
            { target: 'jchip', do: 'move', path: [[1, 2, 0.75], [0, 2.4, 1.6], [-1.2, 2.8, 0.2]], at: 1000, dur: 800, ease: 'out' },
            { target: 'b-err', do: 'show', at: 1100 },
            { target: 'jchip', do: 'hide', at: 2400 },
          ],
          duration: 5200,
        },
        alt: 'The string Hey. A chip "J" drops onto the first cell and bounces off; a TypeError bubble appears. The string is unchanged.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'New string',
      kind: 'how',
      title: 'String methods return a new string',
      learn: 1,
      body: [
        'So how does `upper()` or `replace()` work? They never touch the original. They **build a new string object** and **return** it.',
        'After `t = s.upper()` there are two strings in memory. `s` still refers to `"Hey"`; `t` refers to the new `"HEY"`.',
      ],
      blocks: [
        { type: 'code', title: 'upper.py', code: 's = "Hey"\nt = s.upper()\nprint(s, t)' },
        { type: 'output', text: 'Hey HEY' },
      ],
      scene: {
        items: [
          strCells('hey', 'Hey', [2, 2]),
          typeNote('hey-note', 'str', [2, 2], 3),
          { id: 'n-s', type: 'tag', at: [2, 4.6], name: 's', to: 'hey', color: 'sky' },
          strCells('heyU', 'HEY', [7, 2], { reveal: 3 }),
          typeNote('heyU-note', 'new str', [7, 2], 3),
          { id: 'n-t', type: 'tag', at: [7, 4.6], name: 't', to: 'heyU', color: 'sky' },
        ],
        links: [{ id: 'l-copy', from: 'hey', to: 'heyU', kind: 'flow', arrow: true, label: '.upper()' }],
        focus: ['hey', 'heyU', 'n-t'],
        timeline: {
          tracks: [
            { target: 'heyU', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 400, dur: 1400, ease: 'linear' },
            { target: 'n-t', do: 'show', at: 2100 },
            { target: 'hey', do: 'pulse', at: 3200 },
          ],
          duration: 5200,
        },
        alt: 'Calling upper on Hey builds a second string HEY, cell by cell. The name s still points to Hey; the new name t points to HEY.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'Keep it',
      kind: 'problem',
      title: 'Forgetting to keep the result',
      learn: 1,
      body: [
        'A classic bug: calling `s.replace("H", "J")` on its own line. The new string `"Jey"` is built, nobody **keeps** it, and it is thrown away. `s` is unchanged.',
        'To "change" a string variable, **rebind** the name to the result: `s = s.replace("H", "J")`. The old `"Hey"`, with no name left, is cleaned up.',
      ],
      blocks: [
        { type: 'code', title: 'replace.py', code: 's = "Hey"\ns.replace("H", "J")       # result lost\nprint(s)                  # Hey\ns = s.replace("H", "J")   # rebind the name\nprint(s)                  # Jey', highlight: [2, 4] },
      ],
      scene: {
        items: [
          strCells('hey', 'Hey', [2, 2]),
          typeNote('hey-note', 'str', [2, 2], 3),
          { id: 'n-s', type: 'tag', at: [2, 4.6], name: 's', to: 'hey', color: 'sky' },
          strCells('jey', 'Jey', [7, 2], { reveal: 3 }),
          typeNote('heyU-note', 'new str', [7, 2], 3),
          { id: 'b-lost', type: 'bubble', at: [7, 2, 0.4], text: 'no name: discarded', offset: [60, -80], size: 13 },
        ],
        links: [{ id: 'l-copy', from: 'hey', to: 'jey', kind: 'flow', arrow: true, label: '.replace()' }],
        focus: ['hey', 'jey', 'n-s'],
        timeline: {
          tracks: [
            { target: 'jey', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 300, dur: 900, ease: 'linear' },
            { target: 'b-lost', do: 'show', at: 1300 },
            { target: 'jey', do: 'tween', prop: 'reveal', from: 3, to: 0, at: 2200, dur: 500 },
            { target: 'b-lost', do: 'hide', at: 2500 },
            { target: 'heyU-note', do: 'hide', at: 2200, dur: 400 },
            { target: 'heyU-note', do: 'show', at: 3100 },
            { target: 'jey', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 3100, dur: 900, ease: 'linear' },
            seq('n-s', 'to', ['jey'], 4100, 100),
            { target: 'hey', do: 'tween', prop: 'opacity', from: 1, to: 0.25, at: 4400, dur: 600 },
          ],
          duration: 6600,
        },
        alt: 'First the new string Jey appears with no name and fades away. Then it is built again and the name s moves to it; the old Hey fades.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'In place',
      kind: 'how',
      title: 'Lists change in place',
      learn: 2,
      body: [
        'A list is **mutable**. Item assignment, `append` and `sort` all change the **same list object**; no new list is made, and the name never moves.',
        'That is also why list methods like `append` and `sort` return `None`: their job is the change itself, not a new value.',
      ],
      blocks: [
        { type: 'code', title: 'mutate.py', code: 'nums = [3, 1, 2]\nnums[0] = 10\nnums.append(4)\nnums.sort()\nprint(nums)        # [1, 2, 4, 10]' },
        { type: 'compare', left: { title: 'str (immutable)', items: ['`s.upper()` returns a new str', '`s[0] = …` is an error'] }, right: { title: 'list (mutable)', items: ['`nums.sort()` changes nums', '`nums[0] = …` is allowed'] } },
      ],
      scene: {
        items: [
          { id: 'mcode', type: 'code', at: [1.4, -1.8], title: 'mutate.py', code: 'nums = [3, 1, 2]\nnums[0] = 10\nnums.append(4)\nnums.sort()', highlight: 1 },
          listCells('nums', [3, 1, 2], [6.4, 2.4]),
          { id: 'n-nums', type: 'tag', at: [6.4, 4.8], name: 'nums', to: 'nums', color: 'sky' },
          { id: 'b-same', type: 'bubble', at: [6.4, 2.4, 0.4], text: 'same object every time', offset: [80, -90], size: 13 },
        ],
        focus: ['nums', 'mcode'],
        timeline: {
          tracks: [
            seq('mcode', 'highlight', [1, 2, 3, 4], 0, 1300),
            seq('nums', 'values', [['3', '1', '2'], ['10', '1', '2'], ['10', '1', '2', '4'], ['1', '2', '4', '10']], 0, 1300),
            seq('nums', 'highlight', [[], [0], [3], [0, 1, 2, 3]], 0, 1300),
            { target: 'b-same', do: 'show', at: 4000 },
          ],
          duration: 6600,
        },
        alt: 'The list [3, 1, 2] changes in place: the first cell becomes 10, a 4 is appended, then the cells reorder to 1, 2, 4, 10. The name nums never moves.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'Shared',
      kind: 'example',
      title: 'A function can change your list',
      learn: 3,
      body: [
        'When you pass a list to a function, Python does **not copy** it. The parameter becomes a **second name for the same list**.',
        'So when `add_bonus` appends through `points`, the caller sees the change through `scores`. When the call ends, `points` disappears; the change stays.',
      ],
      blocks: [
        { type: 'code', title: 'bonus.py', code: 'def add_bonus(points):\n    points.append(10)\n\nscores = [7, 9]\nadd_bonus(scores)\nprint(scores)      # [7, 9, 10]', highlight: 2 },
      ],
      scene: {
        items: [
          { id: 'frame-main', type: 'slab', at: [0, 4.2], w: 3.6, d: 2.2, h: 0.5, color: 'peach', label: 'module', labelSize: 15 },
          { id: 'frame-fn', type: 'slab', at: [8.4, 4.2], w: 3.6, d: 2.2, h: 0.5, color: 'lilac', label: 'add_bonus()', labelSize: 15 },
          { id: 'heap', type: 'zone', at: [4.2, 0], w: 5.2, d: 2.6, color: 'gray' },
          listCells('nums', [7, 9], [4.2, 0]),
          { id: 'n-nums', type: 'tag', at: [0, 4.2, 0.5], name: 'scores', to: 'nums', color: 'sky' },
          { id: 'n-p', type: 'tag', at: [8.4, 4.2, 0.5], name: 'points', to: 'nums', color: 'sky' },
        ],
        focus: ['nums', 'n-nums', 'n-p'],
        timeline: {
          tracks: [
            { target: 'frame-fn', do: 'show', at: 500 },
            { target: 'n-p', do: 'show', at: 1000 },
            seq('nums', 'values', [['7', '9', '10']], 2200, 100),
            seq('nums', 'highlight', [[2]], 2200, 100),
            { target: 'n-p', do: 'hide', at: 3600 },
            { target: 'frame-fn', do: 'hide', at: 3800 },
            seq('nums', 'highlight', [[]], 4200, 100),
            { target: 'n-nums', do: 'pulse', at: 4400 },
          ],
          duration: 6200,
        },
        alt: 'Two frames, module and add_bonus. The names scores and points both point to the same list. Appending through points adds 10; after the call, points disappears and scores still sees [7, 9, 10].',
      },
    },

    /* 6 ─────────── */
    {
      short: 'Rebind',
      kind: 'depth',
      title: 'Rebinding the parameter changes nothing',
      learn: 3,
      body: [
        'There is a difference between changing **the object** and changing **the name**. `points = []` inside the function makes `points` point to a **new** empty list.',
        'The caller’s list is untouched, because `scores` still points to the old one. Mutate through the parameter, or **return** a new list; do not just rebind.',
      ],
      blocks: [
        { type: 'code', title: 'reset.py', code: 'def reset(points):\n    points = []     # only moves the local name\n\nscores = [7, 9]\nreset(scores)\nprint(scores)       # [7, 9]', highlight: 2 },
        { type: 'callout', tone: 'tip', text: 'To really empty the caller’s list, mutate it: `points.clear()`.' },
      ],
      scene: {
        items: [
          { id: 'frame-main', type: 'slab', at: [0, 4.2], w: 3.6, d: 2.2, h: 0.5, color: 'peach', label: 'module', labelSize: 15 },
          { id: 'frame-fn', type: 'slab', at: [8.4, 4.2], w: 3.6, d: 2.2, h: 0.5, color: 'lilac', label: 'reset()', labelSize: 15 },
          { id: 'heap', type: 'zone', at: [4.2, 0], w: 8, d: 2.6, color: 'gray' },
          listCells('nums', [7, 9], [2.6, 0]),
          { id: 'empty', type: 'chip', at: [6.6, 0], text: '[ ]', color: 'mint', size: 'lg', title: 'new list' },
          { id: 'n-nums', type: 'tag', at: [0, 4.2, 0.5], name: 'scores', to: 'nums', color: 'sky' },
          { id: 'n-p', type: 'tag', at: [8.4, 4.2, 0.5], name: 'points', to: 'nums', color: 'sky' },
        ],
        focus: ['n-p', 'empty', 'nums'],
        timeline: {
          tracks: [
            { target: 'empty', do: 'show', at: 1400 },
            seq('n-p', 'to', ['empty'], 2000, 100),
            { target: 'n-p', do: 'pulse', at: 2100 },
            { target: 'n-p', do: 'hide', at: 3800 },
            { target: 'frame-fn', do: 'hide', at: 4000 },
            { target: 'empty', do: 'hide', at: 4200 },
            { target: 'n-nums', do: 'pulse', at: 4700 },
          ],
          duration: 6400,
        },
        alt: 'Inside reset, the name points moves to a new empty list; the list [7, 9] that scores points to is not changed. After the call the empty list is discarded.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'New object, or the same one?',
      body: [
        'Ask one question of every operation: does it **build a new object**, or **change the existing one**? Strings always give you a new object. Lists usually change in place, and every name for that list sees the change.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Builds a new object', items: ['`s.upper()`, `s.replace(…)`', '`s + "!"`', '`sorted(nums)`'] }, right: { title: 'Changes the same list', items: ['`nums.append(x)`', '`nums.sort()`', '`nums[i] = x`'] } },
        { type: 'checklist', items: ['Keep a string method’s result: `s = s.strip()`', 'A list passed to a function is shared, not copied', 'Rebinding a parameter does not affect the caller'] },
      ],
      scene: {
        items: [
          strCells('hey', 'Hey', [0, 0]),
          strCells('heyU', 'HEY', [0, 3.2]),
          { id: 'n-s', type: 'tag', at: [-2.4, 0.4], name: 's', to: 'hey', color: 'sky' },
          listCells('nums', [7, 9], [6.6, 1.2]),
          { id: 'n-nums', type: 'tag', at: [5.2, -1.4], name: 'scores', to: 'nums', color: 'sky' },
          { id: 'n-p', type: 'tag', at: [8.8, -1.4], name: 'points', to: 'nums', color: 'sky' },
        ],
        links: [{ id: 'l-copy', from: 'hey', to: 'heyU', kind: 'flow', arrow: true }],
        timeline: {
          tracks: [
            { target: 'heyU', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 300, dur: 900, ease: 'linear' },
            seq('nums', 'values', [['7', '9'], ['7', '9', '10']], 1600, 1200),
            { target: 'nums', do: 'pulse', at: 2800 },
          ],
          duration: 5200,
        },
        alt: 'Recap: on the left a string method produces a second string; on the right two names share one list that grows in place.',
      },
    },
  ],
};

/* ═════════════════════════ 11. larger-programs ═════════════════════════ */

const FN = {
  read: [-2.6, 3.4],
  analyze: [5.4, 3.4],
  main: [1.4, -0.6],
};
const fnBox = (id, label, extra = {}) => ({ id, type: 'box', at: FN[id], w: 2.8, d: 1.6, h: 0.7, color: 'lilac', label, labelSize: 12.5, mono: true, ...extra });
const mainSlab = (extra = {}) => ({ id: 'main', type: 'box', at: FN.main, w: 3, d: 2, h: 0.8, color: 'peach', label: 'main()', labelSize: 15, mono: true, ...extra });
const progTerm = (lines = [], extra = {}) => ({ id: 'pterm', type: 'screen', at: [10, -1.6], w: 5.6, rows: 5, title: 'Terminal', lines, ...extra });
const PIPES = [
  { id: 'p-read', from: 'read', to: 'main', kind: 'pipe', route: 'yx' },
  { id: 'p-an', from: 'main', to: 'analyze', kind: 'pipe', route: 'xy' },
  { id: 'p-out', from: 'main', to: 'pterm', kind: 'dashed', route: 'xy', label: 'print' },
];
const RUN_OUT = ['$ python3 stats.py', 'Number 1: 10', 'Number 2: 34', 'Number 3: -32', 'mean 4.0, min -32, max 34'];

const HELPERS_CODE = 'def read_numbers(how_many):\n    numbers = []\n    for i in range(how_many):\n        numbers.append(int(input(f"Number {i + 1}: ")))\n    return numbers\n\ndef analyze(numbers):\n    mean = sum(numbers) / len(numbers)\n    return f"mean {mean:.1f}, min {min(numbers)}, max {max(numbers)}"';
const MAIN_CODE = 'def main():\n    numbers = read_numbers(3)\n    report = analyze(numbers)\n    print(report)\n\nmain()';

const largerLesson = {
  id: 'larger-programs',
  title: 'Building a Larger Program',
  summary:
    'Split a program into small functions, test each piece on its own, and let a main function pass data between them through arguments and return values.',
  minutes: 8,
  learn: [
    'Splitting a task into helper functions',
    'A main() function that calls the helpers',
    'Passing data with arguments and return values',
    'Testing one piece at a time; avoiding globals',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Split',
      kind: 'concept',
      title: 'Do not build it all at once',
      learn: 0,
      body: [
        'Rule one of a bigger program: **don’t** write everything in one long block. Split the task into **small functions**, each with one job you can name.',
        'Our program reads three numbers and reports their mean, minimum and maximum. That is two jobs: **read** the numbers, **analyse** them.',
      ],
      blocks: [
        { type: 'sequence', items: ['Name the jobs: `read_numbers`, `analyze`', 'Write one helper and test it', 'Write the next helper and test it', 'Connect them in `main()`'] },
      ],
      scene: {
        items: [
          { id: 'mono', type: 'box', at: [1.4, 1.4], w: 5, d: 3, h: 1.4, color: 'peach', label: 'one long script', labelSize: 14, opacity: 1 },
          fnBox('read', 'read_numbers'),
          fnBox('analyze', 'analyze'),
        ],
        focus: ['mono', 'read', 'analyze'],
        timeline: {
          tracks: [
            { target: 'mono', do: 'pulse', at: 600 },
            { target: 'mono', do: 'tween', prop: 'h', from: 1.4, to: 0.2, at: 1600, dur: 900 },
            { target: 'mono', do: 'hide', at: 2300, dur: 400 },
            { target: 'read', do: 'show', at: 2400 },
            { target: 'analyze', do: 'show', at: 2800 },
            { target: 'read', do: 'pulse', at: 3600 },
            { target: 'analyze', do: 'pulse', at: 4000 },
          ],
          duration: 5800,
        },
        alt: 'One large block labelled "one long script" flattens and is replaced by two smaller function blocks: read_numbers and analyze.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Helpers',
      kind: 'how',
      title: 'Each helper does one job',
      learn: 0,
      body: [
        '`read_numbers` asks for numbers and **returns** them as a list. `analyze` takes a list and **returns** a summary string.',
        'Neither one prints the final report or knows about the other. Each has a clear **input** and **output**, so you can understand and test it alone.',
      ],
      blocks: [{ type: 'code', title: 'stats.py (helpers)', code: HELPERS_CODE }],
      scene: {
        items: [
          fnBox('read', 'read_numbers'),
          fnBox('analyze', 'analyze'),
          { id: 'in-read', type: 'chip', at: [-2.6, 5.4], text: 'how_many', color: 'mint', size: 'sm', title: 'in' },
          { id: 'out-read', type: 'chip', at: [-0.2, 4.8], text: '[…] list', color: 'mint', size: 'sm', title: 'out' },
          { id: 'in-an', type: 'chip', at: [5.4, 5.4], text: 'numbers', color: 'mint', size: 'sm', title: 'in' },
          { id: 'out-an', type: 'chip', at: [7.8, 4.8], text: '"mean …"', color: 'butter', size: 'sm', title: 'out' },
        ],
        links: [
          { id: 'l-in-read', from: 'in-read', to: 'read', kind: 'flow', arrow: true },
          { id: 'l-out-read', from: 'read', to: 'out-read', kind: 'flow', arrow: true },
          { id: 'l-in-an', from: 'in-an', to: 'analyze', kind: 'flow', arrow: true },
          { id: 'l-out-an', from: 'analyze', to: 'out-an', kind: 'flow', arrow: true },
        ],
        focus: ['read', 'analyze'],
        timeline: {
          tracks: [
            { target: 'in-read', do: 'show', at: 300 },
            { target: 'read', do: 'pulse', at: 900 },
            { target: 'out-read', do: 'show', at: 1400 },
            { target: 'in-an', do: 'show', at: 2300 },
            { target: 'analyze', do: 'pulse', at: 2900 },
            { target: 'out-an', do: 'show', at: 3400 },
          ],
          duration: 5400,
        },
        alt: 'Two function blocks, each with an input chip flowing in and an output chip flowing out: read_numbers takes how_many and gives a list; analyze takes numbers and gives a string.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'main()',
      kind: 'how',
      title: 'main() connects the pieces',
      learn: 1,
      body: [
        'A **main function** is the program’s outline: call this, then that, then print. Reading it tells you what the whole program does in four lines.',
        'The last line, `main()`, starts everything. Keeping that call on its own line makes it easy to switch off while you test a helper.',
      ],
      blocks: [{ type: 'code', runnable: false, title: 'stats.py (main)', code: MAIN_CODE, highlight: 6 }],
      scene: {
        items: [
          fnBox('read', 'read_numbers'),
          fnBox('analyze', 'analyze'),
          mainSlab(),
          { id: 'pcode', type: 'code', at: [-2.4, -4.2], title: 'stats.py', code: MAIN_CODE, highlight: 6, fontSize: 12 },
          progTerm(['$ python3 stats.py']),
        ],
        links: PIPES,
        focus: ['main', 'pcode'],
        timeline: {
          tracks: [
            seq('pcode', 'highlight', [6, 2, 3, 4], 200, 1200),
            { target: 'read', do: 'pulse', at: 1400 },
            { target: 'analyze', do: 'pulse', at: 2600 },
            { target: 'pterm', do: 'pulse', at: 3800 },
          ],
          duration: 6000,
        },
        alt: 'The main slab sits between the two helpers with pipes to each, and a dashed line to the terminal. The code panel highlights main(), then each line inside main.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'Data flow',
      kind: 'example',
      title: 'Data travels by argument and return',
      learn: 2,
      body: [
        'Follow the data. `read_numbers` **returns** the list; main stores it in `numbers`. main passes it as an **argument** to `analyze`, which **returns** the report.',
        'main is the hub: every piece of data passes through it, under a name you can see in one place.',
      ],
      blocks: [
        { type: 'terminal', lines: RUN_OUT },
      ],
      scene: {
        items: [
          fnBox('read', 'read_numbers'),
          fnBox('analyze', 'analyze'),
          mainSlab(),
          progTerm([]),
          { id: 'pkt', type: 'chip', at: [-2.6, 3.4, 0.8], text: '[10, 34, -32]', color: 'mint', size: 'sm' },
          { id: 'pkt2', type: 'chip', at: [5.4, 3.4, 0.8], text: '"mean 4.0, …"', color: 'butter', size: 'sm' },
          { id: 'n-numbers', type: 'tag', at: [0.2, 0.2, 0.8], name: 'numbers', toPoint: [1.4, -0.6, 1.1], color: 'sky' },
        ],
        links: PIPES,
        focus: ['pkt', 'pkt2', 'main'],
        timeline: {
          tracks: [
            seq('pterm', 'lines', [RUN_OUT.slice(0, 2), RUN_OUT.slice(0, 3), RUN_OUT.slice(0, 4)], 0, 500),
            { target: 'read', do: 'pulse', at: 200 },
            { target: 'pkt', do: 'show', at: 1500 },
            { target: 'pkt', do: 'move', path: [[-2.6, 3.4, 0.8], [-2.6, -0.6, 0.6], [1.4, -0.6, 0.95]], at: 1500, dur: 1200 },
            { target: 'n-numbers', do: 'show', at: 2700 },
            { target: 'pkt', do: 'move', path: [[1.4, -0.6, 0.95], [5.4, -0.6, 0.6], [5.4, 3.4, 0.8]], at: 3100, dur: 1200 },
            { target: 'pkt', do: 'hide', at: 4300 },
            { target: 'analyze', do: 'pulse', at: 4300 },
            { target: 'pkt2', do: 'show', at: 4600 },
            { target: 'pkt2', do: 'move', path: [[5.4, 3.4, 0.8], [5.4, -0.6, 0.6], [1.4, -0.6, 0.95]], at: 4600, dur: 1200 },
            { target: 'pkt2', do: 'move', path: [[1.4, -0.6, 0.95], [9.6, -1.6, 1.4]], at: 5900, dur: 700 },
            { target: 'pkt2', do: 'hide', at: 6600 },
            seq('pterm', 'lines', [RUN_OUT], 6600, 100),
          ],
          duration: 8000,
        },
        alt: 'A list chip [10, 34, -32] travels from read_numbers into main, then on to analyze. A report string comes back to main and goes to the terminal.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'Test',
      kind: 'try',
      title: 'Test one piece on its own',
      learn: 3,
      body: [
        'Before wiring everything together, try each helper with input you choose. **Comment out** `main()` and call the helper directly with a known list.',
        'If `analyze([1, 2, 3])` does not print the mean 2.0, the bug is inside `analyze`. You have shrunk the search to one small function.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'stats.py (while testing)', code: '# main()\n\nprint(analyze([1, 2, 3]))', highlight: 3 },
        { type: 'output', text: 'mean 2.0, min 1, max 3' },
      ],
      scene: {
        items: [
          fnBox('read', 'read_numbers', { opacity: 0.35 }),
          fnBox('analyze', 'analyze'),
          mainSlab({ opacity: 0.35, label: '# main()' }),
          progTerm(['$ python3 stats.py']),
          { id: 'pkt', type: 'chip', at: [5.4, 6.6, 0.3], text: '[1, 2, 3]', color: 'mint', size: 'sm', title: 'test input' },
          { id: 'pkt2', type: 'chip', at: [5.4, 3.4, 0.8], text: '"mean 2.0, …"', color: 'butter', size: 'sm' },
        ],
        links: [{ id: 'l-test', from: 'analyze', to: 'pterm', kind: 'flow', route: 'xy', arrow: true }],
        focus: ['analyze', 'pkt', 'pterm'],
        timeline: {
          tracks: [
            { target: 'pkt', do: 'move', path: [[5.4, 6.6, 0.3], [5.4, 3.4, 0.8]], at: 400, dur: 1000 },
            { target: 'pkt', do: 'hide', at: 1400 },
            { target: 'analyze', do: 'pulse', at: 1400 },
            { target: 'pkt2', do: 'show', at: 1800 },
            { target: 'pkt2', do: 'move', path: [[5.4, 3.4, 0.8], [9.6, 3.4, 0.8], [9.6, -1.6, 1.4]], at: 1800, dur: 1300 },
            { target: 'pkt2', do: 'hide', at: 3100 },
            seq('pterm', 'lines', [['$ python3 stats.py', 'mean 2.0, min 1, max 3']], 3100, 100),
          ],
          duration: 5400,
        },
        alt: 'main and read_numbers are dimmed. A test list [1, 2, 3] goes into analyze alone, and its result appears on the terminal.',
      },
    },

    /* 6 ─────────── */
    {
      short: 'No globals',
      kind: 'tradeoff',
      title: 'Pass data in; don’t reach for globals',
      learn: 3,
      body: [
        'A helper *could* read a variable defined at the top level of the file. Then its input is **hidden**: the call `analyze()` no longer says what it works on, and any code anywhere could change that variable first.',
        'Arguments make the dependency **visible**, and the function works with any list, including your test list.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Hidden input (avoid)', items: ['`def analyze():`', 'reads a global `numbers`', 'can only analyse that one list'] }, right: { title: 'Explicit input', items: ['`def analyze(numbers):`', 'gets the list as an argument', 'works on any list you pass'] } },
      ],
      scene: {
        items: [
          fnBox('analyze', 'analyze'),
          mainSlab(),
          { id: 'glob', type: 'box', at: [9.6, 0.2], w: 1.8, d: 1.4, h: 0.6, color: 'rose', label: 'numbers', labelSize: 12, mono: true, title: 'global' },
          { id: 'pkt', type: 'chip', at: [1.4, -0.6, 0.95], text: '[10, 34, -32]', color: 'mint', size: 'sm' },
        ],
        links: [
          { id: 'p-an', from: 'main', to: 'analyze', kind: 'pipe', route: 'xy', label: 'argument' },
          { id: 'l-glob', from: 'analyze', to: 'glob', kind: 'dashed', color: 'rose', label: 'hidden read' },
        ],
        focus: ['analyze', 'glob', 'pkt'],
        timeline: {
          tracks: [
            { target: 'glob', do: 'blink', at: 300, dur: 1200, times: 3 },
            { target: 'pkt', do: 'show', at: 2000 },
            { target: 'pkt', do: 'move', path: [[1.4, -0.6, 0.95], [5.4, -0.6, 0.6], [5.4, 3.4, 0.8]], at: 2000, dur: 1400 },
            { target: 'pkt', do: 'hide', at: 3400 },
            { target: 'analyze', do: 'pulse', at: 3400 },
          ],
          duration: 5200,
        },
        alt: 'analyze has a dashed red line to a global variable, a hidden input. Below, the preferred path: main passes the list along a pipe as an argument.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Small pieces, clear connections',
      body: [
        'A larger program is many small functions plus one outline that connects them. Data goes **in** through arguments and comes **out** through `return`. Test every piece before you connect it.',
      ],
      blocks: [
        { type: 'checklist', items: ['One job per function, named for that job', '`main()` reads like the program’s outline', 'Arguments in, return values out', 'Test helpers alone; avoid global variables'] },
      ],
      scene: {
        items: [fnBox('read', 'read_numbers'), fnBox('analyze', 'analyze'), mainSlab(), progTerm(RUN_OUT), { id: 'pkt', type: 'chip', at: [-2.6, 3.4, 0.8], text: '[10, 34, -32]', color: 'mint', size: 'sm' }],
        links: PIPES,
        timeline: {
          tracks: [
            { target: 'pkt', do: 'move', path: [[-2.6, 3.4, 0.8], [-2.6, -0.6, 0.6], [1.4, -0.6, 0.95], [5.4, -0.6, 0.6], [5.4, 3.4, 0.8]], at: 300, dur: 3000 },
            seq('pkt', 'text', ['[10, 34, -32]', '"mean 4.0, …"'], 300, 6000),
            { target: 'pkt', do: 'move', path: [[5.4, 3.4, 0.8], [5.4, -0.6, 0.6], [1.4, -0.6, 0.95], [9.6, -1.6, 1.4]], at: 3500, dur: 1800 },
            { target: 'pterm', do: 'pulse', at: 5300 },
            { target: 'pkt', do: 'hide', at: 5300 },
          ],
          duration: 6600,
        },
        alt: 'Recap: data flows from read_numbers through main to analyze, and the report flows back through main to the terminal.',
      },
    },
  ],
};

export default [rangeLesson, bestLesson, formattingLesson, immutabilityLesson, largerLesson];
