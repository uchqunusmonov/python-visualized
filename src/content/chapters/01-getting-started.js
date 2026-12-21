// Chapter 01 — Getting Started
// Adapted from MOOC.fi programming-26, part 1 (CC BY-NC-SA 4.0), rewritten for this course.
// Visual vocabulary (shared with chapter 00):
//   code panel at the back, screen on the right, objects as boxes/chips on the floor,
//   names as `tag`s pinned to objects. sky = names, butter = str, mint = numbers,
//   lilac = functions, gray = operators/None, rose = errors, accent = "look here".

/* ───────── shared helpers ───────── */

const code = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [1.2, -2.6], title: 'program.py', lines, ...extra });
const screen = (lines = [], extra = {}) => ({ id: 'screen', type: 'screen', at: [8.4, -2.2], w: 4.6, lines, title: 'Terminal', ...extra });
const RUN = '$ python3 program.py';
// A steps track shows its first value until it starts; `init` pins the value shown before a later change.
const floor = (id, at, text, extra = {}) => ({ id, type: 'label', at, text, size: 13, anchor: 'end', upper: true, color: 'gray', ...extra });
const init = (target, prop, v) => ({ target, do: 'steps', prop, values: [v], at: 0, dur: 1 });

/* ═════════════════════════════ 1. first-program ═════════════════════════════ */

const HELLO = ['print("Hello, world!")'];
const THREE = ['print("Good morning!")', 'print("Coffee is ready.")', 'print("Bye!")'];

const firstProgram = {
  id: 'first-program',
  title: 'Your First Program',
  summary: 'A program is a list of commands that Python carries out one after another. The first command you need is print, which shows text on the screen.',
  minutes: 7,
  learn: [
    'What a command (statement) is',
    'How print shows text on the screen',
    'Why programs run from top to bottom',
    'How comments are skipped',
  ],
  steps: [
    {
      short: 'One command',
      kind: 'concept',
      title: 'A program is a list of commands',
      learn: 0,
      body: [
        'A **program** is a text file of **commands**. Python reads the commands and carries them out, one at a time.',
        'This program has a single command. It tells Python to show the text `Hello, world!` on the screen.',
      ],
      blocks: [
        { type: 'code', title: 'program.py', code: HELLO.join('\n') },
        { type: 'output', text: 'Hello, world!' },
      ],
      scene: {
        items: [
          code(HELLO, { highlight: 0 }),
          screen([RUN]),
          { id: 'cpu', type: 'machine', at: [4.6, 2.4], w: 2.6, d: 2.6, label: 'Python', chipLabel: 'python3' },
        ],
        links: [
          { id: 'l-read', from: 'code', to: 'cpu', kind: 'flow', route: 'direct', label: 'reads' },
          { id: 'l-out', from: 'cpu', to: 'screen', kind: 'pipe', route: 'xy', arrow: true },
        ],
        focus: ['code', 'screen'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [0, 1], at: 200, dur: 800 },
            { target: 'cpu', do: 'pulse', at: 1000 },
            { target: 'cpu', do: 'steps', prop: 'busy', values: [false, true, true, false], at: 500, dur: 2400 },
            { target: 'screen', do: 'type', text: 'Hello, world!', at: 1700, dur: 1000 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, 'Hello, world!']], at: 2800, dur: 100 },
            { target: 'screen', do: 'steps', prop: 'typing', values: [''], at: 2800, dur: 100 },
          ],
          duration: 4600,
        },
      },
    },
    {
      short: 'print',
      kind: 'how',
      title: 'print sends text to the screen',
      learn: 1,
      body: [
        '`print` is a **function**: a ready-made piece of Python that does one job. You call it by writing its name followed by **parentheses**.',
        'Whatever you put inside the parentheses is handed to `print`, and `print` writes it to the screen, then moves to a new line.',
      ],
      blocks: [
        { type: 'callout', tone: 'info', text: 'The value inside the parentheses is called an **argument**. Here the argument is the text `"Hello, world!"`.' },
      ],
      scene: {
        items: [
          code(HELLO, { highlight: 1 }),
          screen([RUN]),
          { id: 'fn', type: 'box', at: [4.6, 2.4], w: 1.8, d: 1.8, h: 1, color: 'lilac', label: 'print', title: 'function' },
          { id: 'arg', type: 'chip', at: [-1.2, 3.2, 0], text: '"Hello, world!"', color: 'butter' },
        ],
        links: [{ id: 'l-out', from: 'fn', to: 'screen', kind: 'pipe', route: 'xy', arrow: true }],
        focus: ['fn', 'arg', 'screen'],
        timeline: {
          tracks: [
            { target: 'arg', do: 'move', path: [[-1.2, 3.2, 0], [4.6, 2.4, 1.1]], at: 400, dur: 1300 },
            { target: 'fn', do: 'pulse', at: 1700 },
            { target: 'arg', do: 'hide', at: 1700, dur: 300 },
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN], [RUN, 'Hello, world!']], at: 1000, dur: 2000 },
            { target: 'screen', do: 'pulse', at: 2100 },
          ],
          duration: 4400,
        },
      },
    },
    {
      short: 'Strings',
      kind: 'concept',
      title: 'Quotes mark where text begins and ends',
      learn: 1,
      body: [
        'A piece of text in a program is called a **string**. You write it between quotation marks: `"like this"` or `\'like this\'`.',
        'The quotes are not part of the text. They only tell Python where the string starts and stops, so `print` shows the characters **between** them.',
      ],
      blocks: [
        { type: 'code', code: 'print("Hi there")\nprint(\'Hi there\')' },
        { type: 'output', text: 'Hi there' },
      ],
      scene: {
        items: [
          code(['print("Hi there")'], { highlight: 1 }),
          screen([RUN]),
          {
            id: 'chars', type: 'cells', at: [3.6, 2.2], indices: false, highlight: [0, 9],
            values: [{ v: '"', color: 'accent' }, 'H', 'i', ' ', 't', 'h', 'e', 'r', 'e', { v: '"', color: 'accent' }].map((c) => (typeof c === 'string' ? { v: c, color: 'butter' } : c)),
          },
        ],
        focus: ['chars'],
        timeline: {
          tracks: [
            { target: 'chars', do: 'tween', prop: 'reveal', from: 0, to: 10, at: 200, dur: 1500, ease: 'linear' },
            {
              target: 'chars', do: 'steps', prop: 'values', at: 2000, dur: 800,
              values: [[{ v: '"', color: 'accent' }, ...['H', 'i', ' ', 't', 'h', 'e', 'r', 'e'].map((v) => ({ v, color: 'butter' })), { v: '"', color: 'accent' }], ['H', 'i', ' ', 't', 'h', 'e', 'r', 'e'].map((v) => ({ v, color: 'butter' }))],
            },
            { target: 'chars', do: 'steps', prop: 'highlight', values: [[0, 9], []], at: 2000, dur: 800 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, 'Hi there']], at: 3200, dur: 100 },
            { target: 'screen', do: 'pulse', at: 3200 },
          ],
          duration: 5000,
        },
      },
    },
    {
      short: 'Top to bottom',
      kind: 'example',
      title: 'Commands run from top to bottom',
      learn: 2,
      body: [
        'With several commands, Python starts at the **first line** and works its way down. Each line finishes before the next one begins.',
        'Each `print` starts a new line on the screen, so the output appears in the same order as the commands.',
      ],
      blocks: [
        { type: 'code', title: 'program.py', code: THREE.join('\n') },
        { type: 'terminal', lines: ['Good morning!', 'Coffee is ready.', 'Bye!'] },
      ],
      scene: {
        items: [
          code(THREE, { highlight: 0 }),
          screen([RUN], { rows: 5 }),
        ],
        links: [{ id: 'l-out', from: 'code', to: 'screen', kind: 'flow', route: 'xy', arrow: true }],
        focus: ['code', 'screen'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 0], at: 300, dur: 4400 },
            init('screen', 'lines', [RUN]),
            {
              target: 'screen', do: 'steps', prop: 'lines', at: 900, dur: 4400,
              values: [[RUN, 'Good morning!'], [RUN, 'Good morning!', 'Coffee is ready.'], [RUN, 'Good morning!', 'Coffee is ready.', 'Bye!'], [RUN, 'Good morning!', 'Coffee is ready.', 'Bye!']],
            },
          ],
          duration: 6400,
        },
      },
    },
    {
      short: 'Comments',
      kind: 'how',
      title: 'Comments are notes for people',
      learn: 3,
      body: [
        'A line that starts with `#` is a **comment**. Python ignores everything from the `#` to the end of the line.',
        'Comments explain *why* the code is there. They are written for the next person who reads the program — often you, a week later.',
      ],
      blocks: [
        { type: 'callout', tone: 'tip', text: 'A comment can also follow code on the same line: `print("Hi")  # greet the user`.' },
      ],
      scene: {
        items: [
          code(['# greet the user', 'print("Hi!")', '# then say goodbye', 'print("Bye!")'], { highlight: 0 }),
          screen([RUN]),
          { id: 'b-skip', type: 'bubble', at: [-0.1, -1.13, 2.4], text: '# lines are skipped', offset: [-80, -40], size: 13, tone: 'dark' },
        ],
        focus: ['code', 'screen'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 4, 0], at: 400, dur: 3600 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, 'Hi!'], [RUN, 'Hi!', 'Bye!'], [RUN, 'Hi!', 'Bye!']], at: 900, dur: 3600 },
            { target: 'b-skip', do: 'blink', at: 400, times: 2 },
          ],
          duration: 5600,
        },
      },
    },
    {
      short: 'Typo',
      kind: 'problem',
      title: 'A missing quote stops the program',
      body: [
        'Python is strict about **syntax**: the grammar of the language. Forget the closing quote and Python cannot tell where the string ends.',
        'It refuses to run anything and reports a **SyntaxError**, pointing at the line it could not understand. Read the last line of the message first.',
      ],
      blocks: [
        { type: 'code', code: 'print("Hello)' },
        { type: 'terminal', lines: ['  File "program.py", line 1', '    print("Hello)', '          ^', 'SyntaxError: unterminated string literal (detected at line 1)'] },
      ],
      scene: {
        items: [
          code(['print("Hello)'], { highlight: 1 }),
          screen([RUN], { w: 6.2, at: [9.4, -2.2], rows: 6 }),
          { id: 'b-err', type: 'bubble', at: [2.09, -3.32, 1.3], to: { id: 'code', line: 1 }, text: 'where does the text end?', offset: [40, -70], tone: 'accent', size: 13 },
        ],
        focus: ['code', 'screen'],
        timeline: {
          tracks: [
            { target: 'code', do: 'blink', at: 300, times: 2 },
            init('screen', 'lines', [RUN]),
            {
              target: 'screen', do: 'steps', prop: 'lines', at: 1300, dur: 200,
              values: [[RUN, 'File "program.py", line 1', '  print("Hello)', 'SyntaxError: unterminated', '  string literal']],
            },
            { target: 'screen', do: 'pulse', at: 1400 },
          ],
          duration: 4400,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Your first program, step by step',
      body: [
        'Python reads your file from the top, carries out each command in turn, and skips comments. `print` is how a program talks to you.',
      ],
      blocks: [
        { type: 'checklist', items: ['A program is a file of commands', '`print(...)` shows a value on the screen', 'Strings are written between quotes', 'Lines run from top to bottom', '`#` starts a comment that Python ignores'] },
      ],
      scene: {
        items: [
          code(['# a tiny program', 'print("Hello!")', 'print("Bye!")']),
          screen([RUN, 'Hello!', 'Bye!']),
          { id: 'fn', type: 'box', at: [4.6, 2.4], w: 1.8, d: 1.8, h: 1, color: 'lilac', label: 'print', title: 'function' },
        ],
        links: [
          { id: 'l-in', from: 'code', to: 'fn', kind: 'flow', route: 'direct' },
          { id: 'l-out', from: 'fn', to: 'screen', kind: 'pipe', route: 'direct', arrow: true },
        ],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 0], at: 200, dur: 3600 },
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN], [RUN], [RUN, 'Hello!'], [RUN, 'Hello!', 'Bye!']], at: 200, dur: 3600 },
            { target: 'fn', do: 'pulse', at: 1600 },
            { target: 'fn', do: 'pulse', at: 2500 },
          ],
          duration: 5200,
        },
      },
    },
  ],
};

/* ═════════════════════════════ 2. arithmetic ═════════════════════════════ */

