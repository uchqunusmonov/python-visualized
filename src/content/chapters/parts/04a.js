// Lessons for chapter 04, group a. Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE1.md.
// Adapted from MOOC.fi programming-26, part 4 sections 1–4 (CC BY-NC-SA 4.0), rewritten.

/* ════════════════════════ shared helpers ════════════════════════ */

// z of the middle of line k (1-based) on an upright `code` panel standing on the floor
// (default lineH 0.5, titleH 0.5).
const lineZ = (n, k) => 0.1 + 0.5 + n * 0.5 + 0.24 - 0.5 - 0.15 - (k - 0.5) * 0.5;

// A list drawn as a row of slots (cells) with value chips sitting on top.
// Slot i is centred at x0 + i. `used` slots get indices, the rest are spare capacity.
const slots = (id, x0, y, cap, used, extra = {}) => ({
  id,
  type: 'cells',
  at: [x0 + (cap - 1) / 2, y],
  cellW: 0.9,
  values: Array.from({ length: cap }, (_, i) => (i < used ? { v: '', color: 'sky' } : { v: '', color: 'gray', index: '' })),
  ...extra,
});
const ON = 0.32; // chips sit on top of the slots
const valChip = (id, text, x, y, extra = {}) => ({ id, type: 'chip', at: [x, y, ON], text, color: 'mint', size: 'sm', ...extra });

/* ════════════════════════ 1. running-debugging ════════════════════════ */

const AVG = [
  'def average(nums):',
  '    total = sum(nums)',
  '    return total / len(nums)',
  '',
  'scores = [7, 9, 5]',
  'result = average(scores)',
  'print(result)',
];
const DBG_AT = [1.2, -2.4];
const DBG_W = 6.8;
const dbgCode = (extra = {}) => ({ id: 'dbg', type: 'code', at: DBG_AT, w: DBG_W, title: 'scores.py', lines: AVG, ...extra });
const bpDot = (k, extra = {}) => ({
  id: 'bp',
  type: 'box',
  at: [DBG_AT[0] - DBG_W / 2 - 0.4, DBG_AT[1], lineZ(AVG.length, k) - 0.85],
  w: 0.36,
  d: 0.36,
  h: 0.36,
  r: 0.18,
  color: 'rose',
  ...extra,
});
const vars = (rows, extra = {}) => ({ id: 'vars', type: 'table', at: [8.2, -2.4], w: 4, title: 'Variables', color: 'sky', rows, minRows: 3, ...extra });

const runningDebugging = {
  id: 'running-debugging',
  title: 'Running and debugging code',
  summary:
    'Two ways to talk to Python — a script that runs top to bottom, and an interactive shell that answers line by line — plus the debugger, which lets you pause a program and watch it think.',
  minutes: 8,
  learn: [
    'A script runs top to bottom, then exits',
    'The interactive shell evaluates one line at a time',
    'Breakpoints pause a running program',
    'Step over, step into, and watch variables',
  ],
  steps: [
    /* 1 */
    {
      short: 'Script',
      kind: 'concept',
      title: 'A script runs from top to bottom',
      learn: 0,
      body: [
        'So far you have written **scripts**: whole programs saved in a `.py` file. When you run one, Python executes every line in order, prints what it was told to print, and **exits**.',
        'When the program ends, its variables are gone. To learn anything new, you edit the file and run it again.',
      ],
      blocks: [{ type: 'terminal', title: 'Terminal', lines: ['$ python3 scores.py', '7.0', '$ '] }],
      scene: {
        items: [
          { id: 'file', type: 'file', at: [-0.4, 1.6], name: 'scores.py', text: ['def average(n…', '  total = …', '', 'scores = […]', 'print(…)'] },
          { id: 'py', type: 'machine', at: [3.6, 1.6], w: 2.8, d: 2.8, label: 'python3', chipLabel: 'run', busy: true },
          { id: 'term', type: 'screen', at: [8.2, -0.8], w: 4.2, rows: 4, title: 'Terminal', lines: [] },
          { id: 'pkt', type: 'chip', at: [-0.4, 1.6, 1.9], text: 'line 1…7', color: 'sky', size: 'sm' },
        ],
        links: [
          { id: 'l-run', from: 'file', to: 'py', kind: 'flow', label: 'top → bottom' },
          { id: 'l-out', from: 'py', to: 'term', kind: 'pipe', route: 'xy', arrow: true },
        ],
        focus: ['file', 'py', 'term'],
        timeline: {
          tracks: [
            { target: 'term', do: 'type', text: '$ python3 scores.py', at: 200, dur: 1100 },
            { target: 'pkt', do: 'show', at: 1400 },
            { target: 'pkt', do: 'move', path: [[-0.4, 1.6, 1.9], [1.6, 1.6, 1.4], [3.6, 1.6, 0.9]], at: 1400, dur: 1200 },
            { target: 'pkt', do: 'hide', at: 2600, dur: 250 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['$ python3 scores.py'], ['$ python3 scores.py', '7.0'], ['$ python3 scores.py', '7.0', '$ ']], at: 2900, dur: 1500 },
            { target: 'py', do: 'pulse', at: 2800 },
          ],
          duration: 5800,
        },
      },
    },

    /* 2 */
    {
      short: 'REPL',
      kind: 'how',
      title: 'The shell answers one line at a time',
      learn: 1,
      body: [
        'Type `python3` with no file name and you get the **interactive shell**, also called the **REPL**: it **R**eads a line, **E**valuates it, **P**rints the result, and **L**oops back to the `>>>` prompt.',
        'An expression shows its value immediately — no `print` needed. An assignment shows nothing, but the name stays alive for the next line.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['$ python3', '>>> 7 * 6', '42', '>>> x = 5', '>>> x + 1', '6', '>>> exit()'] },
      ],
      scene: {
        items: [
          { id: 'r-read', type: 'box', at: [0, 0], w: 1.5, d: 1.5, h: 0.6, color: 'sky', label: 'Read', labelSize: 13 },
          { id: 'r-eval', type: 'box', at: [3, 0], w: 1.5, d: 1.5, h: 0.6, color: 'lilac', label: 'Eval', labelSize: 13 },
          { id: 'r-print', type: 'box', at: [3, 3], w: 1.5, d: 1.5, h: 0.6, color: 'mint', label: 'Print', labelSize: 13 },
          { id: 'r-loop', type: 'box', at: [0, 3], w: 1.5, d: 1.5, h: 0.6, color: 'peach', label: 'Loop', labelSize: 13 },
          { id: 'term', type: 'screen', at: [8, -0.6], w: 4.2, rows: 6, title: 'python3', lines: ['>>> '] },
          { id: 'pkt', type: 'chip', at: [0, 0, 0.6], text: '7 * 6', color: 'accent', size: 'sm' },
        ],
        links: [
          { id: 'c1', from: 'r-read', to: 'r-eval', kind: 'flow', arrow: true },
          { id: 'c2', from: 'r-eval', to: 'r-print', kind: 'flow', arrow: true },
          { id: 'c3', from: 'r-print', to: 'r-loop', kind: 'flow', arrow: true },
          { id: 'c4', from: 'r-loop', to: 'r-read', kind: 'flow', arrow: true },
        ],
        focus: ['term', 'pkt', 'r-read', 'r-eval', 'r-print', 'r-loop'],
        timeline: {
          tracks: [
            { target: 'term', do: 'steps', prop: 'lines', values: [['>>> 7 * 6'], ['>>> 7 * 6', '42'], ['>>> 7 * 6', '42', '>>> x = 5'], ['>>> 7 * 6', '42', '>>> x = 5', '>>> x + 1'], ['>>> 7 * 6', '42', '>>> x = 5', '>>> x + 1', '6']], at: 200, dur: 6000 },
            { target: 'pkt', do: 'move', path: [[0, 0, 0.6], [3, 0, 0.6], [3, 3, 0.6], [0, 3, 0.6], [0, 0, 0.6]], at: 200, dur: 2400, ease: 'linear' },
            { target: 'pkt', do: 'steps', prop: 'text', values: ['7 * 6', '42', '42', '>>>'], at: 200, dur: 2400 },
            { target: 'pkt', do: 'move', path: [[0, 0, 0.6], [3, 0, 0.6], [3, 3, 0.6], [0, 3, 0.6], [0, 0, 0.6]], at: 3800, dur: 2400, ease: 'linear' },
            { target: 'pkt', do: 'steps', prop: 'text', values: ['x + 1', '6', '6', '>>>'], at: 3800, dur: 2400 },
          ],
          duration: 7600,
        },
      },
    },

    /* 3 */
    {
      short: 'Scratchpad',
      kind: 'try',
      title: 'Use the shell as a scratchpad',
      body: [
        'The shell is the fastest way to answer *"what does this do?"* Unsure what `"abc".upper()` returns, or whether `7 // 2` is 3 or 3.5? Ask Python directly.',
        'Running `python3 -i scores.py` runs your script and then **keeps the shell open**, with all the script’s variables still there to inspect.',
      ],
      blocks: [
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 -i scores.py', '7.0', '>>> scores', '[7, 9, 5]', '>>> sum(scores)', '21'] },
        { type: 'callout', tone: 'tip', text: 'Experiment in the shell, then copy what works into your script.' },
      ],
      scene: {
        items: [
          { id: 'file', type: 'file', at: [-0.4, 1.6], name: 'scores.py', text: ['def average(n…', '  total = …', '', 'scores = […]', 'print(…)'] },
          { id: 'py', type: 'machine', at: [3.6, 1.6], w: 2.8, d: 2.8, label: 'python3 -i', chipLabel: 'run', labelSize: 15 },
          { id: 'globals', type: 'table', at: [0.6, -3.0], title: 'still alive', color: 'sky', rows: [['scores', '[7, 9, 5]'], ['result', '7.0']] },
          { id: 'term', type: 'screen', at: [8.6, -0.8], w: 4.2, rows: 6, title: 'Terminal', lines: [] },
        ],
        links: [
          { id: 'l-run', from: 'file', to: 'py', kind: 'flow' },
          { id: 'l-keep', from: 'py', to: 'globals', kind: 'dashed', label: 'kept' },
          { id: 'l-out', from: 'py', to: 'term', kind: 'pipe', route: 'xy', arrow: true },
        ],
        focus: ['globals', 'term'],
        timeline: {
          tracks: [
            { target: 'term', do: 'steps', prop: 'lines', values: [['$ python3 -i scores.py'], ['$ python3 -i scores.py', '7.0', '>>> '], ['$ python3 -i scores.py', '7.0', '>>> scores', '[7, 9, 5]'], ['$ python3 -i scores.py', '7.0', '>>> scores', '[7, 9, 5]', '>>> sum(scores)', '21']], at: 300, dur: 5000 },
            { target: 'globals', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 1400, dur: 800, ease: 'linear' },
            { target: 'globals', do: 'steps', prop: 'highlight', values: [-1, 0, 0], at: 2000, dur: 3300 },
          ],
          duration: 6800,
        },
      },
    },

    /* 4 */
    {
      short: 'Breakpoint',
      kind: 'concept',
      title: 'A breakpoint pauses the program',
      learn: 2,
      body: [
        'A **debugger** runs your script under supervision. Click left of a line number in your editor to set a **breakpoint** — the red dot — and start debugging.',
        'The program runs normally until it reaches that line, then **freezes before executing it**. Everything — every variable, every value — is held still for you to inspect.',
      ],
      blocks: [
        { type: 'callout', tone: 'info', text: 'In VS Code: **F5** starts debugging, and the **Variables** pane lists every name and its value at the paused moment.' },
      ],
      scene: {
        items: [
          dbgCode({ highlight: 0 }),
          bpDot(6),
          vars([]),
          { id: 'b-bp', type: 'bubble', at: [DBG_AT[0] - DBG_W / 2 - 0.4, DBG_AT[1], lineZ(AVG.length, 6) - 0.5], text: 'breakpoint', offset: [-70, -40], tone: 'accent', size: 13 },
        ],
        focus: ['dbg', 'bp', 'vars'],
        timeline: {
          tracks: [
            { target: 'bp', do: 'show', at: 300 },
            { target: 'bp', do: 'pulse', at: 400 },
            { target: 'dbg', do: 'steps', prop: 'highlight', values: [1, 5, 6], at: 1300, dur: 1800 },
            { target: 'vars', do: 'steps', prop: 'rows', values: [[], [['average', 'function']], [['average', 'function'], ['scores', '[7, 9, 5]']]], at: 1300, dur: 1800 },
            { target: 'bp', do: 'blink', at: 3300, times: 2 },
          ],
          duration: 5400,
        },
      },
    },

    /* 5 */
    {
      short: 'Step over',
      kind: 'how',
      title: 'Step over runs one whole line',
      learn: 3,
      body: [
        '**Step over** executes the highlighted line and pauses again on the next one. If the line calls a function, the whole call runs at once — you only see its result.',
        'Watch the Variables pane: after line 6, `result` appears with the value `7.0`. That is the debugger’s superpower — you *see* each change instead of guessing.',
      ],
      blocks: [
        { type: 'table', head: ['Paused at', 'New in Variables'], rows: [['line 6', '—'], ['line 7', '`result = 7.0`']] },
      ],
      scene: {
        items: [
          dbgCode({ highlight: 6 }),
          bpDot(6),
          vars([['average', 'function'], ['scores', '[7, 9, 5]']]),
          { id: 'btn', type: 'chip', at: [3.4, 1.2], text: 'Step over ↷', color: 'accent', face: 'front', size: 'lg' },
        ],
        focus: ['dbg', 'vars', 'btn'],
        timeline: {
          tracks: [
            { target: 'btn', do: 'pulse', at: 1000 },
            { target: 'dbg', do: 'steps', prop: 'highlight', values: [6, 7], at: 1100, dur: 200 },
            { target: 'vars', do: 'steps', prop: 'rows', values: [[['average', 'function'], ['scores', '[7, 9, 5]']], [['average', 'function'], ['scores', '[7, 9, 5]'], ['result', '7.0']]], at: 1100, dur: 200 },
            { target: 'vars', do: 'steps', prop: 'highlight', values: [-1, 2], at: 1100, dur: 200 },
            { target: 'btn', do: 'pulse', at: 3000 },
            { target: 'dbg', do: 'steps', prop: 'highlight', values: [7, 0], at: 3100, dur: 200 },
          ],
          duration: 5200,
        },
      },
    },

    /* 6 */
    {
      short: 'Step into',
      kind: 'how',
      title: 'Step into follows the call',
      learn: 3,
      body: [
        'Paused at line 6 again, choose **step into** instead. Now the debugger follows the call *inside* `average`, pausing on its first line.',
        'A new **frame** appears on the call stack, with its own variables: `nums`, then `total`. When `return` runs, the frame is removed and you land back on line 6.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Step over', items: ['runs the call in one go', 'stays in the current function'] }, right: { title: 'Step into', items: ['enters the called function', 'pauses on its first line'] } },
      ],
      scene: {
        items: [
          dbgCode({ highlight: 6 }),
          bpDot(6),
          vars([['scores', '[7, 9, 5]']]),
          { id: 'calls', type: 'stack', at: [7.2, 2.6], w: 2.8, d: 1.5, title: 'call stack', minLayers: 2, layers: [{ label: '<module>', sub: 'line 6' }] },
        ],
        focus: ['dbg', 'vars', 'calls'],
        timeline: {
          tracks: [
            { target: 'dbg', do: 'steps', prop: 'highlight', values: [6, 2, 3, 6, 7], at: 600, dur: 5000 },
            {
              target: 'calls',
              do: 'steps',
              prop: 'layers',
              values: [
                [{ label: '<module>', sub: 'line 6' }],
                [{ label: '<module>', sub: 'line 6' }, { label: 'average()', color: 'lilac', sub: 'line 2' }],
                [{ label: '<module>', sub: 'line 6' }, { label: 'average()', color: 'lilac', sub: 'line 3' }],
                [{ label: '<module>', sub: 'line 6' }],
                [{ label: '<module>', sub: 'line 7' }],
              ],
              at: 600,
              dur: 5000,
            },
            {
              target: 'vars',
              do: 'steps',
              prop: 'rows',
              values: [
                [['scores', '[7, 9, 5]']],
                [['nums', '[7, 9, 5]']],
                [['nums', '[7, 9, 5]'], ['total', '21']],
                [['scores', '[7, 9, 5]']],
                [['scores', '[7, 9, 5]'], ['result', '7.0']],
              ],
              at: 600,
              dur: 5000,
            },
          ],
          duration: 7000,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Three ways to look at a program',
      body: [
        'Run a **script** to execute a whole program. Open the **shell** to try one idea at a time. Reach for the **debugger** when the program does something you did not expect — pause it, step through it, and watch the values change.',
      ],
      blocks: [
        { type: 'checklist', items: ['`python3 file.py` runs top to bottom, then exits', '`>>>` evaluates and shows each expression', '`python3 -i file.py` keeps the variables afterwards', 'Breakpoint → pause; step over / step into → advance'] },
        { type: 'callout', tone: 'tip', text: 'No editor at hand? Write `breakpoint()` in your code to pause there in Python’s built-in text debugger, `pdb`.' },
      ],
      scene: {
        items: [
          { id: 'file', type: 'file', at: [-1.4, 3.2], name: 'scores.py' },
          { id: 'term', type: 'screen', at: [-1.2, -1.6], w: 3.4, rows: 3, title: 'python3', lines: ['>>> 7 * 6', '42'] },
          dbgCode({ highlight: 6, at: [5.4, -2.4] }),
          { ...bpDot(6), at: [5.4 - DBG_W / 2 - 0.4, -2.4, lineZ(AVG.length, 6) - 0.85] },
          { id: 'py', type: 'machine', at: [3.2, 3.2], w: 2.4, d: 2.4, label: 'python3', chipLabel: 'run', busy: true, labelSize: 14 },
        ],
        links: [
          { id: 'l-run', from: 'file', to: 'py', kind: 'flow', label: 'script' },
          { id: 'l-repl', from: 'term', to: 'py', kind: 'dashed', label: 'shell' },
          { id: 'l-dbg', from: 'dbg', to: 'py', kind: 'dashed', label: 'debugger' },
        ],
        timeline: {
          tracks: [
            { target: 'file', do: 'pulse', at: 300 },
            { target: 'term', do: 'pulse', at: 1300 },
            { target: 'dbg', do: 'steps', prop: 'highlight', values: [6, 2, 3, 6, 7], at: 2300, dur: 3000 },
            { target: 'bp', do: 'pulse', at: 2300 },
          ],
          duration: 6600,
        },
      },
    },
  ],
};