const N = (v) => ({ v, color: 'mint' });
const O = (v) => ({ v, color: 'gray' });
const OPS = [
  ['+', '7 + 2', '9'], ['-', '7 - 2', '5'], ['*', '7 * 2', '14'], ['/', '7 / 2', '3.5'],
  ['//', '7 // 2', '3'], ['%', '7 % 2', '1'], ['**', '7 ** 2', '49'],
];

const arithmetic = {
  id: 'arithmetic',
  title: 'Arithmetic',
  summary: 'Python can calculate. Learn the seven arithmetic operators, the order in which Python evaluates them, and why some results are integers and others are not.',
  minutes: 8,
  learn: [
    'The operators + - * / // % **',
    'How an expression is evaluated step by step',
    'Operator precedence and parentheses',
    'Why / always gives a decimal result',
  ],
  steps: [
    {
      short: 'Calculator',
      kind: 'concept',
      title: 'An expression is worked out to a value',
      learn: 1,
      body: [
        'A calculation such as `2 + 5` is an **expression**. Python **evaluates** it: it works the expression out and replaces it with a single **value**.',
        'Only then does `print` receive anything. It never sees `2 + 5`, only the finished value `7`.',
      ],
      blocks: [
        { type: 'code', code: 'print(2 + 5)' },
        { type: 'output', text: '7' },
      ],
      scene: {
        items: [
          code(['print(2 + 5)'], { highlight: 1 }),
          screen([RUN]),
          { id: 'expr', type: 'cells', at: [3.4, 2.2], values: [N('2'), O('+'), N('5')], indices: false, fontSize: 15, size: 1 },
        ],
        focus: ['expr', 'screen'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], [0, 1, 2], []], at: 300, dur: 2400 },
            { target: 'expr', do: 'steps', prop: 'values', values: [[N('2'), O('+'), N('5')], [N('7')]], at: 1900, dur: 200 },
            { target: 'expr', do: 'pulse', at: 2100 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, '7']], at: 3200, dur: 100 },
            { target: 'screen', do: 'pulse', at: 3300 },
          ],
          duration: 5600,
        },
      },
    },
    {
      short: 'Operators',
      kind: 'how',
      title: 'Seven arithmetic operators',
      learn: 0,
      body: [
        'Besides `+`, `-` and `*`, Python has three kinds of division-related operators and a power operator.',
        '`/` divides exactly. `//` divides and drops the fractional part (**floor division**). `%` gives the **remainder**. `**` raises to a power.',
      ],
      blocks: [
        {
          type: 'table', head: ['Operator', 'Meaning', 'Example', 'Result'],
          rows: [['`+`', 'add', '`7 + 2`', '`9`'], ['`-`', 'subtract', '`7 - 2`', '`5`'], ['`*`', 'multiply', '`7 * 2`', '`14`'], ['`/`', 'divide', '`7 / 2`', '`3.5`'], ['`//`', 'floor divide', '`7 // 2`', '`3`'], ['`%`', 'remainder', '`7 % 2`', '`1`'], ['`**`', 'power', '`7 ** 2`', '`49`']],
        },
      ],
      scene: {
        items: [
          { id: 'ops', type: 'cells', at: [2.6, -1.2], values: OPS.map((o) => O(o[0])), indices: false, fontSize: 16, size: 1.1, highlight: 0 },
          { id: 'lhs', type: 'chip', at: [1.2, 2.2, 0], text: '7 + 2', color: 'paper', size: 'lg' },
          { id: 'res', type: 'box', at: [5.2, 2.2], w: 1.4, d: 1.4, h: 0.8, color: 'mint', label: '9', labelSize: 20 },
          { id: 'eq', type: 'arrow', from: [2.6, 2.2], to: [4.2, 2.2], color: 'gray' },
        ],
        focus: ['ops', 'lhs', 'res'],
        timeline: {
          tracks: [
            { target: 'ops', do: 'steps', prop: 'highlight', values: OPS.map((_, i) => i), at: 0, dur: 7000 },
            { target: 'lhs', do: 'steps', prop: 'text', values: OPS.map((o) => o[1]), at: 0, dur: 7000 },
            { target: 'res', do: 'steps', prop: 'label', values: OPS.map((o) => o[2]), at: 0, dur: 7000 },
          ],
          duration: 8000,
        },
      },
    },
    {
      short: 'Precedence',
      kind: 'how',
      title: '* and / are done before + and -',
      learn: [1, 2],
      body: [
        'Like in school maths, Python follows an order of operations: `**` first, then `*` `/` `//` `%`, then `+` `-`. This order is called **precedence**.',
        'Watch `2 + 3 * 4` shrink. The multiplication goes first and is replaced by its value; then the addition runs on what is left.',
      ],
      blocks: [
        { type: 'sequence', items: ['`2 + 3 * 4`', '`2 + 12`', '`14`'] },
      ],
      scene: {
        items: [
          code(['print(2 + 3 * 4)'], { highlight: 1 }),
          screen([RUN]),
          { id: 'expr', type: 'cells', at: [3.4, 2.2], values: [N('2'), O('+'), N('3'), O('*'), N('4')], indices: false, fontSize: 15, size: 1 },
          { id: 'note', type: 'label', at: [4.4, 4.4, 0], text: '2 + 3 * 4', size: 15, weight: 750, anchor: 'middle', face: 'screen' },
        ],
        focus: ['expr', 'note'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], [2, 3, 4], [], [0, 1, 2], []], at: 300, dur: 5000 },
            {
              target: 'expr', do: 'steps', prop: 'values', at: 300, dur: 5000,
              values: [[N('2'), O('+'), N('3'), O('*'), N('4')], [N('2'), O('+'), N('3'), O('*'), N('4')], [N('2'), O('+'), N('12')], [N('2'), O('+'), N('12')], [N('14')]],
            },
            { target: 'note', do: 'steps', prop: 'text', values: ['2 + 3 * 4', '* goes first', '2 + 12', 'then +', 'value: 14'], at: 300, dur: 5000 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, '14']], at: 5600, dur: 100 },
          ],
          duration: 7000,
        },
      },
    },
    {
      short: 'Parentheses',
      kind: 'example',
      title: 'Parentheses change the order',
      learn: 2,
      body: [
        'When you want a different order, use **parentheses**. Whatever is inside them is evaluated first.',
        'The same numbers and operators now give a different answer: `(2 + 3) * 4` is `20`, not `14`.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> 2 + 3 * 4', '14', '>>> (2 + 3) * 4', '20'] },
        { type: 'callout', tone: 'tip', text: 'Extra parentheses never hurt. If you are unsure about the order, add them — they also make the code easier to read.' },
      ],
      scene: {
        items: [
          {
            id: 'expr', type: 'cells', at: [3.0, 0.2], indices: false, fontSize: 15, size: 1, label: 'without ( )', labelSide: 'left',
            values: [N('2'), O('+'), N('3'), O('*'), N('4'), O('='), { v: '14', color: 'accent' }],
          },
          {
            id: 'expr2', type: 'cells', at: [3.0, 3.4], indices: false, fontSize: 15, size: 1, label: 'with ( )', labelSide: 'left',
            values: [O('('), N('2'), O('+'), N('3'), O(')'), O('*'), N('4'), O('='), { v: '20', color: 'accent' }],
          },
        ],
        focus: ['expr', 'expr2'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[], [2, 3, 4], [6]], at: 300, dur: 2400 },
            { target: 'expr', do: 'steps', prop: 'reveal', values: [5, 7], at: 300, dur: 2400 },
            { target: 'expr2', do: 'steps', prop: 'highlight', values: [[], [0, 1, 2, 3, 4], [8]], at: 2700, dur: 2400 },
            { target: 'expr2', do: 'steps', prop: 'reveal', values: [7, 9], at: 2700, dur: 2400 },
          ],
          duration: 6400,
        },
      },
    },
    {
      short: 'int or float',
      kind: 'how',
      title: '/ always gives a decimal number',
      learn: 3,
      body: [
        'Whole numbers like `6` are of type **int** (integer). Numbers with a decimal point like `3.0` are of type **float**.',
        '`/` always produces a float, even when the division is exact: `6 / 2` is `3.0`. `//` keeps whole numbers whole: `6 // 2` is `3`.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> 6 / 2', '3.0', '>>> 6 // 2', '3', '>>> 2 * 3.5', '7.0'] },
        { type: 'callout', tone: 'info', text: 'If either operand is a float, the result is a float too.' },
      ],
      scene: {
        items: [
          { id: 'e1', type: 'chip', at: [0.4, 0.4, 0], text: '6 / 2', color: 'paper', size: 'lg' },
          { id: 'e2', type: 'chip', at: [0.4, 3.4, 0], text: '6 // 2', color: 'paper', size: 'lg' },
          { id: 'r1', type: 'box', at: [4.4, 0.4], w: 1.4, d: 1.4, h: 0.8, color: 'mint', label: '3.0', sub: 'float', labelSize: 18 },
          { id: 'r2', type: 'box', at: [4.4, 3.4], w: 1.4, d: 1.4, h: 0.8, color: 'mint', label: '3', sub: 'int', labelSize: 18 },
          { id: 'a1', type: 'arrow', from: [1.8, 0.4], to: [3.4, 0.4], color: 'gray' },
          { id: 'a2', type: 'arrow', from: [1.9, 3.4], to: [3.4, 3.4], color: 'gray' },
        ],
        focus: ['e1', 'e2', 'r1', 'r2'],
        timeline: {
          tracks: [
            { target: 'r1', do: 'show', at: 600 },
            { target: 'r2', do: 'show', at: 1600 },
            { target: 'r1', do: 'pulse', at: 2800 },
          ],
          duration: 4600,
        },
      },
    },
    {
      short: '// and %',
      kind: 'depth',
      title: '// and % split a division in two',
      learn: 0,
      body: [
        'Share 17 sweets among groups of 5. You get **3** full groups (`17 // 5`) and **2** sweets left over (`17 % 5`).',
        'Floor division counts the full groups; the remainder operator counts what is left. Together they always rebuild the original: `3 * 5 + 2 == 17`.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> 17 // 5', '3', '>>> 17 % 5', '2'] },
        { type: 'callout', tone: 'tip', text: '`n % 2` is `0` for even numbers and `1` for odd ones — a classic use of `%`.' },
      ],
      scene: {
        items: [
          {
            id: 'sweets', type: 'cells', at: [3.0, 1.0], indices: false, cellW: 0.6, gap: 0.12, fontSize: 12,
            values: Array.from({ length: 17 }, (_, i) => ({ v: String(i + 1), color: i < 15 ? ['mint', 'sky', 'lilac'][Math.floor(i / 5)] : 'rose' })),
          },
          { id: 'q', type: 'box', at: [1.4, 4.0], w: 1.4, d: 1.4, h: 0.8, color: 'mint', label: '3', sub: '//', labelSize: 18, title: '17 // 5' },
          { id: 'r', type: 'box', at: [5.0, 4.0], w: 1.4, d: 1.4, h: 0.8, color: 'rose', label: '2', sub: '%', labelSize: 18, title: '17 % 5' },
        ],
        focus: ['sweets', 'q', 'r'],
        timeline: {
          tracks: [
            { target: 'sweets', do: 'tween', prop: 'reveal', from: 0, to: 17, at: 200, dur: 2200, ease: 'linear' },
            { target: 'q', do: 'show', at: 2800 },
            { target: 'r', do: 'show', at: 3600 },
          ],
          duration: 5600,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Arithmetic in one picture',
      body: [
        'Python evaluates an expression piece by piece, following precedence, until a single value remains. Division with `/` gives a float; `//` and `%` give the whole part and the remainder.',
      ],
      blocks: [
        { type: 'checklist', items: ['`+ - * / // % **` are arithmetic operators', '`**` first, then `* / // %`, then `+ -`', 'Parentheses are evaluated first', '`/` always returns a float'] },
        { type: 'formula', text: '(1 + 2) ** 2 // 4  →  3 ** 2 // 4  →  9 // 4  →  2' },
      ],
      scene: {
        items: [
          code(['print((1 + 2) ** 2 // 4)']),
          screen([RUN]),
          { id: 'expr', type: 'cells', at: [3.2, 1.6], indices: false, fontSize: 15, size: 1, values: [O('('), N('1'), O('+'), N('2'), O(')'), O('**'), N('2'), O('//'), N('4')] },
        ],
        timeline: {
          tracks: [
            {
              target: 'expr', do: 'steps', prop: 'values', at: 300, dur: 4400,
              values: [
                [O('('), N('1'), O('+'), N('2'), O(')'), O('**'), N('2'), O('//'), N('4')],
                [N('3'), O('**'), N('2'), O('//'), N('4')],
                [N('9'), O('//'), N('4')],
                [N('2')],
              ],
            },
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[0, 1, 2, 3, 4], [0, 1, 2], [0, 1, 2], [0]], at: 300, dur: 4400 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 0], at: 300, dur: 9000 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, '2']], at: 4800, dur: 100 },
          ],
          duration: 6200,
        },
      },
    },
  ],
};