/* ════════════════════════ 2. return-values ════════════════════════ */

const fnBox = (id, label, at, extra = {}) => ({ id, type: 'box', at, w: 1.9, d: 1.9, h: 1.1, color: 'lilac', label, labelSize: 14, mono: true, ...extra });

const returnValues = {
  id: 'return-values',
  title: 'Return values',
  summary:
    'A function can hand a value back to the code that called it. That value is an object like any other — and it is not the same thing as text printed on the screen.',
  minutes: 8,
  learn: [
    '`return` sends a value back to the caller',
    '`return` ends the function immediately',
    'Printing is not returning',
    'With no `return`, a function gives back `None`',
  ],
  steps: [
    /* 1 */
    {
      short: 'Give back',
      kind: 'concept',
      title: 'A call is replaced by its value',
      learn: 0,
      body: [
        'The **`return`** statement sends a value back to the place where the function was called. That value is the **return value**.',
        'In `result = my_sum(2, 3)`, the arguments travel in, the body computes `2 + 3`, and the object `5` travels back out. The call expression *becomes* `5`, and `result` is bound to it.',
      ],
      blocks: [
        { type: 'code', title: 'sum.py', code: 'def my_sum(a, b):\n    return a + b\n\nresult = my_sum(2, 3)\nprint("Sum:", result)', highlight: 2 },
        { type: 'output', text: 'Sum: 5' },
      ],
      scene: {
        items: [
          fnBox('fn', 'my_sum', [4, 0]),
          { id: 'call', type: 'chip', at: [0, 3], text: 'result = my_sum(2, 3)', color: 'sand', face: 'front', size: 'lg', h: 0.6 },
          { id: 'a1', type: 'chip', at: [0.4, 3, 0.6], text: '2', color: 'mint', size: 'sm' },
          { id: 'a2', type: 'chip', at: [1.4, 3, 0.6], text: '3', color: 'mint', size: 'sm' },
          { id: 'ret', type: 'chip', at: [4, 0, 1.1], text: '5', color: 'mint' },
          { id: 'n-result', type: 'tag', at: [-1.8, 6.4], name: 'result', to: 'ret', color: 'sky' },
        ],
        links: [{ id: 'l-call', from: 'call', to: 'fn', kind: 'dashed', route: 'xy', label: 'call' }],
        focus: ['fn', 'ret', 'n-result'],
        timeline: {
          tracks: [
            { target: 'a1', do: 'move', path: [[0.4, 3, 0.6], [4, 0, 1.1]], at: 300, dur: 1000 },
            { target: 'a1', do: 'hide', at: 1300, dur: 200 },
            { target: 'a2', do: 'move', path: [[1.4, 3, 0.6], [4, 0, 1.1]], at: 500, dur: 1000 },
            { target: 'a2', do: 'hide', at: 1500, dur: 200 },
            { target: 'fn', do: 'pulse', at: 1600 },
            { target: 'ret', do: 'show', at: 2000 },
            { target: 'ret', do: 'move', path: [[4, 0, 1.1], [2, 3, 1.4], [0, 5, 0]], at: 2100, dur: 1300 },
            { target: 'n-result', do: 'show', at: 3500 },
          ],
          duration: 5600,
        },
      },
    },

    /* 2 */
    {
      short: 'Use it',
      kind: 'how',
      title: 'A return value is just a value',
      body: [
        'You do not have to store a return value in a variable first. It can go **straight into another call**, an arithmetic expression, or a comparison.',
        'You have used this all along: `int(input())` hands the string from `input` directly to `int`, which hands an integer back.',
      ],
      blocks: [
        { type: 'code', runnable: false, code: 'print("The sum is", my_sum(4, 6))\ntwice = my_sum(4, 6) * 2   # 20\nage = int(input("Age: "))' },
      ],
      scene: {
        items: [
          fnBox('fn', 'my_sum', [0, 0]),
          fnBox('fn-print', 'print', [4.4, 0], { color: 'peach' }),
          { id: 'ret', type: 'chip', at: [0, 0, 1.1], text: '10', color: 'mint' },
          { id: 'term', type: 'screen', at: [9.2, -1.6], w: 3.8, rows: 2, title: 'Terminal', lines: [] },
        ],
        links: [
          { id: 'l-v', from: 'fn', to: 'fn-print', kind: 'flow', arrow: true, label: 'value' },
          { id: 'l-t', from: 'fn-print', to: 'term', kind: 'pipe', route: 'xy', arrow: true, label: 'text' },
        ],
        focus: ['fn', 'fn-print', 'ret', 'term'],
        timeline: {
          tracks: [
            { target: 'fn', do: 'pulse', at: 300 },
            { target: 'ret', do: 'show', at: 500 },
            { target: 'ret', do: 'move', path: [[0, 0, 1.1], [2.2, 0, 1.6], [4.4, 0, 1.1]], at: 700, dur: 1300 },
            { target: 'ret', do: 'hide', at: 2000, dur: 250 },
            { target: 'fn-print', do: 'pulse', at: 2100 },
            { target: 'term', do: 'type', text: 'The sum is 10', at: 2500, dur: 900 },
          ],
          duration: 5000,
        },
      },
    },

    /* 3 */
    {
      short: 'Exit early',
      kind: 'example',
      title: '`return` ends the function at once',
      learn: 1,
      body: [
        'When `return` runs, the function stops **immediately** — any lines after it are skipped. One call can never execute two `return` statements.',
        'Watch `smallest(3, 7)`: the condition is true, line 3 returns `3`, and line 4 never runs. For `smallest(5, 2)` the condition is false, so execution falls through to line 4.',
      ],
      blocks: [
        { type: 'terminal', title: 'Output', lines: ['3', '2'] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.6, -2.4], title: 'smallest.py', lines: ['def smallest(a, b):', '    if a < b:', '        return a', '    return b', '', 'print(smallest(3, 7))', 'print(smallest(5, 2))'], highlight: 0 },
          { id: 'locals', type: 'table', at: [5.4, -2.2], title: 'smallest()', color: 'lilac', rows: [], minRows: 2 },
          { id: 'ret', type: 'chip', at: [7.6, -0.4, 0], text: '3', color: 'mint' },
          { id: 'term', type: 'screen', at: [9.4, -1.6], w: 3, rows: 3, title: 'Output', lines: [] },
        ],
        focus: ['code', 'locals', 'term'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [6, 2, 3, 6, 7, 2, 4, 7, 0], at: 200, dur: 7200 },
            { target: 'locals', do: 'steps', prop: 'rows', values: [[], [['a', '3'], ['b', '7']], [['a', '3'], ['b', '7']], [], [], [['a', '5'], ['b', '2']], [['a', '5'], ['b', '2']], [], []], at: 200, dur: 7200 },
            { target: 'ret', do: 'steps', prop: 'text', values: ['3', '2'], at: 200, dur: 6400 },
            { target: 'ret', do: 'tween', prop: 'opacity', from: 0, to: 1, at: 2400, dur: 200 },
            { target: 'ret', do: 'tween', prop: 'opacity', from: 1, to: 0, at: 3200, dur: 200 },
            { target: 'ret', do: 'tween', prop: 'opacity', from: 0, to: 1, at: 5600, dur: 200 },
            { target: 'ret', do: 'tween', prop: 'opacity', from: 1, to: 0, at: 6400, dur: 200 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['3'], ['3', '2']], at: 0, dur: 9600 },
          ],
          duration: 9000,
        },
      },
    },

    /* 4 */
    {
      short: 'Print ≠ return',
      kind: 'problem',
      title: 'Printing is not returning',
      learn: 2,
      body: [
        '`print` sends **text to the screen** — for a human to read. `return` sends **a value to the caller** — for the program to use. They look alike in the output, but only one gives your code something to work with.',
        'Below, both functions show `7` on screen. But `max_ret` gives `7` back, while `max_print` gives back nothing useful.',
      ],
      blocks: [
        { type: 'code', code: 'def max_ret(a, b):\n    return max(a, b)\n\ndef max_print(a, b):\n    print(max(a, b))\n\nx = max_ret(3, 7)     # x is 7\ny = max_print(3, 7)   # prints 7, y is None' },
      ],
      scene: {
        items: [
          fnBox('fn-r', 'max_ret', [0, 0]),
          fnBox('fn-p', 'max_print', [5, 0]),
          { id: 'v-r', type: 'chip', at: [0, 0, 1.1], text: '7', color: 'mint' },
          { id: 'v-p', type: 'chip', at: [5, 0, 1.1], text: '"7"', color: 'butter', size: 'sm' },
          { id: 'none', type: 'chip', at: [5, 0, 1.1], text: 'None', color: 'gray' },
          { id: 'term', type: 'screen', at: [9.6, -1.8], w: 2.8, rows: 2, title: 'Screen', lines: [] },
          { id: 'n-x', type: 'tag', at: [-1.4, 4.6], name: 'x', to: 'v-r', color: 'sky' },
          { id: 'n-y', type: 'tag', at: [3.6, 4.6], name: 'y', to: 'none', color: 'sky' },
        ],
        links: [{ id: 'l-scr', from: 'fn-p', to: 'term', kind: 'pipe', route: 'xy', arrow: true, label: 'print' }],
        focus: ['v-r', 'none', 'n-x', 'n-y', 'term'],
        timeline: {
          tracks: [
            { target: 'v-r', do: 'show', at: 300 },
            { target: 'v-r', do: 'move', path: [[0, 0, 1.1], [0, 3.4, 0]], at: 400, dur: 1000 },
            { target: 'n-x', do: 'show', at: 1500 },
            { target: 'v-p', do: 'show', at: 2000 },
            { target: 'v-p', do: 'move', path: [[5, 0, 1.1], [7.4, -0.4, 1.2], [9.6, -1.8, 1.2]], at: 2100, dur: 1100 },
            { target: 'v-p', do: 'hide', at: 3200, dur: 200 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['7']], at: 3100, dur: 200 },
            { target: 'none', do: 'show', at: 3600 },
            { target: 'none', do: 'move', path: [[5, 0, 1.1], [5, 3.4, 0]], at: 3700, dur: 1000 },
            { target: 'n-y', do: 'show', at: 4800 },
          ],
          duration: 6600,
        },
      },
    },

    /* 5 */
    {
      short: 'None',
      kind: 'how',
      title: 'No `return` means `None`',
      learn: 3,
      body: [
        'Every call returns *something*. If the body ends without reaching a `return` — or hits a bare `return` with no value — the call returns **`None`**, Python’s object for “no value”.',
        'A bare `return` is still useful: it **exits early**. Here an empty name stops the function before the greeting.',
      ],
      blocks: [
        { type: 'code', code: 'def greet(name):\n    if name == "":\n        print("???")\n        return\n    print("Hello,", name)\n\nr = greet("Emily")\nprint(r)' },
        { type: 'terminal', title: 'Output', lines: ['Hello, Emily', 'None'] },
      ],
      scene: {
        items: [
          fnBox('fn', 'greet', [0, 0]),
          { id: 'end-r', type: 'box', at: [3.6, -1.2], w: 1.6, d: 1.2, h: 0.4, color: 'paper', label: 'bare return', labelSize: 11 },
          { id: 'end-e', type: 'box', at: [3.6, 1.2], w: 1.6, d: 1.2, h: 0.4, color: 'paper', label: 'end of body', labelSize: 11 },
          { id: 'none', type: 'chip', at: [7, 0, 0], text: 'None', color: 'gray', size: 'lg' },
          { id: 'n-r', type: 'tag', at: [5.4, 3.4], name: 'r', to: 'none', color: 'sky' },
        ],
        links: [
          { id: 'l1', from: 'fn', to: 'end-r', kind: 'flow', arrow: true },
          { id: 'l2', from: 'fn', to: 'end-e', kind: 'flow', arrow: true },
          { id: 'l3', from: 'end-r', to: 'none', kind: 'line', arrow: true },
          { id: 'l4', from: 'end-e', to: 'none', kind: 'line', arrow: true },
        ],
        focus: ['none', 'n-r', 'end-r', 'end-e'],
        timeline: {
          tracks: [
            { target: 'end-e', do: 'pulse', at: 400 },
            { target: 'end-r', do: 'pulse', at: 1400 },
            { target: 'none', do: 'pulse', at: 2400 },
            { target: 'n-r', do: 'show', at: 2800 },
          ],
          duration: 4800,
        },
      },
    },

    /* 6 */
    {
      short: 'Predict',
      kind: 'try',
      title: 'Predict: `print(print("hi"))`',
      body: [
        'Work it out before you run it. The inner call runs first: it **prints** `hi` and **returns** `None`. The outer `print` then receives that `None` and prints it.',
        'Two lines of output, from two different mechanisms: one side effect, one return value.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> print(print("hi"))', 'hi', 'None'] },
      ],
      scene: {
        items: [
          fnBox('fn-in', 'print', [0, 0], { color: 'peach', title: 'inner' }),
          fnBox('fn-out', 'print', [4.2, 0], { color: 'peach', title: 'outer' }),
          { id: 'none', type: 'chip', at: [0, 0, 1.1], text: 'None', color: 'gray' },
          { id: 'term', type: 'screen', at: [8.8, -1.6], w: 3, rows: 3, title: 'Screen', lines: [] },
        ],
        links: [
          { id: 'l-v', from: 'fn-in', to: 'fn-out', kind: 'flow', arrow: true, label: 'returns' },
          { id: 'l-t', from: 'fn-out', to: 'term', kind: 'pipe', route: 'xy', arrow: true },
        ],
        focus: ['fn-in', 'fn-out', 'none', 'term'],
        timeline: {
          tracks: [
            { target: 'fn-in', do: 'pulse', at: 300 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['hi']], at: 500, dur: 400 },
            { target: 'none', do: 'show', at: 1300 },
            { target: 'none', do: 'move', path: [[0, 0, 1.1], [2.1, 0, 1.6], [4.2, 0, 1.1]], at: 1500, dur: 1200 },
            { target: 'none', do: 'hide', at: 2700, dur: 200 },
            { target: 'fn-out', do: 'pulse', at: 2800 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['hi'], ['hi', 'None']], at: 3000, dur: 400 },
          ],
          duration: 5000,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Values go back, text goes out',
      body: [
        'A function has two separate exits for information. `return` hands **a value back to the caller**, where it can be stored, computed with or passed on. `print` sends **text out to the screen**, where only a human can use it.',
      ],
      blocks: [
        { type: 'checklist', items: ['`return value` gives the call its value', '`return` stops the function immediately', 'Return values work anywhere a value does', 'No `return` (or a bare one) → `None`'] },
      ],
      scene: {
        items: [
          fnBox('fn', 'my_sum', [3, 0]),
          { id: 'ret', type: 'chip', at: [0, 2.6, 0], text: '5', color: 'mint' },
          { id: 'n-result', type: 'tag', at: [-1.4, 4.4], name: 'result', to: 'ret', color: 'sky' },
          { id: 'term', type: 'screen', at: [7.6, -1.6], w: 3, rows: 2, title: 'Screen', lines: ['Sum: 5'] },
        ],
        links: [
          { id: 'l-r', from: 'fn', to: 'ret', kind: 'flow', arrow: true, label: 'return' },
          { id: 'l-p', from: 'fn', to: 'term', kind: 'pipe', route: 'xy', arrow: true, label: 'print' },
        ],
        timeline: {
          tracks: [
            { target: 'ret', do: 'pulse', at: 400 },
            { target: 'term', do: 'pulse', at: 1400 },
          ],
          duration: 3600,
        },
      },
    },
  ],
};

/* ════════════════════════ 3. nested-calls ════════════════════════ */

const EXPR_TREE = (vals = {}) => ({
  label: vals.d ?? 'difference( , )',
  id: 'd',
  color: 'lilac',
  children: [
    { id: 's1', label: vals.s1 ?? 'my_sum(5, 2)', color: vals.s1 ? 'mint' : 'lilac' },
    { id: 's2', label: vals.s2 ?? 'my_sum(2, 3)', color: vals.s2 ? 'mint' : 'lilac' },
  ],
});

const QUAD = ['def double(x):', '    return 2 * x', '', 'def quadruple(x):', '    return double(double(x))', '', 'print(quadruple(5))'];
const F = (label, color, sub) => ({ label, color, sub });
const MOD = F('<module>', 'peach', 'line 7');
const QUAD_RUN = [
  { hl: 7, stack: [MOD], q: [], d: [] },
  { hl: 5, stack: [MOD, F('quadruple', 'lilac', 'x = 5')], q: [['x', '5']], d: [] },
  { hl: 2, stack: [MOD, F('quadruple', 'lilac', 'x = 5'), F('double', 'sky', 'x = 5')], q: [['x', '5']], d: [['x', '5']] },
  { hl: 5, stack: [MOD, F('quadruple', 'lilac', 'got 10')], q: [['x', '5']], d: [] },
  { hl: 2, stack: [MOD, F('quadruple', 'lilac', 'got 10'), F('double', 'sky', 'x = 10')], q: [['x', '5']], d: [['x', '10']] },
  { hl: 5, stack: [MOD, F('quadruple', 'lilac', 'got 20')], q: [['x', '5']], d: [] },
  { hl: 7, stack: [MOD], q: [], d: [] },
];
const QTICK = 1000;