/* ═════════════════════════════ 3. input ═════════════════════════════ */

const ASK = ['name = input("Your name: ")', 'print("Hi, " + name)'];
const typed = (s) => ['Your name: ', 'Your name: A', 'Your name: Ad', 'Your name: Ada'].slice(0, s);
const memory = (extra = {}) => ({ id: 'mem', type: 'zone', at: [3.2, 3.0], w: 6.4, d: 3.0, label: 'memory', color: 'gray', ...extra });

const input = {
  id: 'input',
  title: 'Reading Input',
  summary: 'input() lets the user talk back. It pauses the program, waits for a line of text, and hands that text to your code as a string.',
  minutes: 7,
  learn: [
    'input() pauses the program and waits',
    'The typed text becomes a value in the program',
    'Store the value in a variable to use it later',
    'input() always returns a string',
  ],
  steps: [
    {
      short: 'Pause',
      kind: 'concept',
      title: 'input() pauses and waits',
      learn: 0,
      body: [
        'When Python reaches `input(...)`, it shows the **prompt** — the text in the parentheses — and then **stops**.',
        'Nothing else happens until the user types something and presses **Enter**. The program is not frozen; it is waiting for you.',
      ],
      blocks: [{ type: 'code', title: 'program.py', code: ASK.join('\n'), highlight: 1 }],
      scene: {
        items: [
          code(ASK, { highlight: 1 }),
          screen([RUN], { typing: '' }),
          { id: 'cpu', type: 'machine', at: [4.6, 2.6], w: 2.4, d: 2.4, label: 'Python', chipLabel: 'waiting', chipColor: 'accent' },
        ],
        links: [{ id: 'l-io', from: 'cpu', to: 'screen', kind: 'dashed', route: 'xy' }],
        focus: ['screen', 'cpu'],
        timeline: {
          tracks: [
            { target: 'screen', do: 'steps', prop: 'typing', values: typed(4), at: 600, dur: 3600 },
            { target: 'cpu', do: 'blink', at: 600, times: 3 },
          ],
          duration: 5600,
        },
      },
    },
    {
      short: 'Enter',
      kind: 'how',
      title: 'Enter hands the text to the program',
      learn: [1, 2],
      body: [
        'Pressing Enter finishes the line. `input` **returns** the typed characters — without the prompt and without the Enter — as a **string** value: `\'Ada\'`.',
        'The `=` then pins the **name** `name` to that value, so the program can find it again later.',
      ],
      blocks: [{ type: 'callout', tone: 'info', text: 'A **variable** is a name attached to a value. The next lesson looks at them closely.' }],
      scene: {
        items: [
          code(ASK, { highlight: 1 }),
          screen([RUN, 'Your name: Ada']),
          memory(),
          { id: 'val', type: 'box', at: [3.2, 3.2], w: 1.6, d: 1.2, h: 0.7, color: 'butter', label: "'Ada'", sub: 'str', labelSize: 15 },
          { id: 'n-name', type: 'tag', at: [1.2, 3.4], name: 'name', to: 'val' },
        ],
        focus: ['val', 'n-name', 'screen'],
        timeline: {
          tracks: [
            { target: 'val', do: 'show', at: 300 },
            { target: 'val', do: 'move', path: [[8.4, -1.4, 0.8], [5.6, 1.4, 0.4], [3.2, 3.2, 0]], at: 300, dur: 1600 },
            { target: 'n-name', do: 'show', at: 2300 },
            { target: 'n-name', do: 'pulse', at: 2700 },
          ],
          duration: 4600,
        },
      },
    },
    {
      short: 'Use it',
      kind: 'example',
      title: 'The value can be used later',
      learn: 2,
      body: [
        'On line 2 Python meets the name `name`. It follows the string to the object and uses its value, `\'Ada\'`.',
        '`"Hi, " + name` glues two strings into one, and `print` shows the result.',
      ],
      blocks: [{ type: 'terminal', lines: ['$ python3 program.py', 'Your name: Ada', 'Hi, Ada'] }],
      scene: {
        items: [
          code(ASK, { highlight: 2 }),
          screen([RUN, 'Your name: Ada']),
          memory(),
          { id: 'val', type: 'box', at: [3.2, 3.2], w: 1.6, d: 1.2, h: 0.7, color: 'butter', label: "'Ada'", sub: 'str', labelSize: 15 },
          { id: 'n-name', type: 'tag', at: [1.2, 3.4], name: 'name', to: 'val' },
          { id: 'copy', type: 'chip', at: [3.2, 3.2, 0.8], text: "'Hi, Ada'", color: 'butter' },
        ],
        focus: ['n-name', 'val', 'screen'],
        timeline: {
          tracks: [
            { target: 'n-name', do: 'pulse', at: 300 },
            { target: 'copy', do: 'show', at: 900 },
            { target: 'copy', do: 'move', path: [[3.2, 3.2, 0.8], [6.6, 0.4, 0.8], [8.4, -1.6, 0.9]], at: 1000, dur: 1400 },
            { target: 'copy', do: 'hide', at: 2400 },
            init('screen', 'lines', [RUN, 'Your name: Ada']),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, 'Your name: Ada', 'Hi, Ada']], at: 2400, dur: 100 },
          ],
          duration: 4400,
        },
      },
    },
    {
      short: 'Always str',
      kind: 'problem',
      title: 'input() always gives back a string',
      learn: 3,
      body: [
        'Even if the user types digits, `input` returns **text**. Typing `42` gives the string `\'42\'` — two characters — not the number 42.',
        'So `age + 1` fails with a **TypeError**: Python will not add a number to a piece of text. Converting text to a number is the topic of *int, float and str*.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> age = input("Age: ")', 'Age: 42', '>>> type(age)', "<class 'str'>", '>>> age + 1', 'TypeError: can only concatenate str (not "int") to str'] },
      ],
      scene: {
        items: [
          code(['age = input("Age: ")', 'print(age + 1)'], { highlight: 1 }),
          screen([RUN], { typing: 'Age: ', w: 7.0, at: [9.6, -2.2] }),
          memory(),
          { id: 'val', type: 'box', at: [3.2, 3.2], w: 1.6, d: 1.2, h: 0.7, color: 'butter', label: "'42'", sub: 'str', labelSize: 15 },
          { id: 'n-age', type: 'tag', at: [1.2, 3.4], name: 'age', to: 'val' },
          { id: 'one', type: 'box', at: [5.6, 3.4], w: 1, d: 1, h: 0.6, color: 'mint', label: '1', sub: 'int' },
          { id: 'b-no', type: 'bubble', at: [5.6, 3.4, 0.6], to: 'one', text: 'str + int ?', tone: 'accent', offset: [60, -70], size: 13 },
        ],
        focus: ['val', 'one', 'screen'],
        timeline: {
          tracks: [
            { target: 'screen', do: 'steps', prop: 'typing', values: ['Age: ', 'Age: 4', 'Age: 42'], at: 300, dur: 1200 },
            { target: 'val', do: 'show', at: 1700 },
            { target: 'n-age', do: 'show', at: 2000 },
            init('code', 'highlight', 1),
            { target: 'code', do: 'steps', prop: 'highlight', values: [2], at: 2700, dur: 100 },
            { target: 'one', do: 'show', at: 2900 },
            { target: 'b-no', do: 'show', at: 3300 },
            { target: 'screen', do: 'steps', prop: 'typing', values: [null], at: 3600, dur: 100 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, 'Age: 42', 'TypeError: can only concatenate', 'str (not "int") to str']], at: 3600, dur: 100 },
          ],
          duration: 5800,
        },
      },
    },
    {
      short: 'Two inputs',
      kind: 'example',
      title: 'Each input() call gets its own line',
      learn: [1, 2],
      body: [
        'A program can ask as many questions as it needs. Each `input` call pauses again, and each answer can be kept under its own **name**.',
        'The answers stay available until the program ends, in any order you like.',
      ],
      blocks: [
        { type: 'code', code: 'first = input("First name: ")\nlast = input("Last name: ")\nprint(last + ", " + first)' },
        { type: 'terminal', lines: ['First name: Ada', 'Last name: Lovelace', 'Lovelace, Ada'] },
      ],
      scene: {
        items: [
          code(['first = input("First name: ")', 'last = input("Last name: ")', 'print(last + ", " + first)'], { highlight: 1, at: [0.8, -2.6] }),
          screen([RUN], { rows: 5, w: 5 }),
          memory({ w: 7.4 }),
          { id: 'v1', type: 'box', at: [1.6, 3.0], w: 1.6, d: 1.2, h: 0.7, color: 'butter', label: "'Ada'", sub: 'str', labelSize: 14 },
          { id: 'v2', type: 'box', at: [5.4, 3.0], w: 2.4, d: 1.2, h: 0.7, color: 'butter', label: "'Lovelace'", sub: 'str', labelSize: 14 },
          { id: 'n1', type: 'tag', at: [0.2, 4.2], name: 'first', to: 'v1' },
          { id: 'n2', type: 'tag', at: [4.0, 4.4], name: 'last', to: 'v2', lift: 30 },
        ],
        focus: ['v1', 'v2', 'n1', 'n2', 'screen'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 200, dur: 5100 },
            { target: 'screen', do: 'steps', prop: 'typing', values: ['First name: ', 'First name: Ada', null, null], at: 200, dur: 2400 },
            { target: 'v1', do: 'show', at: 1300 },
            { target: 'n1', do: 'show', at: 1400 },
            { target: 'screen', do: 'steps', prop: 'typing', values: ['Last name: ', 'Last name: Lovelace', null], at: 1900, dur: 2200 },
            { target: 'v2', do: 'show', at: 3100 },
            { target: 'n2', do: 'show', at: 3200 },
            init('screen', 'lines', [RUN]),
            {
              target: 'screen', do: 'steps', prop: 'lines', at: 1400, dur: 5900,
              values: [[RUN, 'First name: Ada'], [RUN, 'First name: Ada', 'Last name: Lovelace'], [RUN, 'First name: Ada', 'Last name: Lovelace', 'Lovelace, Ada']],
            },
          ],
          duration: 7000,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Input in one picture',
      body: [
        '`input` turns the keyboard into a source of values. It pauses, collects one line, and returns it as a string, which you usually store under a name.',
      ],
      blocks: [
        { type: 'sequence', items: ['Show the prompt', 'Wait for the user to press Enter', 'Return the typed text as a `str`', '`=` attaches a name to it'] },
      ],
      scene: {
        items: [
          code(ASK),
          screen([RUN, 'Your name: Ada', 'Hi, Ada']),
          memory(),
          { id: 'val', type: 'box', at: [3.2, 3.2], w: 1.6, d: 1.2, h: 0.7, color: 'butter', label: "'Ada'", sub: 'str', labelSize: 15 },
          { id: 'n-name', type: 'tag', at: [1.2, 3.4], name: 'name', to: 'val' },
        ],
        links: [{ id: 'l-in', from: 'screen', to: 'val', kind: 'flow', route: 'yx', arrow: true, label: 'input()' }],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 0], at: 200, dur: 3600 },
            { target: 'val', do: 'pulse', at: 1000 },
          ],
          duration: 4800,
        },
      },
    },
  ],
};

/* ═════════════════════════════ 4. variables ═════════════════════════════ */

const VSRC = (lines, extra = {}) => code(lines, { title: 'program.py', ...extra });
const NS = (extra = {}) => ({ id: 'mem', type: 'zone', at: [3.4, 2.6], w: 7.6, d: 3.6, label: 'memory', color: 'gray', ...extra });

const variables = {
  id: 'variables',
  title: 'Variables',
  summary: 'A variable is a name that refers to a value. Assignment creates the value first and then pins the name to it; reassignment moves the name.',
  minutes: 8,
  learn: [
    'A variable is a name attached to a value',
    'Assignment works right to left',
    'Reassignment moves the name to a new value',
    'Which names are allowed',
  ],
  steps: [
    {
      short: 'Name tag',
      kind: 'concept',
      title: 'A variable is a name for a value',
      learn: 0,
      body: [
        'A **variable** lets you keep a value and refer to it later by **name**. Picture a name tag pinned to an object in memory.',
        'Wherever the name appears afterwards, Python looks up the object it is pinned to and uses its value.',
      ],
      blocks: [
        { type: 'code', code: 'language = "Python"\nprint(language)' },
        { type: 'output', text: 'Python' },
      ],
      scene: {
        items: [
          VSRC(['language = "Python"', 'print(language)'], { highlight: 1 }),
          NS(),
          { id: 'o1', type: 'box', at: [3.6, 2.8], w: 2.2, d: 1.2, h: 0.7, color: 'butter', label: "'Python'", sub: 'str', labelSize: 15 },
          { id: 'n1', type: 'tag', at: [1.0, 3.2], name: 'language', to: 'o1' },
        ],
        focus: ['o1', 'n1'],
        timeline: {
          tracks: [
            { target: 'o1', do: 'show', at: 300 },
            { target: 'n1', do: 'show', at: 1200 },
            { target: 'n1', do: 'pulse', at: 1700 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 5000 },
            { target: 'o1', do: 'pulse', at: 3200 },
          ],
          duration: 5200,
        },
      },
    },
    {
      short: 'Right to left',
      kind: 'how',
      title: 'Assignment works right to left',
      learn: 1,
      body: [
        'The `=` sign is not "equals" from maths. It is the **assignment** operator, and it works in two moves.',
        'First Python **evaluates the right-hand side** to a value. Only then does it pin the **name on the left** to that value.',
      ],
      blocks: [
        { type: 'code', code: 'total = 2 + 3' },
        { type: 'sequence', items: ['Evaluate `2 + 3` → `5`', 'Pin the name `total` to `5`'] },
      ],
      scene: {
        items: [
          VSRC(['total = 2 + 3'], { highlight: 1 }),
          NS(),
          { id: 'expr', type: 'cells', at: [5.2, 2.4], values: [N('2'), O('+'), N('3')], indices: false, fontSize: 15, size: 1 },
          { id: 'n1', type: 'tag', at: [1.0, 3.2], name: 'total', to: 'expr' },
          { id: 'dir', type: 'arrow', from: [6.0, 5.2], to: [1.0, 5.2], color: 'accent' },
          floor('f-dir', [3.5, 6.0], 'right side first, then the name', { anchor: 'middle' }),
        ],
        focus: ['expr', 'n1', 'dir', 'f-dir'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[0, 1, 2], []], at: 300, dur: 2000 },
            { target: 'expr', do: 'steps', prop: 'values', values: [[N('2'), O('+'), N('3')], [N('5')]], at: 1200, dur: 200 },
            { target: 'expr', do: 'move', path: [[5.2, 2.4, 0], [3.6, 2.8, 0]], at: 1800, dur: 800 },
            { target: 'n1', do: 'show', at: 2800 },
            { target: 'n1', do: 'pulse', at: 3200 },
          ],
          duration: 5200,
        },
      },
    },
    {
      short: 'Reassign',
      kind: 'example',
      title: 'Reassignment moves the name',
      learn: 2,
      body: [
        'Assigning to a name that already exists does not change the old value. Python creates the new value and **moves the tag** to it.',
        'The old value, now without any name, is no longer reachable; Python will eventually clean it up.',
      ],
      blocks: [
        { type: 'code', code: 'score = 10\nprint(score)\nscore = 25\nprint(score)' },
        { type: 'terminal', lines: ['10', '25'] },
      ],
      scene: {
        items: [
          VSRC(['score = 10', 'print(score)', 'score = 25', 'print(score)'], { highlight: 1 }),
          screen([RUN], { rows: 4, at: [9.0, -2.4] }),
          NS(),
          { id: 'o1', type: 'box', at: [2.6, 2.8], w: 1.2, d: 1.2, h: 0.7, color: 'mint', label: '10', sub: 'int', labelSize: 16 },
          { id: 'o2', type: 'box', at: [5.4, 2.8], w: 1.2, d: 1.2, h: 0.7, color: 'mint', label: '25', sub: 'int', labelSize: 16 },
          { id: 'n1', type: 'tag', at: [0.4, 3.8], name: 'score', to: 'o1' },
        ],
        focus: ['n1', 'o1', 'o2'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4], at: 0, dur: 5600 },
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN], [RUN, '10'], [RUN, '10'], [RUN, '10', '25']], at: 0, dur: 5600 },
            { target: 'o2', do: 'show', at: 2900 },
            { target: 'n1', do: 'steps', prop: 'to', values: ['o1', 'o2'], at: 3300, dur: 200 },
            { target: 'o1', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 3500, dur: 600 },
          ],
          duration: 7000,
        },
      },
    },
    {
      short: 'Count up',
      kind: 'example',
      title: 'A name can use its own old value',
      learn: [1, 2],
      body: [
        '`count = count + 1` looks impossible as maths, but it is perfectly sensible as assignment.',
        'The right side runs first, using the **current** value `1` to make `2`. Then the name moves to the new value. This is how programs keep counters.',
      ],
      blocks: [{ type: 'code', code: 'count = 1\ncount = count + 1\nprint(count)  # 2' }],
      scene: {
        items: [
          VSRC(['count = 1', 'count = count + 1'], { highlight: 2 }),
          NS(),
          { id: 'o1', type: 'box', at: [2.6, 2.8], w: 1.2, d: 1.2, h: 0.7, color: 'mint', label: '1', sub: 'int', labelSize: 16 },
          { id: 'expr', type: 'cells', at: [5.8, 1.6], values: [{ v: 'count', color: 'sky' }, O('+'), N('1')], indices: false, fontSize: 14, size: 1 },
          { id: 'o2', type: 'box', at: [5.4, 3.4], w: 1.2, d: 1.2, h: 0.7, color: 'mint', label: '2', sub: 'int', labelSize: 16 },
          { id: 'n1', type: 'tag', at: [0.4, 3.8], name: 'count', to: 'o1' },
        ],
        focus: ['expr', 'n1', 'o2'],
        timeline: {
          tracks: [
            { target: 'expr', do: 'steps', prop: 'highlight', values: [[0], [], []], at: 400, dur: 2400 },
            { target: 'expr', do: 'steps', prop: 'values', values: [[{ v: 'count', color: 'sky' }, O('+'), N('1')], [N('1'), O('+'), N('1')], [N('2')]], at: 400, dur: 2400 },
            { target: 'o1', do: 'pulse', at: 800 },
            { target: 'o2', do: 'show', at: 2800 },
            { target: 'expr', do: 'hide', at: 2800 },
            { target: 'n1', do: 'steps', prop: 'to', values: ['o1', 'o2'], at: 3300, dur: 200 },
            { target: 'o1', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 3500, dur: 600 },
          ],
          duration: 5800,
        },
      },
    },
    {
      short: 'Names',
      kind: 'concept',
      title: 'Rules for naming variables',
      learn: 3,
      body: [
        'A name may contain **letters, digits and underscores**, but it cannot start with a digit, and it cannot be a **keyword** such as `if` or `class`.',
        'Names are **case-sensitive**: `Age` and `age` are different. By convention Python programmers write `lower_case_with_underscores` and choose names that say what the value means.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Allowed', items: ['`age`', '`first_name`', '`total2`', '`_hidden`'] }, right: { title: 'Not allowed', items: ['`2nd` (starts with a digit)', '`first-name` (minus sign)', '`class` (keyword)', '`my name` (space)'] } },
      ],
      scene: {
        items: [
          { id: 'l-ok', type: 'label', at: [-1.68, -0.38, 0], text: 'Allowed', size: 15, weight: 800, face: 'screen', anchor: 'start' },
          { id: 'l-bad', type: 'label', at: [1.32, 2.62, 0], text: 'Not allowed', size: 15, weight: 800, face: 'screen', anchor: 'start' },
          { id: 't1', type: 'tag', at: [0, 0], name: 'age', color: 'mint', lift: 8, stem: false },
          { id: 't2', type: 'tag', at: [2.2, -2.2], name: 'first_name', color: 'mint', lift: 8, stem: false },
          { id: 't3', type: 'tag', at: [4.4, -4.4], name: 'total2', color: 'mint', lift: 8, stem: false },
          { id: 't4', type: 'tag', at: [3, 3], name: '2nd', color: 'rose', lift: 8, stem: false },
          { id: 't5', type: 'tag', at: [5.2, 0.8], name: 'first-name', color: 'rose', lift: 8, stem: false },
          { id: 't6', type: 'tag', at: [7.4, -1.4], name: 'class', color: 'rose', lift: 8, stem: false },
        ],
        focus: ['t1', 't2', 't3', 't4', 't5', 't6', 'l-ok', 'l-bad'],
        timeline: {
          tracks: [
            { target: 't1', do: 'show', at: 200 },
            { target: 't2', do: 'show', at: 500 },
            { target: 't3', do: 'show', at: 800 },
            { target: 't4', do: 'show', at: 1400 },
            { target: 't5', do: 'show', at: 1700 },
            { target: 't6', do: 'show', at: 2000 },
            { target: 't4', do: 'blink', at: 2700, times: 2 },
            { target: 't5', do: 'blink', at: 2700, times: 2 },
            { target: 't6', do: 'blink', at: 2700, times: 2 },
          ],
          duration: 5000,
        },
      },
    },
    {
      short: 'NameError',
      kind: 'problem',
      title: 'A name must be assigned before use',
      body: [
        'Python runs top to bottom, so a name only exists **after** the line that assigns it has run.',
        'Using it earlier — or misspelling it — gives a **NameError**: Python looked for a tag with that name and found none.',
      ],
      blocks: [
        { type: 'code', code: 'print(price)\nprice = 5' },
        { type: 'terminal', lines: ['Traceback (most recent call last):', '  File "program.py", line 1, in <module>', "NameError: name 'price' is not defined"] },
      ],
      scene: {
        items: [
          VSRC(['print(price)', 'price = 5'], { highlight: 1 }),
          screen([RUN], { rows: 5, w: 6.0, at: [9.2, -2.4] }),
          NS(),
          { id: 'q', type: 'bubble', at: [3.4, 2.6, 0.2], text: 'price?  no such name', tone: 'accent', offset: [0, -60], size: 13 },
        ],
        focus: ['code', 'screen'],
        timeline: {
          tracks: [
            { target: 'q', do: 'show', at: 600 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, 'File "program.py", line 1', "NameError: name 'price'", '  is not defined']], at: 1600, dur: 100 },
            { target: 'screen', do: 'pulse', at: 1700 },
          ],
          duration: 4400,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Names point to values',
      body: [
        'A variable is a name pinned to a value. `=` evaluates the right side first, then pins the name on the left. Assigning again moves the name; it never edits the old value.',
      ],
      blocks: [
        { type: 'checklist', items: ['`name = value` creates or moves a name', 'The right side is evaluated first', 'Names: letters, digits, `_`; no leading digit; no keywords', 'Using a name before assigning it → `NameError`'] },
      ],
      scene: {
        items: [
          VSRC(['x = 3', 'y = x * 2', 'x = 10'], { highlight: 0 }),
          NS(),
          { id: 'o1', type: 'box', at: [1.6, 2.6], w: 1.2, d: 1.2, h: 0.7, color: 'mint', label: '3', sub: 'int', labelSize: 16 },
          { id: 'o2', type: 'box', at: [3.8, 2.6], w: 1.2, d: 1.2, h: 0.7, color: 'mint', label: '6', sub: 'int', labelSize: 16 },
          { id: 'o3', type: 'box', at: [6.0, 2.6], w: 1.2, d: 1.2, h: 0.7, color: 'mint', label: '10', sub: 'int', labelSize: 16 },
          { id: 'nx', type: 'tag', at: [0.4, 4.2], name: 'x', to: 'o1' },
          { id: 'ny', type: 'tag', at: [3.0, 5.0], name: 'y', to: 'o2', lift: 30 },
        ],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 0], at: 0, dur: 5600 },
            { target: 'o2', do: 'show', at: 1600 },
            { target: 'ny', do: 'show', at: 1900 },
            { target: 'o3', do: 'show', at: 3000 },
            { target: 'nx', do: 'steps', prop: 'to', values: ['o1', 'o3'], at: 3300, dur: 200 },
            { target: 'o1', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 3500, dur: 600 },
          ],
          duration: 6600,
        },
      },
    },
  ],
};

/* ═════════════════════════════ 5. data-types ═════════════════════════════ */