const nestedCalls = {
  id: 'nested-calls',
  title: 'Calls inside calls',
  summary:
    'When one call sits inside another, Python evaluates from the inside out — and every running function gets its own frame on the call stack.',
  minutes: 8,
  learn: [
    'Arguments are evaluated before the call',
    'Nested calls run from the inside out',
    'Each call pushes a frame on the call stack',
    'A frame is popped when its function returns',
  ],
  steps: [
    /* 1 */
    {
      short: 'Inside out',
      kind: 'concept',
      title: 'Arguments are evaluated first',
      learn: [0, 1],
      body: [
        'Before Python can call a function, it needs the **values** of all its arguments. If an argument is itself a call, that inner call must finish first.',
        'So `difference(my_sum(5, 2), my_sum(2, 3))` is worked out **from the inside out**: the two inner calls, left to right, and only then the outer one.',
      ],
      blocks: [
        { type: 'code', code: 'def my_sum(a, b):\n    return a + b\n\ndef difference(a, b):\n    return a - b\n\nresult = difference(my_sum(5, 2), my_sum(2, 3))\nprint(result)   # 2' },
      ],
      scene: {
        items: [
          { id: 'tree', type: 'tree', at: [2, 0], root: EXPR_TREE(), title: 'the expression', gapX: 2.4 },
        ],
        focus: ['tree'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'steps', prop: 'highlight', values: [[], ['s1'], ['s2'], ['d'], []], at: 300, dur: 4000 },
            { target: 'tree', do: 'steps', prop: 'root', values: [EXPR_TREE(), EXPR_TREE({ s1: '7' }), EXPR_TREE({ s1: '7', s2: '5' }), EXPR_TREE({ s1: '7', s2: '5', d: 'difference(7, 5) → 2' })], at: 1100, dur: 3200 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 */
    {
      short: 'Rewrite',
      kind: 'how',
      title: 'Each call collapses into its value',
      learn: 1,
      body: [
        'A helpful mental model: every finished call is **replaced by its return value**, like simplifying a maths expression step by step.',
        'The line shrinks until a single value is left — and that value is what `result` gets.',
      ],
      blocks: [
        { type: 'sequence', items: ['`difference(my_sum(5, 2), my_sum(2, 3))`', '`difference(7, my_sum(2, 3))`', '`difference(7, 5)`', '`2`'] },
      ],
      scene: {
        items: [
          { id: 'expr', type: 'chip', at: [2, 0, 0], text: 'difference(my_sum(5, 2), my_sum(2, 3))', color: 'sand', face: 'front', size: 'lg', h: 0.8 },
          { id: 'n-result', type: 'tag', at: [-1.6, 3.2], name: 'result', to: 'expr', color: 'sky' },
        ],
        focus: ['expr'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'text', values: ['difference(my_sum(5, 2), my_sum(2, 3))', 'difference(7, my_sum(2, 3))', 'difference(7, 5)', '2'], at: 300, dur: 5200 },
            { target: 'expr', do: 'tween', prop: 'color', from: 'sand', to: 'mint', at: 4200, dur: 500 },
            { target: 'expr', do: 'pulse', at: 1600 },
            { target: 'expr', do: 'pulse', at: 2900 },
            { target: 'expr', do: 'pulse', at: 4200 },
            { target: 'n-result', do: 'show', at: 4500 },
          ],
          duration: 6600,
        },
      },
    },

    /* 3 */
    {
      short: 'Call stack',
      kind: 'how',
      title: 'Frames push and pop on the call stack',
      learn: [2, 3],
      body: [
        'Each running call gets a **frame**: a workspace holding its parameters and local variables. Frames are kept on the **call stack** — a new call is pushed on top, and a frame is popped off when its function returns.',
        'Notice that `difference` is not on the stack while its arguments are computed. It is only called once both values are ready.',
      ],
      blocks: [
        { type: 'table', head: ['Moment', 'Stack (top last)'], rows: [['my_sum(5, 2) runs', '`<module>`, `my_sum`'], ['my_sum(2, 3) runs', '`<module>`, `my_sum`'], ['difference(7, 5) runs', '`<module>`, `difference`']] },
      ],
      scene: {
        items: [
          { id: 'tree', type: 'tree', at: [0, 0], root: EXPR_TREE(), gapX: 2.4, fontSize: 12 },
          { id: 'calls', type: 'stack', at: [6.4, 1.4], w: 3, d: 1.6, title: 'call stack', minLayers: 2, layers: [{ label: '<module>', color: 'peach' }] },
        ],
        focus: ['calls', 'tree'],
        timeline: {
          tracks: [
            {
              target: 'calls',
              do: 'steps',
              prop: 'layers',
              values: [
                [{ label: '<module>' }],
                [{ label: '<module>' }, F('my_sum', 'lilac', 'a=5 b=2')],
                [{ label: '<module>' }],
                [{ label: '<module>' }, F('my_sum', 'lilac', 'a=2 b=3')],
                [{ label: '<module>' }],
                [{ label: '<module>' }, F('difference', 'sky', 'a=7 b=5')],
                [{ label: '<module>' }],
              ],
              at: 300,
              dur: 7000,
            },
            { target: 'tree', do: 'steps', prop: 'highlight', values: [[], ['s1'], ['s1'], ['s2'], ['s2'], ['d'], []], at: 300, dur: 7000 },
            { target: 'tree', do: 'steps', prop: 'root', values: [EXPR_TREE(), EXPR_TREE(), EXPR_TREE({ s1: '7' }), EXPR_TREE({ s1: '7' }), EXPR_TREE({ s1: '7', s2: '5' }), EXPR_TREE({ s1: '7', s2: '5' }), EXPR_TREE({ s1: '7', s2: '5', d: '2' })], at: 300, dur: 7000 },
          ],
          duration: 8600,
        },
      },
    },

    /* 4 */
    {
      short: 'Deeper',
      kind: 'example',
      title: 'A function that calls a function',
      learn: 2,
      body: [
        'Functions you write can call each other. `quadruple` calls `double` twice — the inner `double(x)` first, then `double` again on its result.',
        'Watch the stack grow to three frames and shrink back. Each frame waits, paused mid-line, until the frame above it returns.',
      ],
      blocks: [{ type: 'output', text: '20' }],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.6, -2.4], title: 'quad.py', lines: QUAD, highlight: 7 },
          { id: 'calls', type: 'stack', at: [7.2, 2.4], w: 3, d: 1.6, title: 'call stack', minLayers: 3, layers: [MOD] },
          { id: 'term', type: 'screen', at: [10.8, -1.6], w: 2.6, rows: 2, title: 'Output', lines: [] },
        ],
        focus: ['code', 'calls'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: QUAD_RUN.map((r) => r.hl), at: 200, dur: QTICK * QUAD_RUN.length },
            { target: 'calls', do: 'steps', prop: 'layers', values: QUAD_RUN.map((r) => r.stack), at: 200, dur: QTICK * QUAD_RUN.length },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['20']], at: 200 + QTICK * 6, dur: 400 },
          ],
          duration: QTICK * QUAD_RUN.length + 1800,
        },
      },
    },

    /* 5 */
    {
      short: 'Own locals',
      kind: 'how',
      title: 'Every frame has its own variables',
      learn: 3,
      body: [
        'Both functions have a parameter called `x`, yet they never clash. Each **frame** has its own private set of local names.',
        'While `double` runs, its `x` is `5` (then `10`) — and `quadruple`’s `x` is still `5`, untouched in the frame below. When `double` returns, its frame and its `x` disappear.',
      ],
      blocks: [
        { type: 'callout', tone: 'info', text: 'A function can only see its own locals (and global names). It cannot reach into the caller’s frame.' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [-1.6, -2.4], title: 'quad.py', lines: QUAD, highlight: 7, fontSize: 11.5 },
          { id: 'q-loc', type: 'table', at: [4.6, -0.8], title: 'quadruple frame', color: 'lilac', rows: [], minRows: 1 },
          { id: 'd-loc', type: 'table', at: [9.6, -0.8], title: 'double frame', color: 'sky', rows: [], minRows: 1 },
        ],
        focus: ['q-loc', 'd-loc'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: QUAD_RUN.map((r) => r.hl), at: 200, dur: QTICK * QUAD_RUN.length },
            { target: 'q-loc', do: 'steps', prop: 'rows', values: QUAD_RUN.map((r) => r.q), at: 200, dur: QTICK * QUAD_RUN.length },
            { target: 'd-loc', do: 'steps', prop: 'rows', values: QUAD_RUN.map((r) => r.d), at: 200, dur: QTICK * QUAD_RUN.length },
            { target: 'd-loc', do: 'steps', prop: 'opacity', values: [0.35, 0.35, 1, 0.35, 1, 0.35, 0.35], at: 200, dur: QTICK * QUAD_RUN.length },
          ],
          duration: QTICK * QUAD_RUN.length + 1800,
        },
      },
    },

    /* 6 */
    {
      short: 'Pitfall',
      kind: 'problem',
      title: 'Print instead of return breaks the chain',
      body: [
        'Suppose `double` **prints** its answer instead of returning it. The inner call shows `10` on screen but returns `None`. The outer `double` then tries `2 * None`.',
        'A nested call only works if the inner function **returns** the value the outer one needs.',
      ],
      blocks: [
        { type: 'code', code: 'def double(x):\n    print(2 * x)       # oops: no return\n\nprint(double(double(5)))', highlight: 2 },
        { type: 'terminal', lines: ['10', 'Traceback (most recent call last):', '  ...', "TypeError: unsupported operand type(s) for *: 'int' and 'NoneType'"] },
      ],
      scene: {
        items: [
          fnBox('fn-in', 'double', [0, 0], { color: 'sky', title: 'double(5)' }),
          fnBox('fn-out', 'double', [4.4, 0], { color: 'sky', title: 'double(None)' }),
          { id: 'none', type: 'chip', at: [0, 0, 1.1], text: 'None', color: 'gray' },
          { id: 'err', type: 'box', at: [8.4, 0], w: 2, d: 1.4, h: 0.8, color: 'rose', label: 'TypeError', labelSize: 13 },
          { id: 'term', type: 'screen', at: [3, -3.2], w: 2.6, rows: 2, title: 'Screen', lines: [] },
        ],
        links: [
          { id: 'l-v', from: 'fn-in', to: 'fn-out', kind: 'flow', arrow: true, label: 'returns' },
          { id: 'l-e', from: 'fn-out', to: 'err', kind: 'line', arrow: true, label: '2 * None' },
        ],
        focus: ['none', 'err', 'term'],
        timeline: {
          tracks: [
            { target: 'fn-in', do: 'pulse', at: 300 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['10']], at: 500, dur: 400 },
            { target: 'none', do: 'show', at: 1300 },
            { target: 'none', do: 'move', path: [[0, 0, 1.1], [2.2, 0, 1.6], [4.4, 0, 1.1]], at: 1400, dur: 1200 },
            { target: 'fn-out', do: 'pulse', at: 2700 },
            { target: 'err', do: 'show', at: 3100 },
            { target: 'err', do: 'blink', at: 3500, times: 2 },
          ],
          duration: 5600,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Inside out, one frame at a time',
      body: [
        'Python always finishes the inner calls before the outer one, left to right. While a function runs, its **frame** sits on top of the **call stack**; when it returns, the frame is popped and its return value replaces the call.',
      ],
      blocks: [
        { type: 'checklist', items: ['Arguments are values — calls inside them run first', 'Each call pushes a frame with its own locals', '`return` pops the frame and hands back a value', 'Inner functions must **return**, not print'] },
      ],
      scene: {
        items: [
          { id: 'tree', type: 'tree', at: [0, 0], root: EXPR_TREE({ s1: '7', s2: '5' }), gapX: 2.4, fontSize: 12, highlight: ['d'] },
          { id: 'calls', type: 'stack', at: [6.4, 1.4], w: 3, d: 1.6, title: 'call stack', minLayers: 2, layers: [{ label: '<module>' }, F('difference', 'sky', 'a=7 b=5')] },
        ],
        timeline: {
          tracks: [
            { target: 'calls', do: 'pulse', at: 400 },
            { target: 'tree', do: 'pulse', at: 1200 },
          ],
          duration: 3600,
        },
      },
    },
  ],
};