const intBox = (id, at, label, extra = {}) => ({ id, type: 'box', at, w: 1.4, d: 1.2, h: 0.7, color: 'mint', label, sub: 'int', labelSize: 16, ...extra });
const floatBox = (id, at, label, extra = {}) => ({ id, type: 'box', at, w: 1.4, d: 1.2, h: 0.7, color: 'sky', label, sub: 'float', labelSize: 16, ...extra });
const strBox = (id, at, label, extra = {}) => ({ id, type: 'box', at, w: 1.6, d: 1.2, h: 0.7, color: 'butter', label, sub: 'str', labelSize: 16, ...extra });
const fnBox = (id, at, label, extra = {}) => ({ id, type: 'box', at, w: 1.6, d: 1.6, h: 1.0, color: 'lilac', label, labelSize: 15, title: 'function', ...extra });

const dataTypes = {
  id: 'data-types',
  title: 'int, float and str',
  summary: 'Every value has a type, and the type decides what the value can do. Meet the three basic types and learn to convert between them.',
  minutes: 9,
  learn: [
    'Every value has a type: int, float or str',
    'The type decides what an operator does',
    'Converting with int(), float() and str()',
    'Why int("hello") raises a ValueError',
  ],
  steps: [
    {
      short: 'Types',
      kind: 'concept',
      title: 'Every value has a type',
      learn: 0,
      body: [
        'Each value in Python belongs to a **type**. For now three matter: **int** for whole numbers, **float** for numbers with a decimal point, and **str** for text.',
        'The function `type()` tells you the type of any value.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> type(42)', "<class 'int'>", '>>> type(3.5)', "<class 'float'>", '>>> type("hi")', "<class 'str'>"] },
      ],
      scene: {
        items: [
          intBox('i', [0.4, 2.0], '42'),
          floatBox('f', [3.0, 2.0], '3.5'),
          strBox('s', [5.8, 2.0], "'hi'"),
          screen(['>>> '], { at: [6.6, -2.4], w: 4.2, rows: 7, title: 'Python shell' }),
        ],
        focus: ['i', 'f', 's'],
        timeline: {
          tracks: [
            { target: 'i', do: 'pulse', at: 400 },
            { target: 'f', do: 'pulse', at: 1700 },
            { target: 's', do: 'pulse', at: 3000 },
            init('screen', 'lines', ['>>> ']),
            {
              target: 'screen', do: 'steps', prop: 'lines', at: 400, dur: 3900,
              values: [
                ['>>> type(42)', "<class 'int'>"],
                ['>>> type(42)', "<class 'int'>", '>>> type(3.5)', "<class 'float'>"],
                ['>>> type(42)', "<class 'int'>", '>>> type(3.5)', "<class 'float'>", ">>> type('hi')", "<class 'str'>"],
              ],
            },
          ],
          duration: 5600,
        },
      },
    },
    {
      short: '5+5 vs "5"+"5"',
      kind: 'how',
      title: 'The type decides what + does',
      learn: 1,
      body: [
        'The `+` operator asks its operands what to do. Two **ints** are added as numbers. Two **strs** are joined end to end, which is called **concatenation**.',
        'So `5 + 5` is `10`, while `"5" + "5"` is `"55"`. The characters look alike; the types are different.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> 5 + 5', '10', '>>> "5" + "5"', "'55'"] }],
      scene: {
        items: [
          intBox('a1', [-1.2, 0.6], '5'), intBox('a2', [2.6, 0.6], '5'),
          intBox('ar', [6.6, 0.6], '10', {}),
          strBox('b1', [-1.2, 3.6], "'5'"), strBox('b2', [2.6, 3.6], "'5'"),
          strBox('br', [6.6, 3.6], "'55'", {}),
          { id: 'p1', type: 'label', at: [0.7, 0.6, 0.35], text: '+', size: 26, weight: 800, anchor: 'middle', face: 'screen', mono: true },
          { id: 'p2', type: 'label', at: [0.7, 3.6, 0.35], text: '+', size: 26, weight: 800, anchor: 'middle', face: 'screen', mono: true },
          { id: 'x1', type: 'arrow', from: [3.9, 0.6], to: [5.5, 0.6], color: 'gray', label: 'add' },
          { id: 'x2', type: 'arrow', from: [3.9, 3.6], to: [5.5, 3.6], color: 'gray', label: 'join' },
        ],
        focus: ['a1', 'a2', 'b1', 'b2', 'p1', 'p2', 'ar', 'br'],
        timeline: {
          tracks: [
            { target: 'ar', do: 'show', at: 900 },
            { target: 'br', do: 'show', at: 2200 },
            { target: 'br', do: 'pulse', at: 3000 },
          ],
          duration: 4800,
        },
      },
    },
    {
      short: 'int()',
      kind: 'how',
      title: 'int() turns text into a number',
      learn: 2,
      body: [
        'A **conversion function** takes a value and builds a new value of another type. `int("42")` reads the characters `4` and `2` and creates the integer `42`.',
        '`float()` does the same for decimals, and `str()` turns any value into its text form.',
      ],
      blocks: [
        { type: 'table', head: ['Call', 'Result', 'Type'], rows: [['`int("42")`', '`42`', 'int'], ['`float("2.5")`', '`2.5`', 'float'], ['`str(42)`', "`'42'`", 'str'], ['`int(3.9)`', '`3`', 'int (cut, not rounded)']] },
      ],
      scene: {
        items: [
          strBox('v', [-0.4, 2.0], "'42'"),
          fnBox('fn', [3.2, 2.0], 'int()'),
          intBox('r', [6.6, 2.0], '42'),
          { id: 'b-new', type: 'bubble', at: [6.6, 2.0, 0.8], to: 'r', text: 'a new object', offset: [50, -60], size: 13 },
          { id: 'b-old', type: 'bubble', at: [-0.4, 2.0, 0.8], to: 'v', text: 'the string is unchanged', offset: [-40, -70], size: 13 },
        ],
        focus: ['v', 'fn', 'r'],
        timeline: {
          tracks: [
            { target: 'fn', do: 'pulse', at: 600 },
            { target: 'r', do: 'show', at: 1300 },
            { target: 'r', do: 'move', path: [[3.2, 2.0, 1.0], [6.6, 2.0, 0]], at: 1300, dur: 1000 },
            { target: 'b-new', do: 'show', at: 2500 },
            { target: 'b-old', do: 'show', at: 3000 },
          ],
          duration: 5000,
        },
      },
    },
    {
      short: 'Number input',
      kind: 'example',
      title: 'Reading a number from the user',
      learn: 2,
      body: [
        'Because `input()` returns a string, a number typed by the user must be **converted** before you calculate with it.',
        'Calls can be nested: the **inner** call `input(...)` runs first and its result goes straight into `int(...)`.',
      ],
      blocks: [
        { type: 'code', code: 'age = int(input("Age: "))\nprint(age + 1)' },
        { type: 'terminal', lines: ['Age: 41', '42'] },
      ],
      scene: {
        items: [
          code(['age = int(input("Age: "))', 'print(age + 1)'], { highlight: 1 }),
          screen([RUN], { typing: 'Age: ' }),
          strBox('v', [7.0, 0.8], "'41'", {}),
          fnBox('fn', [4.2, 2.4], 'int()'),
          { id: 'n-age', type: 'tag', at: [-0.2, 3.4], name: 'age', to: 'v' },
        ],
        focus: ['fn', 'v', 'n-age'],
        timeline: {
          tracks: [
            { target: 'screen', do: 'steps', prop: 'typing', values: ['Age: ', 'Age: 4', 'Age: 41', null], at: 200, dur: 2000 },
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN], [RUN, 'Age: 41']], at: 1500, dur: 400 },
            { target: 'v', do: 'show', at: 1700 },
            { target: 'v', do: 'move', path: [[7.0, 0.8, 0], [4.2, 2.4, 1.0], [1.4, 3.0, 0]], at: 1900, dur: 1800 },
            { target: 'v', do: 'tween', prop: 'color', from: 'butter', to: 'mint', at: 2600, dur: 300 },
            { target: 'v', do: 'steps', prop: 'label', values: ["'41'", '41'], at: 1900, dur: 1700 },
            { target: 'v', do: 'steps', prop: 'sub', values: ['str', 'int'], at: 1900, dur: 1700 },
            { target: 'n-age', do: 'show', at: 3800 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 4200, dur: 200 },
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, 'Age: 41', '42']], at: 4600, dur: 100 },
          ],
          duration: 6400,
        },
      },
    },
    {
      short: 'ValueError',
      kind: 'problem',
      title: 'int() refuses text that is not a number',
      learn: 3,
      body: [
        '`int()` can only convert text that actually spells an integer. Given `"hello"` — or even `"4.5"` — it gives up with a **ValueError**.',
        'The message tells you which value was rejected. Later you will learn to catch such errors; for now, read the last line.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> int("hello")', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "ValueError: invalid literal for int() with base 10: 'hello'"] },
      ],
      scene: {
        items: [
          strBox('v', [-0.4, 2.0], "'hello'", { w: 2.0 }),
          fnBox('fn', [3.2, 2.0], 'int()'),
          screen(['>>> int("hello")'], { at: [6.6, -2.6], w: 7.8, rows: 3, title: 'Python shell' }),
        ],
        focus: ['v', 'fn', 'screen'],
        timeline: {
          tracks: [
            { target: 'v', do: 'move', path: [[-0.4, 2.0, 0], [2.0, 2.0, 0.6], [-0.4, 2.0, 0]], at: 400, dur: 1500 },
            { target: 'fn', do: 'blink', at: 1100, times: 2 },
            { target: 'v', do: 'tween', prop: 'color', from: 'butter', to: 'rose', at: 1100, dur: 300 },
            init('screen', 'lines', ['>>> int("hello")']),
            { target: 'screen', do: 'steps', prop: 'lines', values: [['>>> int("hello")', 'ValueError: invalid literal', "for int() with base 10: 'hello'"]], at: 2000, dur: 100 },
          ],
          duration: 4800,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Three types and the bridges between them',
      body: [
        'Every value carries its type. The type decides what operators do with it, and conversion functions build a value of a different type from it.',
      ],
      blocks: [
        { type: 'checklist', items: ['`int`, `float`, `str` are the basic types', '`type(x)` shows the type of `x`', '`+` adds numbers but joins strings', '`int()`, `float()`, `str()` convert', 'Impossible conversions raise `ValueError`'] },
      ],
      scene: {
        items: [
          strBox('s', [0.0, 0.0], "'7'"),
          intBox('i', [5.0, 0.0], '7'),
          floatBox('f', [2.5, 4.0], '7.0'),
          { id: 'l1', type: 'arrow', from: [1.2, -0.7], to: [3.9, -0.7], label: 'int()', color: 'lilac' },
          { id: 'l2', type: 'arrow', from: [3.9, 0.7], to: [1.2, 0.7], label: 'str()', color: 'lilac' },
          { id: 'l3', type: 'arrow', from: [4.8, 1.0], to: [3.2, 3.1], label: 'float()', color: 'lilac' },
        ],
        timeline: {
          tracks: [
            { target: 's', do: 'pulse', at: 300 },
            { target: 'i', do: 'pulse', at: 1300 },
            { target: 'f', do: 'pulse', at: 2300 },
          ],
          duration: 4000,
        },
      },
    },
  ],
};

/* ═════════════════════════════ 6. printing-values ═════════════════════════════ */

const S = (v) => ({ v, color: 'butter' });

const printingValues = {
  id: 'printing-values',
  title: 'Combining Values & f-strings',
  summary: 'Three ways to build a line of output from several values: joining strings with +, passing several arguments to print, and f-strings.',
  minutes: 8,
  learn: [
    'Join strings with +',
    'Why str + int is a TypeError',
    'Pass several values to print with commas',
    'Fill in values with f-strings',
  ],
  steps: [
    {
      short: 'Join',
      kind: 'concept',
      title: '+ joins strings into a new string',
      learn: 0,
      body: [
        'When both operands are strings, `+` **concatenates** them: it builds a brand-new string with the characters of the first followed by those of the second.',
        'Spaces are characters too. If you want one between the words, you must put it in a string yourself.',
      ],
      blocks: [
        { type: 'code', code: 'name = "Ada"\nprint("Hi, " + name + "!")' },
        { type: 'output', text: 'Hi, Ada!' },
      ],
      scene: {
        items: [
          { id: 'a', type: 'cells', at: [-0.6, 1.0], values: ['H', 'i', ',', '␣'].map(S), indices: false, label: 'three parts', labelSide: 'left' },
          { id: 'b', type: 'cells', at: [3.4, 1.0], values: ['A', 'd', 'a'].map(S), indices: false },
          { id: 'c', type: 'cells', at: [6.2, 1.0], values: ['!'].map(S), indices: false },
          { id: 'r', type: 'cells', at: [3.4, 4.0], values: ['H', 'i', ',', '␣', 'A', 'd', 'a', '!'].map(S), indices: false, reveal: 0, label: 'one new string', labelSide: 'left' },
        ],
        focus: ['a', 'b', 'c', 'r'],
        timeline: {
          tracks: [
            { target: 'a', do: 'pulse', at: 300 },
            { target: 'r', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 400, dur: 900, ease: 'linear' },
            { target: 'b', do: 'pulse', at: 1400 },
            { target: 'r', do: 'tween', prop: 'reveal', from: 4, to: 7, at: 1500, dur: 700, ease: 'linear' },
            { target: 'c', do: 'pulse', at: 2300 },
            { target: 'r', do: 'tween', prop: 'reveal', from: 7, to: 8, at: 2400, dur: 300, ease: 'linear' },
          ],
          duration: 4600,
        },
      },
    },
    {
      short: 'TypeError',
      kind: 'problem',
      title: 'A string and a number do not add',
      learn: 1,
      body: [
        '`"Age: " + 30` mixes a **str** and an **int**. Python refuses to guess whether you meant arithmetic or joining, and raises a **TypeError**.',
        'The fix is to say what you mean: convert the number with `str(30)` first, so both sides are strings.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> "Age: " + 30', 'TypeError: can only concatenate str (not "int") to str', '>>> "Age: " + str(30)', "'Age: 30'"] },
      ],
      scene: {
        items: [
          strBox('s', [-0.6, 1.6], "'Age: '", { w: 2.0 }),
          intBox('n', [3.0, 1.6], '30'),
          { id: 'plus', type: 'label', at: [1.3, 1.6, 0.35], text: '+', size: 26, weight: 800, anchor: 'middle', face: 'screen', mono: true },
          fnBox('fn', [3.0, 4.6], 'str()', { h: 0.8, d: 1.2 }),
          { id: 'b-no', type: 'bubble', at: [1.6, 1.6, 0.8], text: 'TypeError', tone: 'accent', offset: [0, -70], size: 13 },
        ],
        focus: ['s', 'n', 'plus'],
        timeline: {
          tracks: [
            { target: 'b-no', do: 'show', at: 400 },
            { target: 'n', do: 'blink', at: 400, times: 2 },
            { target: 'b-no', do: 'hide', at: 2000 },
            { target: 'n', do: 'move', path: [[3.0, 1.6, 0], [3.0, 4.6, 0.9], [3.2, 1.6, 0]], at: 2200, dur: 1800 },
            { target: 'n', do: 'tween', prop: 'color', from: 'mint', to: 'butter', at: 3000, dur: 300 },
            { target: 'n', do: 'steps', prop: 'label', values: ['30', "'30'"], at: 2300, dur: 1400 },
            { target: 'n', do: 'steps', prop: 'sub', values: ['int', 'str'], at: 2300, dur: 1400 },
            { target: 'n', do: 'pulse', at: 4100 },
          ],
          duration: 5800,
        },
      },
    },
    {
      short: 'Commas',
      kind: 'how',
      title: 'print accepts several values',
      learn: 2,
      body: [
        'Give `print` several **arguments**, separated by commas. It converts each one to text itself and puts a **single space** between them.',
        'No `str()` is needed, and the values may be of any type.',
      ],
      blocks: [
        { type: 'code', code: 'name = "Ada"\nage = 36\nprint(name, "is", age)' },
        { type: 'output', text: 'Ada is 36' },
      ],
      scene: {
        items: [
          strBox('a1', [-0.4, 2.6], "'Ada'"),
          strBox('a2', [1.8, 2.6], "'is'"),
          intBox('a3', [4.0, 2.6], '36'),
          { id: 'fn', type: 'box', at: [7.0, 2.6], w: 1.8, d: 1.8, h: 1, color: 'lilac', label: 'print', title: 'function' },
          screen(['>>> print(name, "is", age)'], { at: [5.6, -1.6], w: 6.2, rows: 3, title: 'Python shell' }),
        ],
        links: [{ id: 'l-out', from: 'fn', to: 'screen', kind: 'pipe', route: 'yx', arrow: true }],
        focus: ['a1', 'a2', 'a3', 'fn', 'screen'],
        timeline: {
          tracks: [
            { target: 'a1', do: 'move', path: [[-0.4, 2.6, 0], [7.0, 2.6, 1.0]], at: 300, dur: 1100 },
            { target: 'a1', do: 'hide', at: 1400, dur: 200 },
            { target: 'a2', do: 'move', path: [[1.8, 2.6, 0], [7.0, 2.6, 1.0]], at: 700, dur: 1000 },
            { target: 'a2', do: 'hide', at: 1700, dur: 200 },
            { target: 'a3', do: 'move', path: [[4.0, 2.6, 0], [7.0, 2.6, 1.0]], at: 1100, dur: 900 },
            { target: 'a3', do: 'hide', at: 2000, dur: 200 },
            { target: 'fn', do: 'pulse', at: 2100 },
            { target: 'screen', do: 'type', text: 'Ada is 36', at: 2400, dur: 900 },
          ],
          duration: 5000,
        },
      },
    },
    {
      short: 'f-strings',
      kind: 'concept',
      title: 'f-strings fill in the blanks',
      learn: 3,
      body: [
        'Put an `f` before the opening quote and you get an **f-string**: a template. Each `{name}` inside is a blank that Python fills with the value of that name.',
        'The result is one ordinary string, so the spacing is exactly what you wrote.',
      ],
      blocks: [
        { type: 'code', code: 'name = "Ada"\nage = 36\nprint(f"{name} is {age} years old")' },
        { type: 'output', text: 'Ada is 36 years old' },
      ],
      scene: {
        items: [
          {
            id: 'tpl', type: 'cells', at: [3.4, 0.6], indices: false, fontSize: 14, highlight: [0, 2],
            values: [{ v: '{name}', color: 'sky' }, S(' is '), { v: '{age}', color: 'sky' }, S(' years old')],
          },
          floor('f-tpl', [-0.6, 0.6], 'template'),
          strBox('o1', [1.0, 4.0], "'Ada'"),
          intBox('o2', [5.0, 4.6], '36'),
          { id: 'n1', type: 'tag', at: [-0.6, 4.6], name: 'name', to: 'o1' },
          { id: 'n2', type: 'tag', at: [3.4, 5.8], name: 'age', to: 'o2' },
        ],
        focus: ['tpl'],
        timeline: {
          tracks: [
            { target: 'o1', do: 'pulse', at: 600 },
            {
              target: 'tpl', do: 'steps', prop: 'values', at: 300, dur: 3000,
              values: [
                [{ v: '{name}', color: 'sky' }, S(' is '), { v: '{age}', color: 'sky' }, S(' years old')],
                [S('Ada'), S(' is '), { v: '{age}', color: 'sky' }, S(' years old')],
                [S('Ada'), S(' is '), S('36'), S(' years old')],
              ],
            },
            { target: 'tpl', do: 'steps', prop: 'highlight', values: [[0], [0], [2]], at: 300, dur: 3000 },
            { target: 'o2', do: 'pulse', at: 2300 },
            { target: 'tpl', do: 'steps', prop: 'highlight', values: [[]], at: 3600, dur: 100 },
            { target: 'f-tpl', do: 'steps', prop: 'text', values: ['template', 'result'], at: 300, dur: 6600 },
          ],
          duration: 5400,
        },
      },
    },
    {
      short: 'Expressions',
      kind: 'example',
      title: 'Any expression can go in the braces',
      learn: 3,
      body: [
        'The braces of an f-string can hold a whole **expression**, not just a name. Python evaluates it and inserts the value.',
        'This makes f-strings the clearest way to show a calculation together with its result.',
      ],
      blocks: [
        { type: 'code', code: 'x = 7\ny = 5\nprint(f"{x} + {y} = {x + y}")' },
        { type: 'output', text: '7 + 5 = 12' },
      ],
      scene: {
        items: [
          code(['x = 7', 'y = 5', 'print(f"{x} + {y} = {x + y}")'], { highlight: 3 }),
          screen([RUN], { at: [8.6, -2.4] }),
          {
            id: 'tpl', type: 'cells', at: [3.6, 2.4], indices: false, fontSize: 14,
            values: [{ v: '{x}', color: 'sky' }, S(' + '), { v: '{y}', color: 'sky' }, S(' = '), { v: '{x + y}', color: 'sky' }],
          },
        ],
        focus: ['tpl'],
        timeline: {
          tracks: [
            {
              target: 'tpl', do: 'steps', prop: 'values', at: 300, dur: 4000,
              values: [
                [{ v: '{x}', color: 'sky' }, S(' + '), { v: '{y}', color: 'sky' }, S(' = '), { v: '{x + y}', color: 'sky' }],
                [S('7'), S(' + '), S('5'), S(' = '), { v: '{x + y}', color: 'sky' }],
                [S('7'), S(' + '), S('5'), S(' = '), { v: '{7 + 5}', color: 'mint' }],
                [S('7'), S(' + '), S('5'), S(' = '), S('12')],
              ],
            },
            { target: 'tpl', do: 'steps', prop: 'highlight', values: [[], [0, 2], [4], [4]], at: 300, dur: 4000 },
            init('screen', 'lines', [RUN]),
            { target: 'screen', do: 'steps', prop: 'lines', values: [[RUN, '7 + 5 = 12']], at: 4500, dur: 100 },
          ],
          duration: 6000,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Three ways to build a line',
      body: [
        'All three produce the same output. Reach for f-strings first: they are short, they handle any type, and the spacing is visible in the code.',
      ],
      blocks: [
        { type: 'table', head: ['Way', 'Code'], rows: [['`+`', '`print(name + " is " + str(age))`'], ['commas', '`print(name, "is", age)`'], ['f-string', '`print(f"{name} is {age}")`']] },
      ],
      scene: {
        items: [
          code(['print(name + " is " + str(age))', 'print(name, "is", age)', 'print(f"{name} is {age}")'], { title: 'three ways' }),
          screen([RUN, 'Ada is 36', 'Ada is 36', 'Ada is 36'], { rows: 4, reveal: 1 }),
        ],
        links: [{ id: 'k', from: 'code', to: 'screen', kind: 'flow', arrow: true }],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 300, dur: 2700 },
            { target: 'screen', do: 'steps', prop: 'reveal', values: [2, 3, 4], at: 300, dur: 2700 },
          ],
          duration: 4600,
        },
      },
    },
  ],
};

/* ═════════════════════════════ 7. floats ═════════════════════════════ */

const BITS = ['0', '0', '0', '1', '1', '0', '0', '1', '1', '0', '0', '1', '1', '0', '0', '1', '1'];