/* ════════════════════════ 4. lists ════════════════════════ */

const LX = 0; // x of slot 0
const LY = 2; // y of the list row
const sx = (i) => LX + i;
// chips for the list world: ids are stable per *object*, so they glide when indices change
const lchip = (id, text, i, extra = {}) => valChip(id, text, sx(i), LY, extra);
const listTag = (extra = {}) => ({ id: 'n-numbers', type: 'tag', at: [-2.2, 4.6], name: 'numbers', to: 'slots', color: 'sky', ...extra });

const lists = {
  id: 'lists',
  title: 'Lists',
  summary:
    'A list keeps many values in one ordered row. You can read and replace items by index, add new ones at the end or in the middle, and take them out again.',
  minutes: 9,
  learn: [
    'Make a list and read items by index',
    'Replace an item by assigning to an index',
    'Add items with `append` and `insert`',
    'Remove items with `pop` and `remove`',
  ],
  steps: [
    /* 1 */
    {
      short: 'A list',
      kind: 'concept',
      title: 'A list is an ordered row of values',
      learn: 0,
      body: [
        'A **list** stores many values under one name. Write it with square brackets: `numbers = [7, 2, 9]`.',
        'The items keep their order. Each one sits in a numbered position called its **index**, and `len(numbers)` tells you how many there are.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> numbers = [7, 2, 9]', '>>> numbers', '[7, 2, 9]', '>>> len(numbers)', '3'] },
      ],
      scene: {
        items: [
          slots('slots', LX, LY, 3, 3, { label: 'list' }),
          lchip('c7', '7', 0),
          lchip('c2', '2', 1),
          lchip('c9', '9', 2),
          listTag(),
          { id: 'len', type: 'chip', at: [4.6, LY, 0], text: 'len = 3', color: 'paper', size: 'sm' },
        ],
        focus: ['slots', 'c7', 'c2', 'c9', 'n-numbers'],
        timeline: {
          tracks: [
            { target: 'slots', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 200, dur: 700, ease: 'linear' },
            { target: 'c7', do: 'move', path: [[sx(0), LY, 2.4], [sx(0), LY, ON]], at: 900, dur: 500, ease: 'out' },
            { target: 'c2', do: 'move', path: [[sx(1), LY, 2.4], [sx(1), LY, ON]], at: 1200, dur: 500, ease: 'out' },
            { target: 'c9', do: 'move', path: [[sx(2), LY, 2.4], [sx(2), LY, ON]], at: 1500, dur: 500, ease: 'out' },
            { target: 'n-numbers', do: 'show', at: 2200 },
            { target: 'len', do: 'show', at: 3000 },
          ],
          duration: 5000,
        },
      },
    },

    /* 2 */
    {
      short: 'Index',
      kind: 'how',
      title: 'Indices start at 0',
      learn: 0,
      body: [
        'Read an item with **square brackets and an index**: `numbers[0]` is the first item. The last index is always `len - 1`.',
        'Negative indices count from the end: `numbers[-1]` is the last item. An index outside the list raises an **`IndexError`**.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> numbers[0]', '7', '>>> numbers[2]', '9', '>>> numbers[-1]', '9', '>>> numbers[3]', 'IndexError: list index out of range'] },
      ],
      scene: {
        items: [
          slots('slots', LX, LY, 3, 3),
          ...[-3, -2, -1].map((n, i) => ({ id: `neg${i}`, type: 'label', at: [sx(i) + 0.45, LY + 1.8], text: String(n), size: 12, anchor: 'middle', mono: true, color: 'rose' })),
          lchip('c7', '7', 0),
          lchip('c2', '2', 1),
          lchip('c9', '9', 2),
          listTag(),
          { id: 'cursor', type: 'tag', at: [sx(0) + 1.2, LY - 1.6], name: 'numbers[0]', toPoint: [sx(0), LY, 0.6], color: 'accent' },
          { id: 'oops', type: 'box', at: [sx(3), LY], w: 0.9, d: 0.9, h: 0.32, color: 'rose', label: '?', labelSize: 12 },
        ],
        focus: ['slots', 'cursor', 'oops'],
        timeline: {
          tracks: [
            { target: 'slots', do: 'steps', prop: 'highlight', values: [0, 2, 2, -1], at: 300, dur: 6000 },
            { target: 'cursor', do: 'steps', prop: 'name', values: ['numbers[0]', 'numbers[2]', 'numbers[-1]', 'numbers[3]'], at: 300, dur: 6000 },
            { target: 'cursor', do: 'steps', prop: 'toPoint', values: [[sx(0), LY, 0.6], [sx(2), LY, 0.6], [sx(2), LY, 0.6], [sx(3), LY, 0.4]], at: 300, dur: 6000 },
            { target: 'cursor', do: 'tween', prop: 'color', from: 'accent', to: 'rose', at: 4800, dur: 200 },
            { target: 'oops', do: 'tween', prop: 'opacity', from: 0, to: 0.7, at: 4800, dur: 300 },
            { target: 'oops', do: 'blink', at: 5100, times: 2 },
          ],
          duration: 7400,
        },
      },
    },

    /* 3 */
    {
      short: 'Replace',
      kind: 'how',
      title: 'Assigning to an index replaces an item',
      learn: 1,
      body: [
        'An indexed position can appear on the left of `=`. `numbers[1] = 5` puts `5` in slot 1; the old value `2` is simply no longer in the list.',
        'The list is the **same list** — still the same object, still under the name `numbers`. Only one slot changed. Lists are **mutable**.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> numbers[1] = 5', '>>> numbers', '[7, 5, 9]'] },
      ],
      scene: {
        items: [
          slots('slots', LX, LY, 3, 3, { highlight: 1 }),
          lchip('c7', '7', 0),
          lchip('c2', '2', 1),
          lchip('c5', '5', 1, { color: 'accent' }),
          lchip('c9', '9', 2),
          listTag(),
        ],
        focus: ['slots', 'c2', 'c5'],
        timeline: {
          tracks: [
            { target: 'c2', do: 'move', path: [[sx(1), LY, ON], [sx(1), LY, 1.6], [sx(1) + 1.5, LY + 2.5, 1.2]], at: 400, dur: 1100 },
            { target: 'c2', do: 'hide', at: 1500, dur: 300 },
            { target: 'c5', do: 'show', at: 1600 },
            { target: 'c5', do: 'move', path: [[sx(1), LY, 2.4], [sx(1), LY, ON]], at: 1600, dur: 600, ease: 'out' },
            { target: 'c5', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 2600, dur: 600 },
          ],
          duration: 4600,
        },
      },
    },

    /* 4 */
    {
      short: 'append',
      kind: 'how',
      title: '`append` adds to the end',
      learn: 2,
      body: [
        '`numbers.append(4)` adds `4` after the last item. The list **grows**: its length goes from 3 to 4.',
        'Python keeps a few **spare slots** at the end of every list (grey). Appending usually just fills the next spare slot — nothing else moves, so it is fast.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> numbers.append(4)', '>>> numbers', '[7, 5, 9, 4]', '>>> len(numbers)', '4'] },
        { type: 'callout', tone: 'tip', text: 'A common pattern: start with an empty list `[]` and `append` items one by one.' },
      ],
      scene: {
        items: [
          slots('slots', LX, LY, 6, 3),
          lchip('c7', '7', 0),
          lchip('c5', '5', 1),
          lchip('c9', '9', 2),
          lchip('c4', '4', 3, { color: 'accent' }),
          listTag(),
          { id: 'cap', type: 'label', at: [sx(3) - 0.4, LY + 1.7], text: 'spare capacity', size: 12, color: 'gray' },
        ],
        focus: ['slots', 'c4'],
        timeline: {
          tracks: [
            { target: 'c4', do: 'show', at: 600 },
            { target: 'c4', do: 'move', path: [[sx(3), LY, 2.4], [sx(3), LY, ON]], at: 600, dur: 700, ease: 'out' },
            { target: 'slots', do: 'steps', prop: 'values', values: [slots('', 0, 0, 6, 3).values, slots('', 0, 0, 6, 4).values], at: 0, dur: 2600 },
            { target: 'c4', do: 'tween', prop: 'color', from: 'accent', to: 'mint', at: 2400, dur: 600 },
          ],
          duration: 4400,
        },
      },
    },

    /* 5 */
    {
      short: 'insert',
      kind: 'how',
      title: '`insert` shifts items to the right',
      learn: 2,
      body: [
        '`numbers.insert(1, 8)` puts `8` at index 1. To make room, every item from index 1 onwards **moves one slot right**, and each gets a new index.',
        'Inserting near the front of a long list means moving many items, so it costs more than `append`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> numbers.insert(1, 8)', '>>> numbers', '[7, 8, 5, 9, 4]'] },
      ],
      scene: {
        items: [
          slots('slots', LX, LY, 6, 4),
          lchip('c7', '7', 0),
          lchip('c8', '8', 1, { color: 'accent' }),
          lchip('c5', '5', 1),
          lchip('c9', '9', 2),
          lchip('c4', '4', 3),
          listTag(),
        ],
        focus: ['c8', 'c5', 'c9', 'c4'],
        timeline: {
          tracks: [
            { target: 'c4', do: 'move', path: [[sx(3), LY, ON], [sx(4), LY, ON]], at: 500, dur: 500 },
            { target: 'c9', do: 'move', path: [[sx(2), LY, ON], [sx(3), LY, ON]], at: 800, dur: 500 },
            { target: 'c5', do: 'move', path: [[sx(1), LY, ON], [sx(2), LY, ON]], at: 1100, dur: 500 },
            { target: 'slots', do: 'steps', prop: 'values', values: [slots('', 0, 0, 6, 4).values, slots('', 0, 0, 6, 5).values], at: 0, dur: 1000 },
            { target: 'c8', do: 'show', at: 1800 },
            { target: 'c8', do: 'move', path: [[sx(1), LY, 2.4], [sx(1), LY, ON]], at: 1800, dur: 600, ease: 'out' },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [-1, 1], at: 1800, dur: 1200 },
          ],
          duration: 4600,
        },
      },
    },

    /* 6 */
    {
      short: 'Remove',
      kind: 'how',
      title: '`pop` and `remove` shift items left',
      learn: 3,
      body: [
        '**`pop(i)`** removes the item at index `i` and **returns it**, so you can keep it. With no argument it takes the last item. **`remove(v)`** searches for the first item equal to `v` and deletes it.',
        'Either way, the items after the gap slide one slot **left** to close it up.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> taken = numbers.pop(1)', '>>> taken', '8', '>>> numbers.remove(9)', '>>> numbers', '[7, 5, 4]', '>>> numbers.remove(99)', 'ValueError: list.remove(x): x not in list'] },
      ],
      scene: {
        items: [
          slots('slots', LX, LY, 6, 5),
          lchip('c7', '7', 0),
          lchip('c8', '8', 1),
          lchip('c5', '5', 2),
          lchip('c9', '9', 3),
          lchip('c4', '4', 4),
          listTag(),
          { id: 'n-taken', type: 'tag', at: [sx(1) + 2, LY + 3.6], name: 'taken', to: 'c8', color: 'sky' },
        ],
        focus: ['c8', 'c9', 'n-taken'],
        timeline: {
          tracks: [
            { target: 'c8', do: 'move', path: [[sx(1), LY, ON], [sx(1), LY, 1.4], [sx(1), LY + 2.4, 0]], at: 400, dur: 1000 },
            { target: 'n-taken', do: 'show', at: 1400 },
            { target: 'c5', do: 'move', path: [[sx(2), LY, ON], [sx(1), LY, ON]], at: 1600, dur: 450 },
            { target: 'c9', do: 'move', path: [[sx(3), LY, ON], [sx(2), LY, ON]], at: 1800, dur: 450 },
            { target: 'c4', do: 'move', path: [[sx(4), LY, ON], [sx(3), LY, ON]], at: 2000, dur: 450 },
            { target: 'slots', do: 'steps', prop: 'values', values: [slots('', 0, 0, 6, 5).values, slots('', 0, 0, 6, 4).values, slots('', 0, 0, 6, 3).values], at: 0, dur: 6600 },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [-1, 0, 1, 2], at: 3000, dur: 1600 },
            { target: 'c9', do: 'pulse', at: 4400 },
            { target: 'c9', do: 'move', path: [[sx(2), LY, ON], [sx(2), LY, 1.6]], at: 4700, dur: 500 },
            { target: 'c9', do: 'hide', at: 5100, dur: 300 },
            { target: 'c4', do: 'move', path: [[sx(3), LY, ON], [sx(2), LY, ON]], at: 5400, dur: 450 },
          ],
          duration: 7400,
        },
      },
    },

    /* 7 */
    {
      short: 'References',
      kind: 'depth',
      title: 'Slots hold references, not values',
      body: [
        'Strictly speaking, a list does not contain its items. Each slot holds a **reference** — an arrow — to an object living elsewhere in memory. That is why one list can mix types: `[7, "hi", 2.5]`.',
        'CPython stores these references in a block with **spare capacity**, growing it by a bit extra each time it fills up. That keeps `append` cheap on average.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Cheap', items: ['`append(x)`', '`pop()` from the end', '`numbers[i]`'] }, right: { title: 'Moves many items', items: ['`insert(0, x)`', '`pop(0)`', '`remove(x)` near the front'] } },
      ],
      scene: {
        items: [
          slots('slots', LX, LY, 5, 3),
          { id: 'zone', type: 'zone', at: [1.4, -2.4], w: 6, d: 2.6, label: 'objects', color: 'gray' },
          { id: 'o1', type: 'box', at: [-0.4, -2.4], w: 0.9, d: 0.9, h: 0.7, color: 'mint', label: '7', sub: 'int', labelSize: 13 },
          { id: 'o2', type: 'box', at: [1.6, -2.8], w: 1.2, d: 0.9, h: 0.7, color: 'butter', label: '"hi"', sub: 'str', labelSize: 12 },
          { id: 'o3', type: 'box', at: [3.4, -2.2], w: 1.0, d: 0.9, h: 0.7, color: 'mint', label: '2.5', sub: 'float', labelSize: 12 },
          { id: 'r0', type: 'arrow', from: [sx(0), LY - 0.4, 0.33], to: [-0.4, -1.8, 0], color: 'sky', width: 0.12, head: 0.35 },
          { id: 'r1', type: 'arrow', from: [sx(1), LY - 0.4, 0.33], to: [1.6, -2.2, 0], color: 'sky', width: 0.12, head: 0.35 },
          { id: 'r2', type: 'arrow', from: [sx(2), LY - 0.4, 0.33], to: [3.4, -1.6, 0], color: 'sky', width: 0.12, head: 0.35 },
          { id: 'n-mix', type: 'tag', at: [-2.2, 4.6], name: 'mixed', to: 'slots', color: 'sky' },
        ],
        focus: ['slots', 'r0', 'r1', 'r2', 'o1', 'o2', 'o3'],
        timeline: {
          tracks: [
            { target: 'r0', do: 'show', at: 300 },
            { target: 'r1', do: 'show', at: 800 },
            { target: 'r2', do: 'show', at: 1300 },
            { target: 'slots', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: 2000 },
            { target: 'slots', do: 'pulse', at: 2800 },
          ],
          duration: 4800,
        },
      },
    },

    /* 8 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'A list in five operations',
      body: [
        'A list is an ordered, changeable row of slots. Indices start at 0; writing to an index replaces an item; `append` and `insert` add; `pop` and `remove` take away — and the items after the change shift to keep the row gap-free.',
      ],
      blocks: [
        { type: 'table', head: ['Operation', 'Effect'], rows: [['`xs[i]`', 'read item `i`'], ['`xs[i] = v`', 'replace item `i`'], ['`xs.append(v)`', 'add at the end'], ['`xs.insert(i, v)`', 'add at `i`, shift right'], ['`xs.pop(i)`', 'remove + return item `i`'], ['`xs.remove(v)`', 'remove first `v`, shift left']] },
      ],
      scene: {
        items: [
          slots('slots', LX, LY, 6, 3),
          lchip('c7', '7', 0),
          lchip('c5', '5', 1),
          lchip('c4', '4', 2),
          lchip('cX', '6', 3, { color: 'accent' }),
          listTag(),
        ],
        timeline: {
          tracks: [
            { target: 'cX', do: 'show', at: 400 },
            { target: 'cX', do: 'move', path: [[sx(3), LY, 2.4], [sx(3), LY, ON]], at: 400, dur: 600, ease: 'out' },
            { target: 'slots', do: 'steps', prop: 'values', values: [slots('', 0, 0, 6, 3).values, slots('', 0, 0, 6, 4).values], at: 0, dur: 1600 },
            { target: 'cX', do: 'move', path: [[sx(3), LY, ON], [sx(3), LY, 2.4]], at: 2800, dur: 600, ease: 'in' },
            { target: 'cX', do: 'hide', at: 3300, dur: 200 },
          ],
          duration: 4600,
        },
      },
    },
  ],
};

/* ════════════════════════ 5. list-tools ════════════════════════ */

const TY = 0; // original list row
const NY = 3.4; // new list row
const tchip = (id, text, i, y = TY, extra = {}) => valChip(id, text, i, y, extra);

const listTools = {
  id: 'list-tools',
  title: 'Sorting, min, max and sum',
  summary:
    'Python ships with tools that summarise and reorder lists. The key distinction: some change the list you have, others build you a new one.',
  minutes: 7,
  learn: [
    '`len`, `min`, `max` and `sum` summarise a list',
    '`sort()` reorders the list in place',
    '`sorted()` returns a new, sorted list',
    'Methods vs functions',
  ],
  steps: [
    /* 1 */
    {
      short: 'Summaries',
      kind: 'concept',
      title: 'Functions that summarise a list',
      learn: 0,
      body: [
        'Four built-in functions read a list and return one value: **`len`** (how many items), **`min`** and **`max`** (smallest and largest) and **`sum`** (the total).',
        'They only *look* at the list — it is unchanged afterwards.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> nums = [3, 8, 1, 6]', '>>> len(nums), min(nums), max(nums), sum(nums)', '(4, 1, 8, 18)'] },
        { type: 'callout', tone: 'warn', text: '`min([])` and `max([])` raise a `ValueError`: an empty list has no smallest item. `sum([])` is `0`.' },
      ],
      scene: {
        items: [
          slots('nums', 0, TY, 4, 4),
          tchip('a3', '3', 0), tchip('a8', '8', 1), tchip('a1', '1', 2), tchip('a6', '6', 3),
          { id: 'n-nums', type: 'tag', at: [-2, 1.8], name: 'nums', to: 'nums', color: 'sky' },
          { id: 'r-len', type: 'chip', at: [-0.4, 3.6], text: 'len → 4', color: 'paper', size: 'sm' },
          { id: 'r-min', type: 'chip', at: [1.4, 3.6], text: 'min → 1', color: 'paper', size: 'sm' },
          { id: 'r-max', type: 'chip', at: [3.2, 3.6], text: 'max → 8', color: 'paper', size: 'sm' },
          { id: 'r-sum', type: 'chip', at: [5, 3.6], text: 'sum → 18', color: 'paper', size: 'sm' },
        ],
        focus: ['nums', 'r-len', 'r-min', 'r-max', 'r-sum'],
        timeline: {
          tracks: [
            { target: 'nums', do: 'steps', prop: 'highlight', values: [[0, 1, 2, 3], 2, 1, [0, 1, 2, 3], -1], at: 300, dur: 5000 },
            { target: 'r-len', do: 'show', at: 600 },
            { target: 'r-min', do: 'show', at: 1600 },
            { target: 'r-max', do: 'show', at: 2600 },
            { target: 'r-sum', do: 'count', from: 0, to: 18, format: 'sum → {n}', at: 3300, dur: 900 },
            { target: 'r-sum', do: 'show', at: 3300 },
          ],
          duration: 6400,
        },
      },
    },

    /* 2 */
    {
      short: 'sort()',
      kind: 'how',
      title: '`sort()` reorders the list in place',
      learn: 1,
      body: [
        '`nums.sort()` rearranges the items of **this very list** into ascending order. No copy is made — the name `nums` still refers to the same list object, now sorted.',
        'The original order is gone. And `sort()` itself returns **`None`**: its effect is the change, not a value.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> nums.sort()', '>>> nums', '[1, 3, 6, 8]'] },
        { type: 'callout', tone: 'tip', text: '`nums.sort(reverse=True)` sorts from largest to smallest.' },
      ],
      scene: {
        items: [
          slots('nums', 0, TY, 4, 4, { label: 'same list object' }),
          tchip('a3', '3', 0), tchip('a8', '8', 1), tchip('a1', '1', 2), tchip('a6', '6', 3),
          { id: 'n-nums', type: 'tag', at: [-2, 1.8], name: 'nums', to: 'nums', color: 'sky' },
        ],
        focus: ['nums', 'a3', 'a8', 'a1', 'a6'],
        timeline: {
          tracks: [
            { target: 'a1', do: 'move', path: [[2, TY, ON], [2, TY, 1.2], [0, TY, 1.2], [0, TY, ON]], at: 600, dur: 1400 },
            { target: 'a3', do: 'move', path: [[0, TY, ON], [0, TY - 1, ON], [1, TY - 1, ON], [1, TY, ON]], at: 700, dur: 1300 },
            { target: 'a8', do: 'move', path: [[1, TY, ON], [1, TY + 1, ON], [3, TY + 1, ON], [3, TY, ON]], at: 800, dur: 1600 },
            { target: 'a6', do: 'move', path: [[3, TY, ON], [3, TY - 1, ON], [2, TY - 1, ON], [2, TY, ON]], at: 900, dur: 1300 },
            { target: 'nums', do: 'pulse', at: 2700 },
            { target: 'n-nums', do: 'pulse', at: 2900 },
          ],
          duration: 4800,
        },
      },
    },

    /* 3 */
    {
      short: 'sorted()',
      kind: 'how',
      title: '`sorted()` builds a new list',
      learn: 2,
      body: [
        '`sorted(nums)` leaves `nums` alone. It makes a **brand-new list** holding the same items in order, and returns it.',
        'Now you have two lists and two names. Use `sorted` when you still need the original order.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> nums = [3, 8, 1, 6]', '>>> ordered = sorted(nums)', '>>> ordered', '[1, 3, 6, 8]', '>>> nums', '[3, 8, 1, 6]'] },
      ],
      scene: {
        items: [
          slots('nums', 0, TY, 4, 4),
          tchip('a3', '3', 0), tchip('a8', '8', 1), tchip('a1', '1', 2), tchip('a6', '6', 3),
          { id: 'n-nums', type: 'tag', at: [-2, 1.8], name: 'nums', to: 'nums', color: 'sky' },
          slots('new', 0, NY, 4, 4, { label: 'new list' }),
          tchip('b1', '1', 2, TY), tchip('b3', '3', 0, TY), tchip('b6', '6', 3, TY), tchip('b8', '8', 1, TY),
          { id: 'n-ord', type: 'tag', at: [-2, NY + 1.8], name: 'ordered', to: 'new', color: 'sky' },
        ],
        focus: ['new', 'n-ord', 'b1', 'b3', 'b6', 'b8'],
        timeline: {
          tracks: [
            { target: 'new', do: 'show', at: 300 },
            { target: 'b1', do: 'show', at: 800 },
            { target: 'b1', do: 'move', path: [[2, TY, 1.2], [0, NY, ON]], at: 800, dur: 900 },
            { target: 'b3', do: 'show', at: 1200 },
            { target: 'b3', do: 'move', path: [[0, TY, 1.2], [1, NY, ON]], at: 1200, dur: 900 },
            { target: 'b6', do: 'show', at: 1600 },
            { target: 'b6', do: 'move', path: [[3, TY, 1.2], [2, NY, ON]], at: 1600, dur: 900 },
            { target: 'b8', do: 'show', at: 2000 },
            { target: 'b8', do: 'move', path: [[1, TY, 1.2], [3, NY, ON]], at: 2000, dur: 900 },
            { target: 'n-ord', do: 'show', at: 3100 },
          ],
          duration: 5200,
        },
      },
    },

    /* 4 */
    {
      short: 'Pitfall',
      kind: 'problem',
      title: '`x = x.sort()` throws your list away',
      body: [
        'Because `sort()` returns `None`, writing `nums = nums.sort()` sorts the list and then **rebinds `nums` to `None`**. The sorted list is lost.',
        'Pick one style: `nums.sort()` on its own line, or `nums = sorted(nums)`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> nums = [3, 8, 1, 6]', '>>> nums = nums.sort()', '>>> print(nums)', 'None'] },
      ],
      scene: {
        items: [
          slots('nums', 0, TY, 4, 4),
          tchip('a1', '1', 0), tchip('a3', '3', 1), tchip('a6', '6', 2), tchip('a8', '8', 3),
          { id: 'none', type: 'chip', at: [-1.4, 4.2], text: 'None', color: 'gray', size: 'lg' },
          { id: 'n-nums', type: 'tag', at: [-2, 1.8], name: 'nums', to: 'nums', color: 'sky' },
        ],
        focus: ['n-nums', 'none'],
        timeline: {
          tracks: [
            { target: 'nums', do: 'pulse', at: 400 },
            { target: 'none', do: 'show', at: 1200 },
            { target: 'n-nums', do: 'steps', prop: 'to', values: ['nums', 'none'], at: 1200, dur: 1200 },
            { target: 'nums', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 2600, dur: 800 },
            { target: 'a1', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 2600, dur: 800 },
            { target: 'a3', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 2600, dur: 800 },
            { target: 'a6', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 2600, dur: 800 },
            { target: 'a8', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 2600, dur: 800 },
          ],
          duration: 5000,
        },
      },
    },

    /* 5 */
    {
      short: 'Methods',
      kind: 'concept',
      title: 'Methods belong to the object',
      learn: 3,
      body: [
        'A **method** is a function attached to an object. You call it with a dot: `nums.sort()`, `nums.append(4)`. It works on *that* object, and list methods usually change it.',
        'A plain **function** stands on its own and takes the list as an argument: `len(nums)`, `sorted(nums)`. These usually leave the list unchanged.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Methods: `obj.name()`', items: ['`append`, `insert`', '`pop`, `remove`', '`sort`'] }, right: { title: 'Functions: `name(obj)`', items: ['`len`, `sum`', '`min`, `max`', '`sorted`'] } },
      ],
      scene: {
        items: [
          slots('nums', 0, TY, 4, 4),
          tchip('a1', '1', 0), tchip('a3', '3', 1), tchip('a6', '6', 2), tchip('a8', '8', 3),
          { id: 'n-nums', type: 'tag', at: [-2, 1.8], name: 'nums', to: 'nums', color: 'sky' },
          { id: 'methods', type: 'table', at: [1.6, -2.6], title: 'list methods', color: 'peach', rows: [['.append', 'add'], ['.insert', 'add at'], ['.pop', 'take'], ['.remove', 'delete'], ['.sort', 'reorder']] },
          fnBox('f-len', 'len', [7, -1], { w: 1.3, d: 1.3, h: 0.7 }),
          fnBox('f-sorted', 'sorted', [7, 1.4], { w: 1.3, d: 1.3, h: 0.7, labelSize: 12 }),
          fnBox('f-sum', 'sum', [7, 3.8], { w: 1.3, d: 1.3, h: 0.7 }),
        ],
        links: [
          { id: 'l-m', from: 'methods', to: 'nums', kind: 'line', label: 'attached' },
          { id: 'l-f1', from: 'nums', to: 'f-len', kind: 'dashed', arrow: true },
          { id: 'l-f2', from: 'nums', to: 'f-sorted', kind: 'dashed', arrow: true },
          { id: 'l-f3', from: 'nums', to: 'f-sum', kind: 'dashed', arrow: true },
        ],
        focus: ['methods', 'f-len', 'f-sorted', 'f-sum', 'nums'],
        timeline: {
          tracks: [
            { target: 'methods', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, -1], at: 300, dur: 3000 },
            { target: 'f-len', do: 'pulse', at: 3600 },
            { target: 'f-sorted', do: 'pulse', at: 4000 },
            { target: 'f-sum', do: 'pulse', at: 4400 },
          ],
          duration: 6000,
        },
      },
    },

    /* 6 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Change it, or copy it?',
      body: [
        'Before you call a list tool, ask: does it **change** my list or **give me a new value**? `sort()` changes the list and returns `None`. `sorted()`, `len`, `min`, `max` and `sum` leave it alone and return something new.',
      ],
      blocks: [
        { type: 'table', head: ['Call', 'Changes the list?', 'Returns'], rows: [['`nums.sort()`', 'yes', '`None`'], ['`sorted(nums)`', 'no', 'new list'], ['`len(nums)`', 'no', 'int'], ['`min` / `max`', 'no', 'an item'], ['`sum(nums)`', 'no', 'number']] },
      ],
      scene: {
        items: [
          slots('nums', 0, TY, 4, 4),
          tchip('a3', '3', 0), tchip('a8', '8', 1), tchip('a1', '1', 2), tchip('a6', '6', 3),
          { id: 'n-nums', type: 'tag', at: [-2, 1.8], name: 'nums', to: 'nums', color: 'sky' },
          slots('new', 0, NY, 4, 4, { label: 'sorted copy' }),
          tchip('b1', '1', 0, NY), tchip('b3', '3', 1, NY), tchip('b6', '6', 2, NY), tchip('b8', '8', 3, NY),
          { id: 'n-ord', type: 'tag', at: [-2, NY + 1.8], name: 'ordered', to: 'new', color: 'sky' },
        ],
        timeline: {
          tracks: [
            { target: 'nums', do: 'pulse', at: 400 },
            { target: 'new', do: 'pulse', at: 1400 },
          ],
          duration: 3600,
        },
      },
    },
  ],
};

/* ════════════════════════ 6. for-loops ════════════════════════ */