const floats = {
  id: 'floats',
  title: 'Floating Point Numbers',
  summary: 'Floats store decimals in binary, with a fixed number of digits. Most decimals cannot be stored exactly, which is why 0.1 + 0.2 prints a surprising result.',
  minutes: 9,
  learn: [
    'Floats are numbers with a decimal point',
    'Floats are stored as binary fractions',
    'Why 0.1 + 0.2 is not exactly 0.3',
    'Using round() and :.2f for display',
  ],
  steps: [
    {
      short: 'Floats',
      kind: 'concept',
      title: 'Numbers with a decimal point',
      learn: 0,
      body: [
        'A **float** is a number written with a decimal point, such as `2.5` or `-1.25`. Floats work with all the arithmetic operators you know.',
        'Mixing an int with a float gives a float, and `/` always gives a float.',
      ],
      blocks: [
        { type: 'code', code: 'a = 2.5\nb = -1.25\nc = 3.62\nprint((a + b + c) / 3)' },
        { type: 'output', text: '1.6233333333333333' },
      ],
      scene: {
        items: [
          floatBox('f1', [0.0, 1.6], '2.5'),
          floatBox('f2', [2.2, 1.6], '-1.25'),
          floatBox('f3', [4.4, 1.6], '3.62'),
          floatBox('avg', [2.2, 5.2], '1.6233…', { w: 2.2 }),
          { id: 'b-avg', type: 'label', at: [2.2, 3.4], text: '(a + b + c) / 3', mono: true, size: 14, anchor: 'middle' },
        ],
        focus: ['avg'],
        timeline: {
          tracks: [
            { target: 'f1', do: 'pulse', at: 300 },
            { target: 'f2', do: 'pulse', at: 600 },
            { target: 'f3', do: 'pulse', at: 900 },
            { target: 'avg', do: 'show', at: 1700 },
            { target: 'avg', do: 'steps', prop: 'label', values: ['4.87', '1.6233…'], at: 1700, dur: 2000 },
          ],
          duration: 4800,
        },
      },
    },
    {
      short: '0.1 + 0.2',
      kind: 'problem',
      title: '0.1 + 0.2 is not exactly 0.3',
      learn: 2,
      body: [
        'Ask Python for `0.1 + 0.2` and you get `0.30000000000000004`. This is not a bug in Python; every language that uses standard floats gives the same answer.',
        'The reason is how floats are **stored**. The next two steps open up the box.',
      ],
      blocks: [{ type: 'terminal', lines: ['>>> 0.1 + 0.2', '0.30000000000000004', '>>> 0.1 + 0.2 == 0.3', 'False'] }],
      scene: {
        items: [
          screen(['>>> 0.1 + 0.2'], { at: [4.0, -1.8], w: 5.4, rows: 3, title: 'Python shell' }),
          floatBox('f1', [0.6, 2.8], '0.1'),
          floatBox('f2', [3.2, 2.8], '0.2'),
          floatBox('avg', [6.4, 2.8], '0.3?', { w: 2.0 }),
        ],
        focus: ['screen', 'avg'],
        timeline: {
          tracks: [
            { target: 'avg', do: 'steps', prop: 'label', values: ['0.3?', '0.30000000000000004'], at: 600, dur: 2400 },
            { target: 'avg', do: 'tween', prop: 'w', from: 2.0, to: 4.6, at: 1800, dur: 500 },
            { target: 'avg', do: 'steps', prop: 'labelSize', values: [16, 12], at: 1700, dur: 200 },
            { target: 'avg', do: 'move', path: [[6.4, 2.8, 0], [7.4, 2.8, 0]], at: 1800, dur: 500 },
            init('screen', 'lines', ['>>> 0.1 + 0.2']),
            { target: 'screen', do: 'steps', prop: 'lines', values: [['>>> 0.1 + 0.2', '0.30000000000000004']], at: 1800, dur: 100 },
            { target: 'avg', do: 'pulse', at: 2500 },
          ],
          duration: 4800,
        },
      },
    },
    {
      short: 'Like 1/3',
      kind: 'how',
      title: 'Some fractions never end',
      learn: 1,
      body: [
        'In decimal, `1/3` is `0.3333…` — the 3s never stop. With a limited number of digits you must **cut it off**, so what you store is a little less than one third.',
        'Computers count in **binary** (base 2). In binary, one tenth has the same problem: `0.1` becomes an endless repeating pattern.',
      ],
      blocks: [
        { type: 'table', head: ['Value', 'Decimal', 'Binary'], rows: [['1/2', '0.5', '0.1'], ['1/4', '0.25', '0.01'], ['1/3', '0.3333…', '0.010101…'], ['1/10', '0.1', '0.000110011…']] },
      ],
      scene: {
        items: [
          { id: 'dec', type: 'cells', at: [3.0, 0.2], values: ['0.', '3', '3', '3', '3', '3', '3', '3', '…'].map(N), indices: false, fontSize: 14, cellW: 0.62, reveal: 0, label: '1/3 in decimal', labelSide: 'left' },
          {
            id: 'bin', type: 'cells', at: [4.0, 3.4], indices: false, fontSize: 14, cellW: 0.52, reveal: 0, label: '0.1 in binary', labelSide: 'left',
            values: [N('0.'), ...BITS.map((b, i) => ({ v: b, color: i >= 3 && (i - 3) % 4 < 2 ? 'accent' : 'sky' })), N('…')],
          },
        ],
        focus: ['dec', 'bin'],
        timeline: {
          tracks: [
            { target: 'dec', do: 'tween', prop: 'reveal', from: 0, to: 9, at: 200, dur: 1800, ease: 'linear' },
            { target: 'bin', do: 'tween', prop: 'reveal', from: 0, to: 19, at: 2200, dur: 3000, ease: 'linear' },
          ],
          duration: 6600,
        },
      },
    },
    {
      short: 'Rounded',
      kind: 'how',
      title: 'Each float is the nearest one available',
      learn: [1, 2],
      body: [
        'A float has room for roughly **15–17 significant digits**. Python stores the closest binary fraction it can, so `0.1` is really a hair **above** one tenth.',
        'Adding two slightly-off values gives a slightly-off sum. It lands on a different float than the one closest to `0.3`, so the two compare unequal.',
      ],
      blocks: [
        { type: 'table', head: ['You write', 'Python actually stores'], rows: [['`0.1`', '`0.1000000000000000055511…`'], ['`0.2`', '`0.2000000000000000111022…`'], ['`0.3`', '`0.2999999999999999888977…`'], ['`0.1 + 0.2`', '`0.3000000000000000444089…`']] },
        { type: 'callout', tone: 'tip', text: 'See it yourself: `from decimal import Decimal` then `Decimal(0.1)` prints the exact stored value.' },
      ],
      scene: {
        items: [
          { id: 'ruler', type: 'slab', at: [3.0, 2.0], w: 9.0, d: 0.6, h: 0.15, color: 'paper' },
          { id: 'tick', type: 'box', at: [3.0, 2.0, 0.15], w: 0.12, d: 0.9, h: 0.5, color: 'gray', title: 'exact 0.3' },
          floatBox('lo', [0.2, 4.2], '0.29999999999999998…', { w: 4.4, labelSize: 11, sub: '0.3' }),
          floatBox('hi', [5.8, 4.2], '0.30000000000000004…', { w: 4.4, labelSize: 11, sub: '0.1+0.2' }),
          { id: 'm1', type: 'chip', at: [1.4, 2.0, 0.2], text: '●', color: 'sky', size: 'sm' },
          { id: 'm2', type: 'chip', at: [5.2, 2.0, 0.2], text: '●', color: 'accent', size: 'sm' },
        ],
        links: [
          { id: 'k1', from: 'm1', to: 'lo', kind: 'dashed' },
          { id: 'k2', from: 'm2', to: 'hi', kind: 'dashed' },
        ],
        focus: ['lo', 'hi', 'tick'],
        timeline: {
          tracks: [
            { target: 'lo', do: 'pulse', at: 400 },
            { target: 'm2', do: 'show', at: 1600 },
            { target: 'hi', do: 'show', at: 1900 },
            { target: 'm2', do: 'pulse', at: 2600 },
          ],
          duration: 4600,
        },
      },
    },
    {
      short: 'round()',
      kind: 'how',
      title: 'Round when you show a float',
      learn: 3,
      body: [
        'The tiny error almost never matters for calculations, but it looks odd in output. Round when you **display** a result.',
        '`round(x, 2)` gives a new float with two decimals. In an f-string, `{x:.2f}` formats the number with exactly two decimals.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> x = 0.1 + 0.2', '>>> round(x, 2)', '0.3', '>>> f"{x:.2f}"', "'0.30'"] },
        { type: 'callout', tone: 'warn', text: 'Never test floats with `==`. Compare them after rounding, or check that the difference is very small.' },
      ],
      scene: {
        items: [
          floatBox('v', [-0.8, 2.2], '0.30000000000000004', { w: 4.4, labelSize: 11 }),
          fnBox('fn', [3.6, 2.2], 'round(x, 2)', { w: 2.2, labelSize: 13 }),
          floatBox('out', [7.2, 2.2], '0.3', {}),
          { id: 'fs', type: 'chip', at: [3.6, 5.0, 0], text: 'f"{x:.2f}"  →  \'0.30\'', color: 'butter' },
        ],
        links: [{ id: 'k', from: 'v', to: 'fn', kind: 'flow', arrow: true }, { id: 'k2', from: 'fn', to: 'out', kind: 'flow', arrow: true }],
        focus: ['fn', 'out', 'fs'],
        timeline: {
          tracks: [
            { target: 'v', do: 'pulse', at: 300 },
            { target: 'fn', do: 'pulse', at: 1000 },
            { target: 'out', do: 'show', at: 1600 },
            { target: 'fs', do: 'show', at: 2800 },
          ],
          duration: 4800,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Floats are close, not exact',
      body: [
        'Floats are fast and good enough for measurements, but they store the **nearest binary fraction**, not the exact decimal. Expect tiny errors, and round for display.',
      ],
      blocks: [
        { type: 'checklist', items: ['A float has a decimal point', 'It is stored in binary with limited digits', '`0.1 + 0.2` gives `0.30000000000000004`', 'Use `round()` or `:.2f` to display', 'Do not compare floats with `==`'] },
      ],
      scene: {
        items: [
          floatBox('f1', [0.0, 1.6], '0.1'),
          floatBox('f2', [2.4, 1.6], '0.2'),
          floatBox('avg', [5.8, 1.6], '0.30000000000000004', { w: 4.4, labelSize: 11 }),
          floatBox('out', [5.8, 5.4], '0.3'),
          { id: 'a', type: 'arrow', from: [5.8, 2.6], to: [5.8, 4.5], color: 'lilac' },
          floor('f-r', [6.4, 3.6], 'round(x, 2)', { anchor: 'start', face: 'screen', color: 'lilac', upper: false }),
        ],
        timeline: {
          tracks: [
            { target: 'avg', do: 'pulse', at: 400 },
            { target: 'out', do: 'pulse', at: 1600 },
          ],
          duration: 3600,
        },
      },
    },
  ],
};

/* ═════════════════════════════ 8. if-statements ═════════════════════════════ */

// A flowchart laid out in SCREEN cells (X → right, Y ↓ down), converted to iso floor coordinates:
// the decision diamond, the block on its True side, and the line after the if where both paths meet.
const SC = (X, Y, z = 0) => [(X / 0.8660254 + 2 * Y) / 2, (2 * Y - X / 0.8660254) / 2, z];
const IF_SRC = (age) => [`age = ${age}`, 'if age >= 18:', '    print("Adult")', 'print("Done")'];
const IF_RUN = '$ python3 adult.py';
const FZ = 0.4; // diamond centre height = row height of a one-row block
const FA = 1.85; // diamond half width (cells)
const FB = 0.9; // diamond half height
const FX = FA + 1.4; // just past the True / False pills
const BX = 5.9; // the block
const BW = 3.4; // block width
const RX = BX + BW / 2 + 0.7; // rail back to the main line
const DY = 3.0; // the line after the if
const DX = 2.6; // its x
const flowItems = () => [
  { id: 'dec', type: 'diamond', at: SC(0, 0), h: FZ, text: 'age >= 18', yes: 'True', no: 'False' },
  { id: 'blk', type: 'grid', at: SC(BX, 0), title: 'the block', color: 'peach', rows: [['print("Adult")']], colW: [BW] },
  { id: 'done', type: 'grid', at: SC(DX, DY), title: 'after the if', color: 'sand', rows: [['print("Done")']], colW: [3.0] },
];
const flowLinks = () => [
  { id: 'l-yes', from: SC(FX, 0, FZ), to: { id: 'blk', row: 0, side: 'left' }, arrow: true },
  { id: 'l-back', from: { id: 'blk', row: 0 }, to: { id: 'done', row: 0 }, via: [SC(RX, 0, FZ), SC(RX, DY, FZ)], arrow: true },
  { id: 'l-no', from: SC(-FX, 0, FZ), to: { id: 'done', row: 0, side: 'left' }, via: [SC(-FX, DY, FZ)], arrow: true },
];
const TOK0 = SC(0, -FB - 1.5, FZ);
const TOP = SC(0, -FB - 0.45, FZ);
const YES_PATH = [TOK0, TOP, SC(FX, 0, FZ), SC(BX - BW / 2 - 0.5, 0, FZ), SC(BX, 0, FZ + 1.4), SC(RX, 0, FZ), SC(RX, DY, FZ), SC(DX + 3.0, DY, FZ)];
const NO_PATH = [TOK0, TOP, SC(-FX, 0, FZ), SC(-FX, DY, FZ), SC(DX - 3.0, DY, FZ)];
const ifCode = (age, extra = {}) => ({ id: 'code', type: 'code', at: SC(RX + 3.2, -0.4), title: 'adult.py', lines: IF_SRC(age), ...extra });
const ifScreen = (lines, extra = {}) => ({ id: 'screen', type: 'screen', at: SC(RX + 3.2, 3.6), w: 4.4, rows: 3, lines, title: 'Terminal', ...extra });