const FY = 1; // list row
const FL = ['3', '8', '5'];
const fchips = (y = FY) => FL.map((v, i) => valChip(`f${i}`, v, i, y));
const FTICK = 1400;

const forLoops = {
  id: 'for-loops',
  title: 'The for loop',
  summary:
    'A for loop visits every item of a list (or string) in order, binding a name to each one in turn — no index bookkeeping required.',
  minutes: 8,
  learn: [
    'A for loop runs its body once per item',
    'The loop variable is rebound on each round',
    'Accumulating a result inside a loop',
    'Strings and other iterables work too',
  ],
  steps: [
    /* 1 */
    {
      short: 'Each item',
      kind: 'concept',
      title: 'Do something with each item',
      learn: 0,
      body: [
        'A **`for` loop** runs its indented body **once for every item** in a list, in order. You do not count, and you cannot run past the end.',
        'Read `for n in numbers:` as *"for each item in `numbers`, call it `n`, and run the body."*',
      ],
      blocks: [
        { type: 'code', title: 'loop.py', code: 'numbers = [3, 8, 5]\nfor n in numbers:\n    print(n)\nprint("done")' },
        { type: 'terminal', title: 'Output', lines: ['3', '8', '5', 'done'] },
      ],
      scene: {
        items: [
          slots('xs', 0, FY, 3, 3),
          ...fchips(),
          { id: 'n-numbers', type: 'tag', at: [-1.8, 3.2], name: 'numbers', to: 'xs', color: 'sky' },
          { id: 'n-n', type: 'tag', at: [0, FY - 1.6], name: 'n', to: 'f0', color: 'accent' },
          { id: 'term', type: 'screen', at: [6, -1.6], w: 2.8, rows: 5, title: 'Output', lines: [] },
        ],
        focus: ['xs', 'n-n', 'term'],
        timeline: {
          tracks: [
            { target: 'xs', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: FTICK * 4 },
            { target: 'n-n', do: 'steps', prop: 'to', values: ['f0', 'f1', 'f2'], at: 300, dur: FTICK * 3 },
            { target: 'n-n', do: 'move', path: [[0, FY - 1.6], [1, FY - 1.6]], at: 300 + FTICK - 300, dur: 300 },
            { target: 'n-n', do: 'move', path: [[1, FY - 1.6], [2, FY - 1.6]], at: 300 + FTICK * 2 - 300, dur: 300 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['3'], ['3', '8'], ['3', '8', '5'], ['3', '8', '5', 'done']], at: 600, dur: FTICK * 4 },
          ],
          duration: FTICK * 4 + 1600,
        },
      },
    },

    /* 2 */
    {
      short: 'Rebinding',
      kind: 'how',
      title: 'The loop variable is re-pinned each round',
      learn: 1,
      body: [
        'Each round, Python takes the next item and **binds the loop variable** to it — exactly like an assignment `n = numbers[i]`, done for you.',
        'Inside the code panel you can follow the rhythm: line 2 picks the next item, line 3 uses it, back to line 2. When no items are left, the loop ends and execution continues after it.',
      ],
      blocks: [
        { type: 'table', head: ['Round', '`n` is bound to', 'Output'], rows: [['1', '`3`', '`3`'], ['2', '`8`', '`8`'], ['3', '`5`', '`5`'], ['—', 'no items left', '`done`']] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [0.6, -2.6], title: 'loop.py', lines: ['numbers = [3, 8, 5]', 'for n in numbers:', '    print(n)', 'print("done")'], highlight: 1 },
          slots('xs', 0, FY + 1, 3, 3),
          ...fchips(FY + 1),
          { id: 'n-n', type: 'tag', at: [-1.6, FY + 3.2], name: 'n', to: 'f0', color: 'accent' },
          { id: 'term', type: 'screen', at: [8.8, 2.6], w: 2.8, rows: 5, title: 'Output', lines: [] },
        ],
        focus: ['code', 'n-n', 'xs'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 2, 3, 2, 3, 2, 4], at: 200, dur: 9 * 700 },
            { target: 'n-n', do: 'steps', prop: 'to', values: ['f0', 'f0', 'f0', 'f1', 'f1', 'f2', 'f2', 'f2', 'f2'], at: 200, dur: 9 * 700 },
            { target: 'n-n', do: 'steps', prop: 'opacity', values: [0, 1, 1, 1, 1, 1, 1, 1, 1], at: 200, dur: 9 * 700 },
            { target: 'xs', do: 'steps', prop: 'highlight', values: [-1, 0, 0, 1, 1, 2, 2, -1, -1], at: 200, dur: 9 * 700 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], [], [], ['3'], ['3'], ['3', '8'], ['3', '8'], ['3', '8', '5'], ['3', '8', '5'], ['3', '8', '5', 'done']], at: 200 + 700 * 2 - 700, dur: 10 * 700 },
          ],
          duration: 9 * 700 + 2200,
        },
      },
    },

    /* 3 */
    {
      short: 'Accumulate',
      kind: 'example',
      title: 'Build up a result as you go',
      learn: 2,
      body: [
        'A loop often updates a variable that lives **outside** it. Start with `total = 0`; each round adds the current item. After the loop, `total` holds the sum.',
        'This **accumulator** pattern — start value, update per item, use after the loop — appears in countless programs.',
      ],
      blocks: [
        { type: 'code', title: 'total.py', code: 'numbers = [3, 8, 5]\ntotal = 0\nfor n in numbers:\n    total += n\nprint(total)   # 16' },
      ],
      scene: {
        items: [
          slots('xs', 0, FY, 3, 3),
          ...fchips(),
          { id: 'n-n', type: 'tag', at: [0, FY - 1.6], name: 'n', to: 'f0', color: 'accent' },
          { id: 'total', type: 'chip', at: [5.2, FY, 0], text: '0', color: 'mint', size: 'lg' },
          { id: 'n-total', type: 'tag', at: [3.4, FY + 3.4], name: 'total', to: 'total', color: 'sky' },
          { id: 'add', type: 'chip', at: [0, FY, 1.2], text: '+3', color: 'accent', size: 'sm' },
        ],
        focus: ['total', 'n-n', 'add'],
        timeline: {
          tracks: [
            { target: 'n-n', do: 'steps', prop: 'to', values: ['f0', 'f1', 'f2'], at: 300, dur: FTICK * 3 },
            { target: 'n-n', do: 'move', path: [[0, FY - 1.6], [1, FY - 1.6]], at: 300 + FTICK - 300, dur: 300 },
            { target: 'n-n', do: 'move', path: [[1, FY - 1.6], [2, FY - 1.6]], at: 300 + FTICK * 2 - 300, dur: 300 },
            { target: 'xs', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: FTICK * 4 },
            { target: 'add', do: 'steps', prop: 'text', values: ['+3', '+8', '+5'], at: 300, dur: FTICK * 3 },
            { target: 'add', do: 'steps', prop: 'opacity', values: [1, 1, 1, 0], at: 300, dur: FTICK * 4 },
            { target: 'add', do: 'move', path: [[0, FY, 1.2], [5.2, FY, 1.2]], at: 400, dur: 800 },
            { target: 'add', do: 'move', path: [[1, FY, 1.2], [5.2, FY, 1.2]], at: 400 + FTICK, dur: 800 },
            { target: 'add', do: 'move', path: [[2, FY, 1.2], [5.2, FY, 1.2]], at: 400 + FTICK * 2, dur: 800 },
            { target: 'total', do: 'steps', prop: 'text', values: ['0'], at: 0, dur: 1 },
            { target: 'total', do: 'steps', prop: 'text', values: ['3', '11', '16'], at: 1200, dur: FTICK * 3 },
            { target: 'total', do: 'pulse', at: 1200 + FTICK * 2 },
          ],
          duration: FTICK * 4 + 1400,
        },
      },
    },

    /* 4 */
    {
      short: 'Pitfall',
      kind: 'problem',
      title: 'Changing `n` does not change the list',
      body: [
        'The loop variable is only a **name pinned to an item**. Writing `n = n * 2` re-pins `n` to a new object — the list still holds the old items.',
        'To change the list itself, assign through an index, for example `numbers[i] = numbers[i] * 2` inside a loop over the positions. You will meet `range` for that in a later lesson.',
      ],
      blocks: [
        { type: 'code', code: 'numbers = [3, 8, 5]\nfor n in numbers:\n    n = n * 2\nprint(numbers)   # [3, 8, 5]  — unchanged!' },
      ],
      scene: {
        items: [
          slots('xs', 0, FY, 3, 3),
          ...fchips(),
          { id: 'dbl', type: 'chip', at: [0, FY + 2.4, 0], text: '6', color: 'mint', size: 'sm' },
          { id: 'n-n', type: 'tag', at: [-1.6, FY + 3.6], name: 'n', to: 'f0', color: 'accent' },
        ],
        focus: ['n-n', 'dbl', 'xs'],
        timeline: {
          tracks: [
            { target: 'dbl', do: 'steps', prop: 'text', values: ['6', '16', '10'], at: 300, dur: FTICK * 3 },
            { target: 'dbl', do: 'move', path: [[0, FY + 2.4, 0], [1, FY + 2.4, 0], [2, FY + 2.4, 0]], at: 300, dur: FTICK * 2 + 200, ease: 'linear' },
            { target: 'dbl', do: 'steps', prop: 'opacity', values: [0, 1, 0, 1, 0, 1, 1], at: 300, dur: FTICK * 3.5 },
            { target: 'n-n', do: 'steps', prop: 'to', values: ['f0', 'dbl', 'f1', 'dbl', 'f2', 'dbl', 'dbl'], at: 300, dur: FTICK * 3.5 },
            { target: 'xs', do: 'steps', prop: 'highlight', values: [0, 0, 1, 1, 2, 2, -1], at: 300, dur: FTICK * 3.5 },
            { target: 'xs', do: 'pulse', at: FTICK * 3.5 + 500 },
          ],
          duration: FTICK * 3.5 + 1800,
        },
      },
    },

    /* 5 */
    {
      short: 'Strings',
      kind: 'how',
      title: 'Strings are iterable too',
      learn: 3,
      body: [
        'Anything you can loop over is called an **iterable**. Lists are iterables, and so are strings: a `for` loop over a string visits it **one character at a time**.',
      ],
      blocks: [
        { type: 'code', code: 'for ch in "hey":\n    print(ch.upper())' },
        { type: 'terminal', title: 'Output', lines: ['H', 'E', 'Y'] },
      ],
      scene: {
        items: [
          { id: 'xs', type: 'cells', at: [1, FY], cellW: 0.9, values: [{ v: 'h', color: 'butter' }, { v: 'e', color: 'butter' }, { v: 'y', color: 'butter' }] },
          { id: 'n-n', type: 'tag', at: [0, FY - 1.6], name: 'ch', toPoint: [0, FY, 0.4], color: 'accent' },
          { id: 'term', type: 'screen', at: [6, -1.6], w: 2.8, rows: 4, title: 'Output', lines: [] },
        ],
        focus: ['xs', 'n-n', 'term'],
        timeline: {
          tracks: [
            { target: 'xs', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: FTICK * 4 },
            { target: 'n-n', do: 'steps', prop: 'toPoint', values: [[0, FY, 0.4], [1, FY, 0.4], [2, FY, 0.4]], at: 300, dur: FTICK * 3 },
            { target: 'n-n', do: 'move', path: [[0, FY - 1.6], [1, FY - 1.6]], at: 300 + FTICK - 300, dur: 300 },
            { target: 'n-n', do: 'move', path: [[1, FY - 1.6], [2, FY - 1.6]], at: 300 + FTICK * 2 - 300, dur: 300 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['H'], ['H', 'E'], ['H', 'E', 'Y']], at: 600, dur: FTICK * 3 },
          ],
          duration: FTICK * 4 + 1200,
        },
      },
    },

    /* 6 */
    {
      short: 'Iterator',
      kind: 'depth',
      title: 'Under the hood: an iterator',
      body: [
        'A `for` loop first asks the list for an **iterator** with `iter(numbers)` — a small object that remembers a **position**. Each round, `next()` hands over the item at the cursor and moves the cursor on.',
        'When the cursor runs off the end, `next()` raises **`StopIteration`**, and the loop quietly stops.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> it = iter([3, 8, 5])', '>>> next(it)', '3', '>>> next(it)', '8', '>>> next(it)', '5', '>>> next(it)', 'StopIteration'] },
      ],
      scene: {
        items: [
          slots('xs', 0, FY, 3, 3),
          ...fchips(),
          { id: 'iter', type: 'box', at: [1, FY + 3.4], w: 2, d: 1.4, h: 0.6, color: 'peach', label: 'iterator', labelSize: 13, topText: 'pos 0' },
          { id: 'cur', type: 'arrow', from: [1, FY + 2.6, 0], to: [0, FY + 0.6, 0], color: 'accent', width: 0.16, head: 0.4 },
          { id: 'stop', type: 'box', at: [4.4, FY], w: 1.9, d: 1, h: 0.5, color: 'rose', label: 'StopIteration', labelSize: 11 },
        ],
        focus: ['iter', 'cur', 'xs', 'stop'],
        timeline: {
          tracks: [
            { target: 'cur', do: 'steps', prop: 'to', values: [[0, FY + 0.6, 0], [1, FY + 0.6, 0], [2, FY + 0.6, 0], [3.4, FY + 0.4, 0]], at: 300, dur: FTICK * 4 },
            { target: 'iter', do: 'steps', prop: 'topText', values: ['pos 0', 'pos 1', 'pos 2', 'pos 3'], at: 300, dur: FTICK * 4 },
            { target: 'xs', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 300, dur: FTICK * 4 },
            { target: 'f0', do: 'pulse', at: 400 },
            { target: 'f1', do: 'pulse', at: 400 + FTICK },
            { target: 'f2', do: 'pulse', at: 400 + FTICK * 2 },
            { target: 'stop', do: 'tween', prop: 'opacity', from: 0, to: 1, at: 300 + FTICK * 3, dur: 300 },
          ],
          duration: FTICK * 4 + 1400,
        },
      },
    },

    /* 7 */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'One item per round, in order',
      body: [
        'A `for` loop walks an iterable from start to end. Each round binds the loop variable to the next item and runs the body. Combine it with an accumulator to compute totals, counts and more.',
      ],
      blocks: [
        { type: 'checklist', items: ['`for x in items:` runs once per item', 'The loop variable is rebound each round', 'Rebinding it does not change the list', 'Lists, strings and other iterables all work'] },
        { type: 'compare', left: { title: '`while` loop', items: ['you manage an index', 'you write the stop condition'] }, right: { title: '`for` loop', items: ['Python moves the cursor', 'stops at the end by itself'] } },
      ],
      scene: {
        items: [
          slots('xs', 0, FY, 3, 3),
          ...fchips(),
          { id: 'n-numbers', type: 'tag', at: [-1.8, 3.2], name: 'numbers', to: 'xs', color: 'sky' },
          { id: 'n-n', type: 'tag', at: [0, FY - 1.6], name: 'n', to: 'f0', color: 'accent' },
        ],
        timeline: {
          tracks: [
            { target: 'n-n', do: 'steps', prop: 'to', values: ['f0', 'f1', 'f2'], at: 300, dur: 3000 },
            { target: 'n-n', do: 'move', path: [[0, FY - 1.6], [1, FY - 1.6], [2, FY - 1.6]], at: 300, dur: 2400, ease: 'linear' },
            { target: 'xs', do: 'steps', prop: 'highlight', values: [0, 1, 2], at: 300, dur: 3000 },
          ],
          duration: 4800,
        },
      },
    },
  ],
};

export default [runningDebugging, returnValues, nestedCalls, lists, listTools, forLoops];