const ifStatements = {
  id: 'if-statements',
  title: 'Conditional Statements',
  summary: 'An if statement lets a program choose. A condition is evaluated to True or False, and the indented block runs only when it is True.',
  minutes: 9,
  learn: [
    'Comparison operators produce True or False',
    'if runs its block only when the condition is True',
    'Indentation decides which lines are in the block',
    'Common mistakes: = instead of ==, missing colon',
  ],
  steps: [
    {
      short: 'Choose',
      kind: 'concept',
      title: 'An if statement is a fork in the road',
      learn: 1,
      body: [
        'So far every line ran, top to bottom. An **if statement** adds a fork: Python checks a **condition**, and only if it holds does it run the lines under the `if`.',
        'Either way, the program then continues with the next unindented line.',
      ],
      blocks: [{ type: 'code', title: 'adult.py', code: IF_SRC(20).join('\n') }],
      scene: {
        items: [
          ...flowItems(),
          { id: 'tok', type: 'chip', at: TOK0, text: 'age = 20', color: 'sky', size: 'sm' },
          { id: 'tok2', type: 'chip', at: TOK0, text: 'age = 15', color: 'sky', size: 'sm' },
        ],
        links: flowLinks(),
        focus: ['dec', 'blk', 'done', 'tok', 'tok2'],
        timeline: {
          tracks: [
            { target: 'tok', do: 'show', at: 100 },
            { target: 'tok', do: 'move', path: YES_PATH, at: 300, dur: 4000, ease: 'linear' },
            { target: 'dec', do: 'pulse', at: 700 },
            { target: 'dec', do: 'set', prop: 'state', value: true, at: 900 },
            { target: 'blk', do: 'pulse', at: 2200 },
            { target: 'tok2', do: 'show', at: 4600 },
            { target: 'dec', do: 'set', prop: 'state', value: null, at: 4600 },
            { target: 'tok2', do: 'move', path: NO_PATH, at: 4800, dur: 2600, ease: 'linear' },
            { target: 'dec', do: 'pulse', at: 5200 },
            { target: 'dec', do: 'set', prop: 'state', value: false, at: 5400 },
          ],
          duration: 8600,
        },
      },
    },
    {
      short: 'Compare',
      kind: 'how',
      title: 'A comparison gives True or False',
      learn: 0,
      body: [
        'A **comparison** is an expression whose value is either `True` or `False`. These two values form the type **bool** (Boolean).',
        'Note the double `==` for "is equal to". A single `=` is assignment, which is something else entirely.',
      ],
      blocks: [
        { type: 'table', head: ['Operator', 'Meaning', 'Example', 'Value'], rows: [['`==`', 'equal to', '`5 == 5`', '`True`'], ['`!=`', 'not equal to', '`5 != 5`', '`False`'], ['`>`', 'greater than', '`7 > 3`', '`True`'], ['`>=`', 'greater or equal', '`3 >= 4`', '`False`'], ['`<`', 'less than', '`2 < 9`', '`True`'], ['`<=`', 'less or equal', '`9 <= 9`', '`True`']] },
      ],
      scene: {
        items: [
          { id: 'lhs', type: 'chip', at: [0.6, 1.6, 0], text: '5 == 5', color: 'paper', size: 'lg' },
          { id: 'eq', type: 'arrow', from: [2.0, 1.6], to: [3.6, 1.6], color: 'gray' },
          { id: 'res', type: 'box', at: [4.8, 1.6], w: 1.8, d: 1.4, h: 0.8, color: 'mint', label: 'True', sub: 'bool', labelSize: 18 },
        ],
        focus: ['lhs', 'res'],
        timeline: {
          tracks: [
            { target: 'lhs', do: 'steps', prop: 'text', values: ['5 == 5', '5 != 5', '7 > 3', '3 >= 4', '2 < 9', '9 <= 9'], at: 0, dur: 7200 },
            { target: 'res', do: 'steps', prop: 'label', values: ['True', 'False', 'True', 'False', 'True', 'True'], at: 0, dur: 7200 },
            { target: 'res', do: 'tween', prop: 'color', from: 'mint', to: 'rose', at: 1700, dur: 300 }, { target: 'res', do: 'tween', prop: 'color', from: 'rose', to: 'mint', at: 2900, dur: 300 }, { target: 'res', do: 'tween', prop: 'color', from: 'mint', to: 'rose', at: 4100, dur: 300 }, { target: 'res', do: 'tween', prop: 'color', from: 'rose', to: 'mint', at: 5300, dur: 300 },
          ],
          duration: 8000,
        },
      },
    },
    {
      short: 'True path',
      kind: 'example',
      title: 'True: the block runs',
      learn: 1,
      body: [
        'With `age = 20`, the condition `age >= 18` evaluates to `True`. Python enters the **block** and runs `print("Adult")`.',
        'After the block, it carries on with `print("Done")`.',
      ],
      blocks: [{ type: 'terminal', lines: ['Adult', 'Done'] }],
      scene: {
        items: [
          ...flowItems(),
          ifCode(20, { highlight: 1 }),
          ifScreen([IF_RUN]),
          { id: 'tok', type: 'chip', at: TOK0, text: 'age = 20', color: 'sky', size: 'sm' },
        ],
        links: flowLinks(),
        focus: ['tok', 'dec', 'blk', 'done', 'code', 'screen'],
        timeline: {
          tracks: [
            { target: 'tok', do: 'move', path: YES_PATH, at: 300, dur: 5000, ease: 'linear' },
            { target: 'tok', do: 'steps', prop: 'text', values: ['age = 20', 'True', 'Adult', 'Done'], at: 300, dur: 5600 },
            { target: 'dec', do: 'set', prop: 'state', value: true, at: 1700 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4], at: 300, dur: 5600 },
            { target: 'screen', do: 'steps', prop: 'lines', values: [[IF_RUN], [IF_RUN], [IF_RUN, 'Adult'], [IF_RUN, 'Adult', 'Done']], at: 300, dur: 5600 },
            { target: 'blk', do: 'steps', prop: 'highlight', values: [[], 0, []], at: 3100, dur: 2800 },
            { target: 'blk', do: 'pulse', at: 3100 },
            { target: 'done', do: 'set', prop: 'highlight', value: 0, at: 4500 },
          ],
          duration: 7200,
        },
      },
    },
    {
      short: 'False path',
      kind: 'example',
      title: 'False: the block is skipped',
      learn: 1,
      body: [
        'Now `age = 15`. The condition evaluates to `False`, so Python **skips** the whole indented block and jumps straight to the next unindented line.',
        'Nothing is printed for the block — only `Done`.',
      ],
      blocks: [{ type: 'terminal', lines: ['Done'] }],
      scene: {
        items: [
          ...flowItems(),
          ifCode(15, { highlight: 1 }),
          ifScreen([IF_RUN]),
          { id: 'tok', type: 'chip', at: TOK0, text: 'age = 15', color: 'sky', size: 'sm' },
        ],
        links: flowLinks(),
        focus: ['tok', 'dec', 'done', 'code', 'screen'],
        timeline: {
          tracks: [
            { target: 'tok', do: 'move', path: NO_PATH, at: 300, dur: 3600, ease: 'linear' },
            { target: 'tok', do: 'steps', prop: 'text', values: ['age = 15', 'False', 'Done'], at: 300, dur: 4200 },
            { target: 'dec', do: 'set', prop: 'state', value: false, at: 1700 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 4], at: 300, dur: 4200 },
            { target: 'screen', do: 'steps', prop: 'lines', values: [[IF_RUN], [IF_RUN], [IF_RUN, 'Done']], at: 300, dur: 4200 },
            { target: 'blk', do: 'tween', prop: 'opacity', from: 1, to: 0.35, at: 1800, dur: 500 },
            { target: 'done', do: 'set', prop: 'highlight', value: 0, at: 3100 },
          ],
          duration: 6000,
        },
      },
    },
    {
      short: 'Indentation',
      kind: 'concept',
      title: 'Indentation marks the block',
      learn: 2,
      body: [
        'The `if` line ends with a **colon**. The lines that belong to it are **indented** — by convention four spaces. The block ends at the first line that is not indented.',
        'In Python, indentation is not decoration: it **is** the structure. Moving one line left or right changes what the program does.',
      ],
      blocks: [
        { type: 'code', code: 'if age >= 18:\n    print("Adult")\n    print("You may vote")\nprint("Done")', highlight: [2, 3] },
        { type: 'callout', tone: 'warn', text: 'Forget to indent and Python stops with `IndentationError: expected an indented block after \'if\' statement`.' },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [2.2, -1.0], title: 'adult.py', lines: ['if age >= 18:', '    print("Adult")', '    print("You may vote")', 'print("Done")'], highlight: 0, fontSize: 14, lineH: 0.6 },
          { id: 'b-blk', type: 'bubble', at: [4.02, -2.65, 1.3], text: 'the block', tone: 'accent', offset: [70, 10], size: 13 },
          { id: 'b-colon', type: 'bubble', at: [3.04, -1.67, 2.2], text: 'colon starts a block', offset: [80, -50], size: 13 },
          { id: 'b-ind', type: 'bubble', at: [1.36, 0.01, 1.4], text: '4 spaces', offset: [-40, 70], size: 13 },
        ],
        focus: ['code'],
        timeline: {
          tracks: [
            { target: 'b-colon', do: 'show', at: 300 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [[1], [2, 3], [4], [2, 3]], at: 300, dur: 4800 },
            { target: 'b-blk', do: 'show', at: 1500 },
          ],
          duration: 6000,
        },
      },
    },
    {
      short: 'Mistakes',
      kind: 'problem',
      title: 'Two classic slips: = and the colon',
      learn: 3,
      body: [
        'Writing `if age = 18:` uses **assignment** where a **comparison** is needed. Python stops with a SyntaxError and even suggests `==`.',
        'Leaving out the colon at the end of the `if` line is the other common slip.',
      ],
      blocks: [
        { type: 'terminal', lines: ['>>> if age = 18:', "SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?", '>>> if age == 18', "SyntaxError: expected ':'"] },
      ],
      scene: {
        items: [
          { id: 'code', type: 'code', at: [1.6, -2.4], title: 'adult.py', lines: ['if age = 18:', '    print("Adult")'], highlight: 1 },
          screen(['$ python3 adult.py'], { at: [9.6, -2.2], w: 6.6, rows: 4 }),
          { id: 'fix', type: 'code', at: [5.0, 1.6], title: 'fixed', lines: ['if age == 18:', '    print("Adult")'], highlight: 1 },
          { id: 'b-fix', type: 'bubble', at: [5.0, 1.6, 1.0], to: { id: 'fix', line: 1 }, text: '== compares', offset: [-100, 60], size: 13, tone: 'accent' },
        ],
        focus: ['code', 'screen', 'fix'],
        timeline: {
          tracks: [
            { target: 'code', do: 'blink', at: 300, times: 2 },
            init('screen', 'lines', ['$ python3 adult.py']),
            { target: 'screen', do: 'steps', prop: 'lines', values: [['$ python3 adult.py', 'SyntaxError: invalid syntax.', "Maybe you meant '==' or ':='", "instead of '='?"]], at: 1200, dur: 100 },
            { target: 'fix', do: 'show', at: 2600 },
            { target: 'b-fix', do: 'show', at: 3000 },
          ],
          duration: 5200,
        },
      },
    },
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Conditions choose the path',
      body: [
        'A comparison produces `True` or `False`. An `if` statement runs its indented block only when its condition is `True`; either way the program continues after the block.',
      ],
      blocks: [
        { type: 'checklist', items: ['`== != < > <= >=` give a bool', '`if condition:` — colon, then an indented block', 'True → block runs; False → block skipped', '`=` assigns, `==` compares'] },
      ],
      scene: {
        items: [
          ...flowItems(),
          { id: 'tok', type: 'chip', at: TOK0, text: 'age = 20', color: 'sky', size: 'sm' },
          { id: 'tok2', type: 'chip', at: TOK0, text: 'age = 15', color: 'peach', size: 'sm' },
        ],
        links: flowLinks(),
        timeline: {
          tracks: [
            { target: 'tok', do: 'move', path: YES_PATH, at: 200, dur: 4400, ease: 'linear' },
            { target: 'tok2', do: 'move', path: NO_PATH, at: 1400, dur: 3200, ease: 'linear' },
            { target: 'done', do: 'pulse', at: 4600 },
          ],
          duration: 6000,
        },
      },
    },
  ],
};

export default {
  id: 'getting-started',
  number: 1,
  title: 'Getting Started',
  icon: 'play',
  summary: 'Your first programs: printing, input, variables and arithmetic.',
  source: 'MOOC.fi part 1',
  lessons: [firstProgram, arithmetic, input, variables, dataTypes, printingValues, floats, ifStatements],
};
