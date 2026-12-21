// Chapter 06 — Files & Errors
// Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE2.md.
// Adapted from MOOC.fi programming-26, part 6 (CC BY-NC-SA 4.0), rewritten. Lessons marked (new)
// in the curriculum go beyond the source; every detail was checked against CPython 3.12+.

/* ════════════════════════ shared vocabulary ════════════════════════
   A text file is drawn as a row of characters lying "on disk" (a zone).
   A file object is a peach box with a name tag; its position is a `pos` tag whose string points
   at a cell boundary (an `edge` anchor) of the row. Exceptions are rose pills; frames are stack layers. */

const NL = '\\n'; // how a newline character is printed on a cell / chip

// Characters of a small text file, one cell each; newlines are tinted.
const charCells = (text) => [...text].map((c) => (c === '\n' ? { v: NL, color: 'peach' } : c));

/* ════════════════════════ 1. reading-files ════════════════════════ */

const R_TEXT = 'Ada\nAlan\nGrace\n'; // 15 characters
const R_N = R_TEXT.length;
const R_CELLS = [...charCells(R_TEXT), { v: '', empty: true, index: 'end' }];
const R_X0 = 4.2; // centre of the character row
const R_Y = 2.2;
const R_W = 0.6; // cell width
const R_G = 0.1; // gap
const rX = (i) => R_X0 + (i - (R_CELLS.length - 1) / 2) * (R_W + R_G); // centre of cell i (i = R_N is the "end" slot)
// the position: a `pos` tag pinned just behind the row, its string on the boundary before cell i
const headAt = (i) => [rX(i - 0.5), R_Y - 1.1, 0];
const edgeAt = (i) => ({ id: 'chars', edge: i });

const rChars = (extra = {}) => ({ id: 'chars', type: 'cells', at: [R_X0, R_Y], values: R_CELLS, cellW: R_W, gap: R_G, color: 'butter', fontSize: 13, ...extra });
const rDisk = (extra = {}) => ({ id: 'disk', type: 'zone', at: [R_X0, R_Y + 0.35], w: 12.4, d: 2.3, color: 'gray', label: 'example.txt · on disk', ...extra });
const rHead = (i, extra = {}) => ({ id: 'head', type: 'tag', at: headAt(i), name: `pos ${i}`, to: edgeAt(i), color: 'accent', lift: 44, dim: false, ...extra });
const rFile = (extra = {}) => ({ id: 'fobj', type: 'box', at: [1.2, -1.4], w: 1.6, d: 1.3, h: 0.8, color: 'peach', label: 'file', sub: "'r'", title: 'file object', labelSize: 14, ...extra });
const rTag = (extra = {}) => ({ id: 'n-f', type: 'tag', at: [-1.2, -0.6], name: 'f', to: 'fobj', ...extra });
const rCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [-2.8, -4.6], title: 'read.py', lines, ...extra });
const rScreen = (lines, extra = {}) => ({ id: 'term', type: 'screen', at: [12.2, -1.0], w: 3.6, rows: 6, title: 'Output', lines, ...extra });
// the program's own names → values, as an upright namespace table
const rVars = (rows, extra = {}) => ({ id: 'vars', type: 'table', at: [5.0, -4.8], title: 'globals', color: 'sky', rows, minRows: 2, fontSize: 13, ...extra });
const headLink = { id: 'l-head', from: 'fobj', to: 'head', kind: 'dashed' };
// move the position from boundary a to boundary b: pin, string and number stay in sync
const headMove = (a, b, at, dur) => [
  { target: 'head', do: 'move', path: [headAt(a), headAt(b)], at, dur, ease: 'inOut' },
  { target: 'head', do: 'steps', prop: 'to', values: Array.from({ length: b - a + 1 }, (_, k) => edgeAt(a + k)), at, dur },
  { target: 'head', do: 'count', prop: 'name', from: a, to: b, format: 'pos {n}', at, dur },
];

const LINE_ENDS = [0, 4, 9, 15]; // the position after each readline()

const readingFiles = {
  id: 'reading-files',
  title: 'Reading Files',
  summary:
    'A text file is a row of characters on disk. open() gives you a file object that reads it from a moving position — all at once, or one line at a time.',
  minutes: 9,
  learn: [
    'A text file is characters, with \\n between lines',
    'open() returns a file object with a position',
    'read(), readline() and for line in f',
    'Strip newlines; reopen to read again; paths are relative',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Characters',
      kind: 'concept',
      title: 'A text file is a row of characters',
      learn: 0,
      body: [
        'A **text file** is a sequence of characters stored on disk. What looks like three lines is really one long row.',
        'Lines are separated by a special character, the **newline** `\\n`. It is a single character, just like `A` — you never see it, but it is there, and Python will hand it to you.',
      ],
      blocks: [
        { type: 'code', title: 'example.txt', code: 'Ada\nAlan\nGrace', runnable: false },
        { type: 'number', value: '15', caption: 'characters in the file: 12 letters and 3 newlines.' },
      ],
      scene: {
        items: [
          rDisk(),
          rChars({ highlight: [3, 8, 14] }),
          { id: 'doc', type: 'file', at: [-3.6, 2.4], name: 'example.txt', text: ['Ada', 'Alan', 'Grace'] },
          { id: 'b-nl', type: 'bubble', at: [rX(3), R_Y, 0.35], text: 'one character: \\n', offset: [-40, -80], size: 13 },
        ],
        links: [{ id: 'l-doc', from: 'doc', to: 'chars', kind: 'dashed' }],
        focus: ['chars'],
        timeline: {
          tracks: [
            { target: 'chars', do: 'tween', prop: 'reveal', from: 0, to: R_N + 1, at: 200, dur: 2200, ease: 'linear' },
            { target: 'chars', do: 'steps', prop: 'highlight', values: [-1, [3, 8, 14]], at: 200, dur: 5000 },
            { target: 'b-nl', do: 'show', at: 2800 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'open()',
      kind: 'how',
      title: 'open() gives you a file object',
      learn: 1,
      body: [
        '`open("example.txt")` asks the operating system for the file and returns a **file object**. Nothing is read yet.',
        'The file object remembers which file it is attached to, its **mode** (`"r"` for reading, the default) and a **position**: where the next read will start. It begins at 0.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> f = open("example.txt")', '>>> f', "<_io.TextIOWrapper name='example.txt' mode='r' encoding='UTF-8'>", '>>> f.tell()', '0'] },
        { type: 'callout', tone: 'info', text: '`f.tell()` reports the position. For plain ASCII text like this, it equals the number of characters read so far.' },
      ],
      scene: {
        items: [
          rCode(['f = open("example.txt")']),
          rDisk(),
          rChars(),
          rFile(),
          rTag(),
          rHead(0),
        ],
        links: [headLink],
        focus: ['fobj', 'head', 'n-f'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [0, 1], at: 0, dur: 800 },
            { target: 'fobj', do: 'show', at: 800 },
            { target: 'n-f', do: 'show', at: 1500 },
            { target: 'head', do: 'show', at: 2200 },
            { target: 'head', do: 'move', path: [[1.2, -0.4, 0], headAt(0)], at: 2200, dur: 900, ease: 'out' },
            { target: 'head', do: 'pulse', at: 3300 },
          ],
          duration: 5000,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'read()',
      kind: 'how',
      title: 'read() takes everything that is left',
      learn: 2,
      body: [
        '`f.read()` returns the characters from the position **to the end** as one string, and moves the position to the end.',
        'Call `read()` again and you get `""`, an **empty string**. That is how Python says *end of file*: there is nothing left after the position.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> f = open("example.txt")', '>>> f.read()', "'Ada\\nAlan\\nGrace\\n'", '>>> f.read()', "''", '>>> f.close()'] },
        { type: 'callout', tone: 'tip', text: 'When you are done, `f.close()` releases the file. The `with` statement does it for you — see *The with Statement*.' },
      ],
      scene: {
        items: [
          rCode(['f = open("example.txt")', 'text = f.read()', 'again = f.read()'], { highlight: 3 }),
          rDisk(),
          rChars({ span: { from: 0, to: R_N, label: 'f.read()' } }),
          rFile(),
          rTag(),
          rHead(R_N),
          rVars([['text', "'Ada\\nAlan\\nGrace\\n'"], ['again', "''"]], { highlight: 1 }),
        ],
        links: [headLink],
        focus: ['head', 'chars', 'vars'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 0, dur: 4500 },
            ...headMove(0, R_N, 1700, 1300),
            { target: 'chars', do: 'tween', prop: 'span', from: { from: 0, to: 1, label: 'f.read()' }, to: { from: 0, to: R_N, label: 'f.read()' }, at: 1700, dur: 1300 },
            { target: 'vars', do: 'steps', prop: 'rows', values: [[], [['text', "'Ada\\nAlan\\nGrace\\n'"]], [['text', "'Ada\\nAlan\\nGrace\\n'"], ['again', "''"]]], at: 0, dur: 4800 },
            { target: 'vars', do: 'steps', prop: 'highlight', values: [-1, 0, 1], at: 0, dur: 4800 },
            { target: 'head', do: 'pulse', at: 4000 },
          ],
          duration: 6000,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Line by line',
      kind: 'example',
      title: 'A for loop reads one line per turn',
      learn: 2,
      body: [
        '`f.readline()` reads up to **and including** the next `\\n`. A `for` loop over the file does the same thing on every turn, until the end.',
        'Notice what gets printed: a **blank line** after every name. Each `line` still ends in `\\n`, and `print` adds a newline of its own.',
      ],
      blocks: [
        { type: 'code', title: 'read.py', code: 'with open("example.txt") as f:\n    for line in f:\n        print(line)', runnable: false },
        { type: 'terminal', title: 'Output', lines: ['Ada', '', 'Alan', '', 'Grace', ''] },
      ],
      scene: {
        items: [
          rCode(['with open("example.txt") as f:', '    for line in f:', '        print(line)'], { highlight: 3 }),
          rDisk(),
          rChars({ span: { from: 9, to: 15, label: 'line' } }),
          rFile(),
          rTag(),
          rHead(R_N),
          rVars([['line', "'Grace\\n'"]], { highlight: 0 }),
          rScreen(['Ada', '', 'Alan', '', 'Grace', '']),
        ],
        links: [headLink],
        focus: ['head', 'chars', 'vars', 'term'],
        timeline: {
          tracks: [
            ...headMove(0, 4, 500, 700),
            ...headMove(4, 9, 2100, 700),
            ...headMove(9, 15, 3700, 700),
            { target: 'chars', do: 'steps', prop: 'span', values: [{ from: 0, to: 4, label: 'line' }, { from: 4, to: 9, label: 'line' }, { from: 9, to: 15, label: 'line' }], at: 500, dur: 4800 },
            { target: 'vars', do: 'steps', prop: 'rows', values: [[['line', "'Ada\\n'"]], [['line', "'Alan\\n'"]], [['line', "'Grace\\n'"]]], at: 500, dur: 4800 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['Ada', ''], ['Ada', '', 'Alan', ''], ['Ada', '', 'Alan', '', 'Grace', '']], at: 0, dur: 5600 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3, 2, 3, 2, 3], at: 500, dur: 4800 },
          ],
          duration: 7000,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'strip()',
      kind: 'problem',
      title: 'Strip the newline off each line',
      learn: 3,
      body: [
        'The trailing `\\n` causes the blank lines, and it also spoils comparisons: `"Ada\\n" == "Ada"` is `False`, and `len("Ada\\n")` is 4.',
        '`line.strip()` returns a copy without whitespace at **both ends** — spaces, tabs and newlines. Strip first, then work with the clean string.',
      ],
      blocks: [
        { type: 'code', title: 'read.py', code: 'with open("example.txt") as f:\n    for line in f:\n        name = line.strip()\n        print(name, len(name))', highlight: 3, runnable: false },
        { type: 'terminal', title: 'Output', lines: ['Ada 3', 'Alan 4', 'Grace 5'] },
      ],
      scene: {
        items: [
          { id: 'raw', type: 'cells', at: [0, 1.2], values: ['A', 'l', 'a', 'n', { v: NL, color: 'peach' }], cellW: R_W, gap: R_G, color: 'butter', label: 'line', indices: false },
          { id: 'strip', type: 'machine', at: [3.6, 1.2], w: 2, d: 2, h: 0.5, label: '.strip()', chipLabel: 'ws', labelSize: 13, busy: true },
          { id: 'clean', type: 'cells', at: [7.4, 1.2], values: ['A', 'l', 'a', 'n'], cellW: R_W, gap: R_G, color: 'butter', label: 'name', indices: false },
          { id: 'drop', type: 'chip', at: [3.6, 3.4, 0], text: NL, color: 'peach', size: 'sm' },
          rScreen(['Ada 3', 'Alan 4', 'Grace 5'], { at: [8.8, -2.6], rows: 4 }),
        ],
        links: [
          { id: 'l-in', from: 'raw', to: 'strip', kind: 'flow', arrow: true },
          { id: 'l-out', from: 'strip', to: 'clean', kind: 'flow', arrow: true },
        ],
        focus: ['raw', 'strip', 'clean', 'drop'],
        timeline: {
          tracks: [
            { target: 'raw', do: 'steps', prop: 'values', values: [['A', 'd', 'a', { v: NL, color: 'peach' }], ['A', 'l', 'a', 'n', { v: NL, color: 'peach' }], ['G', 'r', 'a', 'c', 'e', { v: NL, color: 'peach' }]], at: 0, dur: 6000 },
            { target: 'clean', do: 'steps', prop: 'values', values: [['A', 'd', 'a'], ['A', 'l', 'a', 'n'], ['G', 'r', 'a', 'c', 'e']], at: 900, dur: 6000 },
            { target: 'drop', do: 'move', path: [[3.6, 1.2, 0.9], [3.6, 3.4, 0]], at: 500, dur: 500, ease: 'in' },
            { target: 'drop', do: 'move', path: [[3.6, 1.2, 0.9], [3.6, 3.4, 0]], at: 2500, dur: 500, ease: 'in' },
            { target: 'drop', do: 'move', path: [[3.6, 1.2, 0.9], [3.6, 3.4, 0]], at: 4500, dur: 500, ease: 'in' },
            { target: 'term', do: 'steps', prop: 'lines', values: [['Ada 3'], ['Ada 3', 'Alan 4'], ['Ada 3', 'Alan 4', 'Grace 5']], at: 900, dur: 6000 },
          ],
          duration: 7200,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Used up',
      kind: 'problem',
      title: 'A file object is read only once',
      learn: 3,
      body: [
        'After the first loop the position sits at the **end**. A second loop over the same `f` asks for the next line, gets nothing, and ends at once — **no error**, just no output.',
        'Either open the file again, or read it once into a **list** and loop over the list as often as you like.',
      ],
      blocks: [
        { type: 'code', title: 'twice.py', code: 'with open("example.txt") as f:\n    for line in f:\n        print("first:", line.strip())\n    for line in f:\n        print("again:", line)  # never', highlight: 4, runnable: false },
        { type: 'code', title: 'Fix: keep the lines', code: 'with open("example.txt") as f:\n    names = f.read().splitlines()\n# [\'Ada\', \'Alan\', \'Grace\']', runnable: false },
      ],
      scene: {
        items: [
          rCode(['for line in f:', '    print("first:", line.strip())', 'for line in f:', '    print("again:", line.strip())'], { highlight: 3, marks: { 4: 'next' } }),
          rDisk(),
          rChars(),
          rFile(),
          rTag(),
          rHead(R_N),
          rScreen(['first: Ada', 'first: Alan', 'first: Grace'], { rows: 5 }),
          { id: 'b-end', type: 'bubble', at: [rX(R_N), R_Y - 1.0, 0.4], text: 'nothing after here', offset: [10, 75], size: 13, tone: 'accent' },
        ],
        links: [headLink],
        focus: ['head', 'term', 'code'],
        timeline: {
          tracks: [
            ...headMove(0, 4, 300, 500),
            ...headMove(4, 9, 1100, 500),
            ...headMove(9, 15, 1900, 500),
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['first: Ada'], ['first: Ada', 'first: Alan'], ['first: Ada', 'first: Alan', 'first: Grace']], at: 0, dur: 3200 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 1, 1, 3], at: 0, dur: 3600 },
            { target: 'head', do: 'blink', times: 2, at: 3700, dur: 700 },
            { target: 'b-end', do: 'show', at: 3800 },
          ],
          duration: 6200,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Paths',
      kind: 'problem',
      title: 'Relative paths start where you run',
      learn: 3,
      body: [
        'A bare name like `"example.txt"` is a **relative path**. Python looks for it in the **working directory**: the folder you ran the program *from*, not the folder the script lives in.',
        'Run from the wrong folder and `open` raises **FileNotFoundError**. Run from the project folder, or give the path relative to where you are.',
      ],
      blocks: [
        { type: 'terminal', title: 'Terminal', lines: ['$ cd ~/project && python3 read.py', 'Ada', '$ cd ~ && python3 project/read.py', 'Traceback (most recent call last):', '  ...', "FileNotFoundError: [Errno 2] No such file or directory: 'example.txt'"] },
        { type: 'callout', tone: 'tip', text: '`import os; print(os.getcwd())` shows the working directory. Paths can also name folders: `open("data/example.txt")`.' },
      ],
      scene: {
        items: [
          { id: 'home', type: 'zone', at: [0.2, 2.2], w: 12.6, d: 5.2, color: 'gray', label: '~  (home)' },
          { id: 'proj', type: 'zone', at: [4.2, 2.2], w: 4.2, d: 3.4, color: 'accent', label: 'project/' },
          { id: 'f-py', type: 'file', at: [3.2, 2.2], name: 'read.py' },
          { id: 'f-txt', type: 'file', at: [5.2, 2.2], name: 'example.txt' },
          { id: 'cwd', type: 'tag', at: [-1.4, -1.2], name: 'working directory', to: 'home', color: 'sky', lift: 70 },
          { id: 'look', type: 'chip', at: [-2.6, 2.2, 0.05], text: 'example.txt ✕', color: 'rose', upright: true, layer: 6 },
          { id: 'term', type: 'screen', at: [10.6, -2.2], w: 5.6, rows: 3, fontSize: 11.5, title: 'Terminal', lines: ['$ cd ~', '$ python3 project/read.py', 'FileNotFoundError: example.txt'] },
        ],
        focus: ['cwd', 'look', 'term', 'home'],
        timeline: {
          tracks: [
            { target: 'cwd', do: 'steps', prop: 'to', values: ['proj', 'home'], at: 0, dur: 6800 },
            { target: 'look', do: 'move', path: [[5.2, 2.2, 2.4], [5.2, 2.2, 1.9]], at: 300, dur: 700, ease: 'out' },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'mint'], at: 300, dur: 1400 },
            { target: 'look', do: 'steps', prop: 'text', values: ['example.txt?', 'example.txt ✓'], at: 300, dur: 1400 },
            { target: 'look', do: 'move', path: [[-2.6, 2.2, 1.2], [-2.6, 2.2, 0.05]], at: 3700, dur: 700, ease: 'out' },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'rose'], at: 3700, dur: 1400 },
            { target: 'look', do: 'steps', prop: 'text', values: ['example.txt?', 'example.txt ✕'], at: 3700, dur: 1400 },
            { target: 'term', do: 'steps', prop: 'lines', values: [['$ cd ~/project', '$ python3 read.py', 'Ada'], ['$ cd ~', '$ python3 project/read.py', 'FileNotFoundError: example.txt']], at: 0, dur: 6800 },
          ],
          duration: 6800,
        },
      },
    },

    /* 8 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Reading files, in short',
      body: [
        'A file object is a **reading head** over a row of characters. Every read starts at the position and moves it forward, until the end — where reads return `""`.',
      ],
      blocks: [
        { type: 'checklist', items: ['Lines in a file end with `\\n`', '`open(name)` returns a file object at position 0', '`read()` takes the rest; `for line in f` takes a line per turn', '`line.strip()` removes the newline', 'A file object reads once; relative paths start in the working directory'] },
      ],
      scene: {
        items: [rDisk(), rChars(), rFile(), rTag(), rHead(0), rScreen(['Ada', 'Alan', 'Grace'], { rows: 4 })],
        links: [headLink],
        timeline: {
          tracks: [
            ...headMove(0, 4, 400, 700),
            ...headMove(4, 9, 1600, 700),
            ...headMove(9, 15, 2800, 700),
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['Ada'], ['Ada', 'Alan'], ['Ada', 'Alan', 'Grace']], at: 0, dur: 4400 },
          ],
          duration: 5600,
        },
      },
    },
  ],
};

/* ════════════════════════ 2. csv-files ════════════════════════ */

const CSV_LINES = ['name;born;city', 'Ada;1815;London', 'Alan;1912;London', 'Grace;1906;New York'];
const CSV_ROWS = CSV_LINES.slice(1).map((l) => l.split(';'));
const cDoc = (extra = {}) => ({ id: 'doc', type: 'file', at: [-2.6, 1.8], name: 'people.csv', text: CSV_LINES, w: 2.2, h: 2.0, ...extra });
const cCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [-1.4, -4.4], title: 'people.py', lines, ...extra });

// One line as characters: separators tinted, the newline at the end.
const LINE1 = 'Ada;1815;London';
const lineChars = (withNl) => [...[...LINE1].map((c) => (c === ';' ? { v: ';', color: 'lilac' } : c)), ...(withNl ? [{ v: NL, color: 'peach' }] : [])];
const SEMIS = [3, 8];
const cLine = (withNl, extra = {}) => ({ id: 'line', type: 'cells', at: [3.6, 0.4], values: lineChars(withNl), cellW: 0.56, gap: 0.08, color: 'butter', indices: false, label: 'line', labelSide: 'left', ...extra });
const cParts = (values, extra = {}) => ({ id: 'parts', type: 'cells', at: [3.6, 3.4], values, color: 'butter', fontSize: 14, label: 'parts', labelSide: 'left', ...extra });
const PARTS_STR = ["'Ada'", "'1815'", "'London'"];

const BORN_CODE = [
  'born = {}',
  'with open("people.csv") as f:',
  '    for line in f:',
  '        parts = line.strip().split(";")',
  '        if parts[0] == "name":',
  '            continue',
  '        born[parts[0]] = int(parts[1])',
];
const bornT = (rows, extra = {}) => ({ id: 'born', type: 'table', at: [7.6, -2.2], title: 'born', color: 'sky', rows, minRows: 3, fontSize: 13, ...extra });
const BORN_ROWS = CSV_ROWS.map((r) => [`'${r[0]}'`, r[1]]);
const rowChip = (text, extra = {}) => ({ id: 'rec', type: 'chip', at: [-2.6, 1.8, 2.0], text, color: 'butter', upright: true, layer: 6, ...extra });
const REC_PATH = [[-2.6, 1.8, 2.0], [2.6, 0.6, 1.4], [6.4, -1.4, 1.4]];
// one trip per record: appear at the file, fly to the table, vanish into it
const recTrips = () => CSV_ROWS.flatMap((_, i) => {
  const t = 200 + i * 1700;
  return [
    { target: 'rec', do: 'show', at: t },
    { target: 'rec', do: 'move', path: REC_PATH, at: t, dur: 1200 },
    { target: 'rec', do: 'hide', at: t + 1200, dur: 250 },
  ];
});

const csvFiles = {
  id: 'csv-files',
  title: 'Processing CSV Data',
  summary:
    'A CSV file is a table stored as text: one record per line, fields cut apart by a separator. Strip, split, convert — then collect the rows into lists and dictionaries.',
  minutes: 8,
  learn: [
    'A CSV line is one record with separated fields',
    'strip() and split() turn a line into fields',
    'Fields are strings until you convert them',
    'Collect rows into dictionaries and lists',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'CSV',
      kind: 'concept',
      title: 'A CSV file is a table written as text',
      learn: 0,
      body: [
        '**CSV** (comma-separated values) is plain text that stores a table. Each line is one **record**; within a line, a **separator** character divides the **fields**.',
        'The separator is often `,` or `;`. Here it is `;`. The first line is a **header** that names the columns — it is not data.',
      ],
      blocks: [{ type: 'code', title: 'people.csv', code: CSV_LINES.join('\n'), runnable: false }],
      scene: {
        items: [
          cDoc(),
          { id: 'grid', type: 'grid', at: [5.2, -1.2], title: 'the same data as a table', head: ['name', 'born', 'city'], rows: CSV_ROWS, fontSize: 13 },
        ],
        links: [{ id: 'l-grid', from: 'doc', to: 'grid', kind: 'flow', arrow: true, label: 'split at ;' }],
        focus: ['doc', 'grid'],
        timeline: {
          tracks: [
            { target: 'grid', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 400, dur: 2400, ease: 'linear' },
            { target: 'grid', do: 'steps', prop: 'highlightCol', values: [-1, 0, 1, 2, -1], at: 3000, dur: 3000 },
          ],
          duration: 7000,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'split()',
      kind: 'how',
      title: 'Strip the line, then split it',
      learn: 1,
      body: [
        'Each `line` arrives with its `\\n`. **strip()** removes it first. Then **split(";")** cuts the string at every `;` and returns a **list** of the pieces between them.',
        'The separators themselves are gone. Two `;` make three fields: `parts[0]`, `parts[1]`, `parts[2]`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> line = "Ada;1815;London\\n"', '>>> line.split(";")', "['Ada', '1815', 'London\\n']", '>>> line.strip().split(";")', "['Ada', '1815', 'London']"] },
      ],
      scene: {
        items: [cLine(false, { highlight: SEMIS }), cParts(PARTS_STR)],
        links: [{ id: 'l-split', from: 'line', to: 'parts', kind: 'flow', arrow: true, label: '.split(";")' }],
        focus: ['line', 'parts'],
        timeline: {
          tracks: [
            { target: 'line', do: 'steps', prop: 'values', values: [lineChars(true), lineChars(false)], at: 300, dur: 2000 },
            { target: 'line', do: 'steps', prop: 'highlight', values: [15, SEMIS], at: 300, dur: 3600 },
            { target: 'parts', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 3000, dur: 1500, ease: 'linear' },
          ],
          duration: 6200,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Convert',
      kind: 'problem',
      title: 'Every field is a string',
      learn: 2,
      body: [
        '`split` only cuts text, so every field is a **string** — even `"1815"`. Arithmetic on it fails with a **TypeError**, and comparisons go wrong silently: `"999" < "1912"` is `False`, because strings compare character by character.',
        'Convert each field to the type it means, as soon as you split: `int(parts[1])`.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> parts = ["Ada", "1815", "London"]', '>>> 2025 - parts[1]', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "TypeError: unsupported operand type(s) for -: 'int' and 'str'", '>>> 2025 - int(parts[1])', '210'] },
      ],
      scene: {
        items: [
          cParts(["'Ada'", { v: '1815', color: 'mint' }, "'London'"], { highlight: 1, highlightColor: 'mint' }),
          { id: 'int', type: 'machine', at: [3.6, 0.2], w: 2, d: 2, h: 0.5, label: 'int()', chipLabel: 'str→int', labelSize: 13, busy: true },
          { id: 'err', type: 'caption', at: [8.2, 3.6, 0], text: "2025 - '1815' → TypeError", plate: 'rose', size: 14 },
          { id: 'ok', type: 'caption', at: [8.6, 1.4, 0], text: '2025 - 1815 → 210', plate: 'mint', size: 14 },
        ],
        links: [{ id: 'l-int', from: { id: 'parts', cell: 1 }, to: 'int', kind: 'flow', arrow: true }],
        focus: ['parts', 'int', 'err', 'ok'],
        timeline: {
          tracks: [
            { target: 'parts', do: 'steps', prop: 'values', values: [PARTS_STR, ["'Ada'", { v: '1815', color: 'mint' }, "'London'"]], at: 0, dur: 5000 },
            { target: 'err', do: 'show', at: 600 },
            { target: 'err', do: 'blink', times: 2, at: 900, dur: 600 },
            { target: 'int', do: 'pulse', at: 2400 },
            { target: 'ok', do: 'show', at: 3200 },
          ],
          duration: 6000,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Header',
      kind: 'problem',
      title: 'The header line is not data',
      learn: 2,
      body: [
        'Loop over the file and the **first** line you get is the header, `name;born;city`. Converting its second field runs `int("born")` — a **ValueError**, and the program stops before the first real record.',
        'Skip it: test the first field and `continue` to the next line.',
      ],
      blocks: [
        { type: 'terminal', title: 'Without the check', lines: ["ValueError: invalid literal for int() with base 10: 'born'"] },
        { type: 'callout', tone: 'tip', text: 'Exported files often end with an empty line too. `"".split(";")` is `[\'\']`, so guard with `if line.strip() == "": continue`.' },
      ],
      scene: {
        items: [
          cDoc(),
          cCode(BORN_CODE, { highlight: 6 }),
          cParts(["'name'", "'born'", "'city'"], { at: [3.6, 2.6], highlight: 0 }),
          { id: 'err', type: 'caption', at: [2.2, 6.8, 0], text: "unchecked: int('born') → ValueError", plate: 'rose', size: 14 },
          rowChip('name;born;city', { at: [3.6, 2.6, 1.0] }),
        ],
        focus: ['parts', 'code', 'err'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4, 5, 6], at: 200, dur: 3600 },
            { target: 'rec', do: 'move', path: [[-2.6, 1.8, 2.0], [3.6, 2.6, 1.0]], at: 200, dur: 1000 },
            { target: 'rec', do: 'hide', at: 1300, dur: 300 },
            { target: 'parts', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 1300, dur: 600 },
            { target: 'err', do: 'show', at: 2200 },
            { target: 'parts', do: 'steps', prop: 'highlightColor', values: ['rose', 'accent'], at: 2200, dur: 2400 },
            { target: 'parts', do: 'steps', prop: 'highlight', values: [1, 0], at: 2200, dur: 2400 },
          ],
          duration: 5600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Dictionary',
      kind: 'example',
      title: 'Build a dictionary, row by row',
      learn: 3,
      body: [
        'Now the loop does the same three moves for every record: **strip**, **split**, **convert**. Then it stores the result: the name becomes a key, the year its value.',
        'After the loop, the file is closed but the data lives on in `born`, ready for any question you want to ask.',
      ],
      blocks: [
        { type: 'code', title: 'people.py', code: BORN_CODE.join('\n') + '\n\nprint(born["Grace"])', highlight: 7, runnable: false },
        { type: 'output', text: '1906' },
      ],
      scene: {
        items: [
          cDoc(),
          cCode(BORN_CODE, { highlight: 7 }),
          bornT(BORN_ROWS, { highlight: 2 }),
          rowChip('Grace;1906;New York', { at: REC_PATH[2] }),
        ],
        links: [{ id: 'l-rec', from: 'doc', to: 'born', kind: 'flow', via: [[2.6, 0.6]], arrow: true }],
        focus: ['born', 'rec', 'code'],
        timeline: {
          tracks: [
            ...recTrips(),
            { target: 'rec', do: 'steps', prop: 'text', values: CSV_ROWS.map((r) => r.join(';')), at: 200, dur: 5100 },
            { target: 'born', do: 'steps', prop: 'rows', values: [[], BORN_ROWS.slice(0, 1), BORN_ROWS.slice(0, 2), BORN_ROWS], at: 0, dur: 5600 },
            { target: 'born', do: 'steps', prop: 'highlight', values: [-1, 0, 1, 2], at: 0, dur: 5600 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [4, 7, 4, 7, 4, 7], at: 200, dur: 5100 },
          ],
          duration: 6800,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Grouping',
      kind: 'example',
      title: 'Group records in a dict of lists',
      learn: 3,
      body: [
        'Some questions need **groups**: who lived in each city? Use the city as the key and a **list** of names as the value.',
        'The first time a city appears, give it an empty list. Every record then **appends** its name to its city’s list.',
      ],
      blocks: [
        { type: 'code', title: 'by city', code: 'by_city = {}\n# inside the loop, after the split:\nname, year, city = parts\nif city not in by_city:\n    by_city[city] = []\nby_city[city].append(name)', runnable: false },
        { type: 'output', text: "{'London': ['Ada', 'Alan'], 'New York': ['Grace']}" },
      ],
      scene: {
        items: [
          cDoc(),
          { id: 'city', type: 'table', at: [6.6, -2.2], title: 'by_city', color: 'sky', w: 5.2, rows: [["'London'", "['Ada', 'Alan']"], ["'New York'", "['Grace']"]], minRows: 2, fontSize: 13 },
          rowChip('Grace → New York', { at: REC_PATH[2] }),
        ],
        links: [{ id: 'l-rec', from: 'doc', to: 'city', kind: 'flow', via: [[2.6, 0.6]], arrow: true }],
        focus: ['city', 'rec'],
        timeline: {
          tracks: [
            ...recTrips(),
            { target: 'rec', do: 'steps', prop: 'text', values: CSV_ROWS.map((r) => `${r[0]} → ${r[2]}`), at: 200, dur: 5100 },
            {
              target: 'city',
              do: 'steps',
              prop: 'rows',
              values: [[], [["'London'", "['Ada']"]], [["'London'", "['Ada', 'Alan']"]], [["'London'", "['Ada', 'Alan']"], ["'New York'", "['Grace']"]]],
              at: 0,
              dur: 5600,
            },
            { target: 'city', do: 'steps', prop: 'highlight', values: [-1, 0, 0, 1], at: 0, dur: 5600 },
          ],
          duration: 6800,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'CSV processing, in short',
      body: [
        'For each line: **strip**, **split**, skip what is not data, **convert** the fields, **store** the record. The same four moves handle almost any table in a text file.',
      ],
      blocks: [
        { type: 'checklist', items: ['One line = one record; a separator divides the fields', '`line.strip().split(";")` gives a list of strings', 'Convert with `int()` / `float()` before computing', 'Skip the header (and empty lines)', 'Collect rows into a dict or a dict of lists'] },
        { type: 'callout', tone: 'info', text: 'Real-world CSV can put the separator *inside* a quoted field: `"Smith; John";1900`. The standard **csv** module handles that: `csv.reader(f, delimiter=";")` yields each row as a list.' },
      ],
      scene: {
        items: [cDoc(), cLine(false, { highlight: SEMIS }), cParts(["'Ada'", { v: '1815', color: 'mint' }, "'London'"]), bornT(BORN_ROWS, { at: [9.6, -1.6] })],
        links: [
          { id: 'l-split', from: 'line', to: 'parts', kind: 'flow', arrow: true, label: '.split(";")' },
          { id: 'l-store', from: 'parts', to: 'born', kind: 'flow', arrow: true, route: 'xy' },
        ],
        timeline: {
          tracks: [
            { target: 'parts', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 300, dur: 1200, ease: 'linear' },
            { target: 'born', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 1800, dur: 1800, ease: 'linear' },
          ],
          duration: 5000,
        },
      },
    },
  ],
};

/* ════════════════════════ 3. writing-files ════════════════════════ */

// The file on disk as a fixed row of 16 slots (same geometry as in reading-files),
// filled from the left, so writes never shift the characters already there.
const W_CAP = R_CELLS.length;
const slotsOf = (text, cap = W_CAP) => {
  const cs = charCells(text);
  return [...cs, ...Array.from({ length: cap - cs.length }, () => ({ v: '', empty: true, index: '' }))];
};
const wRow = (text, extra = {}) => ({ id: 'chars', type: 'cells', at: [R_X0, R_Y], values: slotsOf(text), cellW: R_W, gap: R_G, color: 'butter', fontSize: 13, ...extra });
const wDisk = (name = 'names.txt', extra = {}) => rDisk({ label: `${name} · on disk`, ...extra });
const wFile = (mode, extra = {}) => rFile({ sub: `'${mode}'`, ...extra });
const wCode = (lines, extra = {}) => rCode(lines, { title: 'write.py', ...extra });
// growing row contents, one value per write
const grow = (...texts) => texts.map((t) => slotsOf(t));
// a written string flying from the code panel down to the row
const pkt = (text, extra = {}) => ({ id: 'pkt', type: 'chip', at: [2.6, -2.2, 1.2], text, color: 'butter', upright: true, layer: 6, ...extra });
const pktTrip = (text, at, to) => [
  { target: 'pkt', do: 'show', at },
  { target: 'pkt', do: 'set', prop: 'text', value: text, at },
  { target: 'pkt', do: 'move', path: [[2.6, -2.2, 1.2], [to, R_Y, 0.9]], at, dur: 700, ease: 'inOut' },
  { target: 'pkt', do: 'hide', at: at + 700, dur: 200 },
];

const BUF_Y = -0.7;
const BUF_X = rX(0) + 5 * (R_W + R_G); // 11 slots, left-aligned with the disk row
const bufRow = (text, extra = {}) => ({ id: 'buf', type: 'cells', at: [BUF_X, BUF_Y], values: slotsOf(text, 11), cellW: R_W, gap: R_G, color: 'butter', fontSize: 13, indices: false, label: 'buffer · in memory', labelSide: 'back', ...extra });
// with a buffer on stage, the file object steps aside to the left
const BUF_SIDE = { at: [-3.8, -0.7] };
const TAG_SIDE = { at: [-5.6, 0.6] };
const sizeChip = (n, extra = {}) => ({ id: 'size', type: 'chip', at: [R_X0 + 5.4, R_Y + 2.4, 0], text: `size on disk: ${n}`, color: 'gray', upright: true, ...extra });

const writingFiles = {
  id: 'writing-files',
  title: 'Writing Files',
  summary:
    'Open a file in "w" or "a" mode and write strings into it. Learn what each mode does to existing content, why you add "\\n" yourself, and why data reaches the disk only when the file is flushed or closed.',
  minutes: 9,
  learn: [
    'write() puts a string into the file',
    'You add every \\n yourself',
    '"w" empties the file, "a" appends to it',
    'Writes are buffered until flush or close',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'write()',
      kind: 'how',
      title: 'write() puts a string into the file',
      learn: 0,
      body: [
        'Pass a **mode** as the second argument: `open("names.txt", "w")` opens the file for **writing**, creating it if it does not exist.',
        '`f.write(s)` puts the string `s` into the file at the position and moves the position past it. It returns the number of characters written.',
      ],
      blocks: [
        { type: 'code', title: 'write.py', code: 'with open("names.txt", "w") as f:\n    f.write("Ada\\n")\n    f.write("Alan\\n")' },
        { type: 'terminal', title: 'Python shell', lines: ['>>> f = open("names.txt", "w")', '>>> f.write("Ada\\n")', '4'] },
      ],
      scene: {
        items: [
          wCode(['with open("names.txt", "w") as f:', '    f.write("Ada\\n")', '    f.write("Alan\\n")'], { highlight: 3 }),
          wDisk(),
          wRow('Ada\nAlan\n'),
          wFile('w'),
          rTag(),
          rHead(9),
          pkt('"Alan\\n"'),
        ],
        links: [headLink],
        focus: ['chars', 'head', 'pkt'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 0, dur: 4200 },
            ...pktTrip('"Ada\\n"', 1400, rX(1.5)),
            ...pktTrip('"Alan\\n"', 2800, rX(6)),
            { target: 'chars', do: 'steps', prop: 'values', values: grow('', 'Ada\n', 'Ada\nAlan\n'), at: 700, dur: 4200 },
            ...headMove(0, 4, 2100, 400),
            ...headMove(4, 9, 3500, 400),
          ],
          duration: 5600,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Newlines',
      kind: 'problem',
      title: 'write() adds no newline',
      learn: 1,
      body: [
        'Unlike `print`, `write` adds **nothing**: no newline, no space. Two writes of `"Ada"` and `"Alan"` produce one line, `AdaAlan`.',
        'End every line with `"\\n"` yourself. An f-string makes this easy, including for CSV lines.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'print("Ada")', items: ['adds `\\n` for you', 'converts numbers to text'] }, right: { title: 'f.write("Ada")', items: ['writes exactly what you pass', 'accepts only a `str`'] } },
        { type: 'code', title: 'Writing a CSV line', code: 'name, year = "Ada", 1815\nwith open("people.csv", "w") as f:\n    f.write(f"{name};{year}\\n")' },
        { type: 'callout', tone: 'tip', text: '`print("Ada", 1815, file=f)` also works: `print` formats the values and adds the newline.' },
      ],
      scene: {
        items: [
          wCode(['with open("names.txt", "w") as f:', '    f.write("Ada")', '    f.write("Alan")'], { highlight: 3 }),
          wDisk(),
          wRow('AdaAlan', { highlight: [2, 3] }),
          wFile('w'),
          rTag(),
          rHead(7),
          pkt('"Alan"'),
          { id: 'b-glue', type: 'bubble', at: [rX(2.5), R_Y, 0.35], text: 'glued together', offset: [-30, 80], size: 13, tone: 'accent' },
        ],
        links: [headLink],
        focus: ['chars', 'b-glue'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 0, dur: 4200 },
            ...pktTrip('"Ada"', 1400, rX(1)),
            ...pktTrip('"Alan"', 2800, rX(4.5)),
            { target: 'chars', do: 'steps', prop: 'values', values: grow('', 'Ada', 'AdaAlan'), at: 700, dur: 4200 },
            { target: 'chars', do: 'steps', prop: 'highlight', values: [-1, -1, [2, 3]], at: 700, dur: 4200 },
            ...headMove(0, 3, 2100, 400),
            ...headMove(3, 7, 3500, 400),
            { target: 'b-glue', do: 'show', at: 4300 },
          ],
          duration: 6000,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: '"w" empties',
      kind: 'problem',
      title: '"w" empties the file first',
      learn: 2,
      body: [
        'Opening an existing file with `"w"` **truncates** it: its old content is thrown away **at the moment of `open`**, before you write a single character.',
        'Here the old names are gone and only `Grace` is left. Use `"w"` when you mean to replace the whole file.',
      ],
      blocks: [
        { type: 'code', title: 'replace.py', code: 'with open("names.txt", "w") as f:   # Ada and Alan vanish here\n    f.write("Grace\\n")' },
        { type: 'callout', tone: 'warn', text: 'There is no undo. Opening the wrong file with `"w"` destroys it even if your program writes nothing.' },
      ],
      scene: {
        items: [
          wCode(['with open("names.txt", "w") as f:', '    f.write("Grace\\n")'], { highlight: 2 }),
          wDisk(),
          wRow('Grace\n'),
          wFile('w'),
          rTag(),
          rHead(6),
          pkt('"Grace\\n"'),
        ],
        links: [headLink],
        focus: ['chars', 'code', 'head'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [0, 1, 2], at: 0, dur: 4500 },
            { target: 'chars', do: 'steps', prop: 'values', values: grow('Ada\nAlan\n', '', 'Grace\n'), at: 0, dur: 4500 },
            { target: 'chars', do: 'blink', times: 2, at: 1300, dur: 400 },
            ...pktTrip('"Grace\\n"', 3000, rX(2.5)),
            ...headMove(0, 6, 3700, 500),
          ],
          duration: 6000,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: '"a" appends',
      kind: 'how',
      title: '"a" adds to the end',
      learn: 2,
      body: [
        'Mode `"a"` (**append**) keeps the existing content and starts the position at the **end**. Every write lands after what is already there.',
        'Like `"w"`, it creates the file if it does not exist. Logs and diaries are typical uses.',
      ],
      blocks: [
        { type: 'code', title: 'append.py', code: 'with open("names.txt", "a") as f:\n    f.write("Grace\\n")' },
        { type: 'table', head: ['Mode', 'If the file exists', 'Position starts'], rows: [['`"r"`', 'read it', 'at 0'], ['`"w"`', 'empty it', 'at 0'], ['`"a"`', 'keep it', 'at the end']] },
      ],
      scene: {
        items: [
          wCode(['with open("names.txt", "a") as f:', '    f.write("Grace\\n")'], { highlight: 2 }),
          wDisk(),
          wRow('Ada\nAlan\nGrace\n', { highlight: [9, 10, 11, 12, 13, 14] }),
          wFile('a'),
          rTag(),
          rHead(15),
          pkt('"Grace\\n"'),
        ],
        links: [headLink],
        focus: ['chars', 'head', 'fobj'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 3200 },
            { target: 'chars', do: 'steps', prop: 'values', values: grow('Ada\nAlan\n', 'Ada\nAlan\nGrace\n'), at: 0, dur: 5000 },
            { target: 'chars', do: 'steps', prop: 'highlight', values: [-1, [9, 10, 11, 12, 13, 14]], at: 0, dur: 5000 },
            { target: 'head', do: 'move', path: [[1.2, -0.4, 0], headAt(9)], at: 300, dur: 900, ease: 'out' },
            ...pktTrip('"Grace\\n"', 1800, rX(11.5)),
            ...headMove(9, 15, 2500, 500),
          ],
          duration: 5600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Buffer',
      kind: 'how',
      title: 'Writes wait in a buffer',
      learn: 3,
      body: [
        'Talking to the disk is slow, so `write` does not go there directly. It copies your text into a **buffer** in memory and returns at once.',
        'The buffer is written out in one go when it fills up, when you call `f.flush()`, or when the file is **closed**. Until then the file on disk can still be empty.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> import os', '>>> f = open("log.txt", "w")', '>>> f.write("Ada\\nAlan\\n")', '9', '>>> os.path.getsize("log.txt")', '0', '>>> f.close()', '>>> os.path.getsize("log.txt")', '9'] },
      ],
      scene: {
        items: [
          wCode(['f = open("log.txt", "w")', 'f.write("Ada\\n")', 'f.write("Alan\\n")', 'f.close()'], { highlight: 4 }),
          wDisk('log.txt'),
          wRow('Ada\nAlan\n'),
          bufRow(''),
          wFile('w', BUF_SIDE),
          rTag(TAG_SIDE),
          sizeChip(9),
          { id: 'l-flush', type: 'arrow', from: [rX(2), BUF_Y + 0.6], to: [rX(2), R_Y - 0.6], color: 'accent', label: 'flush' },
        ],
        links: [{ id: 'l-buf', from: 'fobj', to: 'buf', kind: 'dashed' }],
        focus: ['buf', 'chars', 'size'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4], at: 0, dur: 4800 },
            { target: 'buf', do: 'steps', prop: 'values', values: [slotsOf('', 11), slotsOf('Ada\n', 11), slotsOf('Ada\nAlan\n', 11), slotsOf('', 11)], at: 0, dur: 4800 },
            { target: 'chars', do: 'steps', prop: 'values', values: grow('', 'Ada\nAlan\n'), at: 0, dur: 7200 },
            { target: 'size', do: 'steps', prop: 'text', values: ['size on disk: 0', 'size on disk: 9'], at: 0, dur: 7200 },
            { target: 'l-flush', do: 'show', at: 3400 },
            { target: 'size', do: 'pulse', at: 3700 },
          ],
          duration: 6200,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Data loss',
      kind: 'problem',
      title: 'Unflushed data can be lost',
      learn: 3,
      body: [
        'Text still in the buffer exists **only in memory**. If the process is killed, the machine loses power, or the program ends abruptly, it never reaches the disk.',
        'So **close every file you write**. On a normal exit Python closes leftover files for you — but relying on that is fragile. The `with` statement closes the file at a fixed point, always.',
      ],
      blocks: [
        { type: 'code', title: 'crash.py', code: 'import os\nf = open("log.txt", "w")\nf.write("important\\n")\nos._exit(1)    # hard exit', highlight: 4 },
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 crash.py', '$ wc -c log.txt', '       0 log.txt'] },
      ],
      scene: {
        items: [
          wCode(['import os', 'f = open("log.txt", "w")', 'f.write("important\\n")', 'os._exit(1)'], { highlight: 4, marks: { 4: 'error' } }),
          wDisk('log.txt'),
          wRow(''),
          bufRow('important\n', { color: 'rose', opacity: 0.6 }),
          wFile('w', { ...BUF_SIDE, opacity: 0.6 }),
          sizeChip(0, { color: 'rose' }),
          { id: 'b-lost', type: 'bubble', at: [BUF_X, BUF_Y, 0.35], text: 'gone with the process', offset: [178, -84], size: 13, tone: 'dark' },
        ],
        focus: ['buf', 'chars', 'size'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [2, 3, 4], at: 0, dur: 3000 },
            { target: 'buf', do: 'steps', prop: 'color', values: ['butter', 'rose'], at: 1000, dur: 2800 },
            { target: 'buf', do: 'tween', prop: 'opacity', from: 1, to: 0.6, at: 2400, dur: 900 },
            { target: 'fobj', do: 'tween', prop: 'opacity', from: 1, to: 0.6, at: 2400, dur: 900 },
            { target: 'b-lost', do: 'show', at: 3000 },
            { target: 'size', do: 'blink', times: 2, at: 3400, dur: 700 },
          ],
          duration: 5400,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Writing files, in short',
      body: [
        'Pick the mode on purpose, write strings with their own `\\n`, and close the file so the buffer reaches the disk.',
      ],
      blocks: [
        { type: 'checklist', items: ['`open(name, "w")` creates or **empties** the file', '`open(name, "a")` keeps the content and writes at the end', '`f.write(s)` takes a `str` and adds no newline', 'Writes sit in a buffer until flush or close', 'Use `with` so the file is always closed'] },
      ],
      scene: {
        items: [wCode(['with open("names.txt", "a") as f:', '    f.write("Grace\\n")'], { highlight: 2 }), wDisk(), wRow('Ada\nAlan\nGrace\n'), bufRow(''), wFile('a', BUF_SIDE), rTag(TAG_SIDE)],
        links: [{ id: 'l-buf', from: 'fobj', to: 'buf', kind: 'dashed' }],
        timeline: {
          tracks: [
            { target: 'buf', do: 'steps', prop: 'values', values: [slotsOf('', 11), slotsOf('Grace\n', 11), slotsOf('', 11)], at: 0, dur: 3600 },
            { target: 'chars', do: 'steps', prop: 'values', values: grow('Ada\nAlan\n', 'Ada\nAlan\n', 'Ada\nAlan\nGrace\n'), at: 0, dur: 3600 },
          ],
          duration: 5000,
        },
      },
    },
  ],
};

/* ════════════════════════ 4. with-statement (new) ════════════════════════ */

// A with block is a guarded zone on the floor: __enter__ at its entrance (left),
// __exit__ at its exit (right). Control runs left → right through it.
const G_Y = 1.8; // the lane control travels along
const gZone = (extra = {}) => ({ id: 'guard', type: 'zone', at: [3, G_Y], w: 7.4, d: 3.4, color: 'accent', label: 'with block', ...extra });
const gEnter = (extra = {}) => ({ id: 'enter', type: 'box', at: [-0.7, G_Y], w: 2.2, d: 1.5, h: 0.6, color: 'lilac', label: '__enter__', labelSize: 14, ...extra });
const gExit = (extra = {}) => ({ id: 'exit', type: 'box', at: [6.7, G_Y], w: 2.2, d: 1.5, h: 0.6, color: 'lilac', label: '__exit__', labelSize: 14, ...extra });
const gFile = (open = true, extra = {}) => ({ id: 'fobj', type: 'box', at: [3, -1.4], w: 1.6, d: 1.3, h: 0.8, color: open ? 'peach' : 'gray', label: 'file', sub: "'r'", title: open ? 'open' : 'closed', labelSize: 14, ...extra });
const gTag = (extra = {}) => ({ id: 'n-f', type: 'tag', at: [0.4, -2.2], name: 'f', to: 'fobj', ...extra });
const gCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [-3.4, -4.8], title: 'guard.py', lines, ...extra });
const gTerm = (lines, extra = {}) => ({ id: 'term', type: 'screen', at: [11.2, -1.6], w: 4.6, rows: 4, title: 'Output', lines, ...extra });
const tok = (extra = {}) => ({ id: 'tok', type: 'chip', at: [9.4, G_Y, 0.3], text: '▶', color: 'accent', size: 'sm', layer: 6, dim: false, ...extra });
const LANE = { in: [-2.8, G_Y, 0.3], gateIn: [-0.7, G_Y, 0.95], body: [3, G_Y, 0.3], gateOut: [6.7, G_Y, 0.95], out: [9.4, G_Y, 0.3] };
const closeFile = (at) => [
  { target: 'fobj', do: 'set', prop: 'color', value: 'gray', at },
  { target: 'fobj', do: 'set', prop: 'title', value: 'closed', at },
  { target: 'fobj', do: 'pulse', at },
];

const withStatement = {
  id: 'with-statement',
  title: 'The with Statement',
  summary:
    'A with block is a guarded zone: whatever happens inside — even an exception — the way out runs through __exit__, which closes the file. Here is the protocol behind it.',
  minutes: 8,
  learn: [
    'Why a plain close() can be skipped',
    'with closes the file when the block ends',
    'The protocol: __enter__ and __exit__',
    '__exit__ runs even when an exception escapes',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Skipped',
      kind: 'problem',
      title: 'An exception can skip close()',
      learn: 0,
      body: [
        'Here line 2 fails: the file starts with `seven`, and `int` cannot convert it. The **ValueError** leaves at once, so line 3 never runs.',
        'The file stays **open** until the program ends. For a file you are writing, its buffer may never be flushed. You need a close that runs *no matter what*.',
      ],
      blocks: [
        { type: 'code', title: 'fragile.py', code: 'f = open("data.txt")\nn = int(f.readline())     # ValueError\nf.close()                 # skipped', highlight: 2, runnable: false },
        { type: 'terminal', title: 'Terminal', lines: ['Traceback (most recent call last):', '  ...', "ValueError: invalid literal for int() with base 10: 'seven\\n'"] },
      ],
      scene: {
        items: [
          gCode(['f = open("data.txt")', 'n = int(f.readline())', 'f.close()'], { highlight: 2, marks: { 1: 'run', 2: 'error', 3: 'next' } }),
          gFile(true, { title: 'still open' }),
          gTag(),
          { id: 'exc', type: 'chip', at: [9.4, G_Y, 0.2], text: 'ValueError', color: 'rose', upright: true, layer: 6 },
          { id: 'b-open', type: 'bubble', at: [3, -1.4, 0.8], text: 'nobody closes me', offset: [90, -50], size: 13, tone: 'accent' },
        ],
        focus: ['code', 'fobj', 'exc'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 2000 },
            { target: 'exc', do: 'show', at: 1600 },
            { target: 'exc', do: 'move', path: [[1.6, -2.0, 1.2], [5.4, 0.2, 0.8], [9.4, G_Y, 0.2]], at: 1600, dur: 1500, ease: 'in' },
            { target: 'b-open', do: 'show', at: 3300 },
            { target: 'fobj', do: 'pulse', at: 3400 },
          ],
          duration: 5600,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'with',
      kind: 'concept',
      title: 'with closes the file for you',
      learn: 1,
      body: [
        'Write `with open(...) as f:` and indent the code that uses the file. That indented code is a **guarded zone**: control can only leave it through one exit.',
        'At that exit Python **closes the file** — after the last line of the block, after a `return` or `break`, or when an exception escapes.',
      ],
      blocks: [
        { type: 'code', title: 'guard.py', code: 'with open("data.txt") as f:\n    first = f.readline()\nprint(f.closed)' },
        { type: 'output', text: 'True' },
      ],
      scene: {
        items: [
          gCode(['with open("data.txt") as f:', '    first = f.readline()', 'print(f.closed)'], { highlight: 3 }),
          gZone(),
          gExit({ label: 'close()' }),
          gFile(false),
          gTag(),
          tok(),
          gTerm(['True'], { rows: 2, w: 3 }),
        ],
        links: [{ id: 'l-close', from: 'exit', to: 'fobj', kind: 'dashed', route: 'yx' }],
        focus: ['guard', 'tok', 'fobj', 'exit'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 0, dur: 4800 },
            { target: 'tok', do: 'move', path: [LANE.in, LANE.body], at: 200, dur: 1300 },
            { target: 'tok', do: 'move', path: [LANE.body, LANE.gateOut, LANE.out], at: 2000, dur: 1400 },
            { target: 'fobj', do: 'set', prop: 'color', value: 'peach', at: 0 },
            { target: 'fobj', do: 'set', prop: 'title', value: 'open', at: 0 },
            ...closeFile(2700),
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['True']], at: 0, dur: 7000 },
          ],
          duration: 5800,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Protocol',
      kind: 'how',
      title: 'Behind with: __enter__ and __exit__',
      learn: 2,
      body: [
        '`with EXPR as name:` works with any **context manager**: an object with two special methods. On entry Python calls `__enter__()` and binds its result to `name`. On the way out it calls `__exit__()`.',
        'A file is its own context manager: `__enter__` returns the file itself, and `__exit__` calls `close()`.',
      ],
      blocks: [
        { type: 'sequence', items: ['Evaluate `open("data.txt")` → a file object', 'Call its `__enter__()`; bind the result to `f`', 'Run the indented block', 'Call `__exit__(exc_type, exc, traceback)` — all three are `None` if nothing went wrong'] },
        { type: 'terminal', title: 'Python shell', lines: ['>>> f = open("data.txt")', '>>> f.__enter__() is f', 'True'] },
      ],
      scene: {
        items: [
          gCode(['with open("data.txt") as f:', '    first = f.readline()'], { highlight: 1 }),
          gZone(),
          gEnter(),
          gExit(),
          gFile(false),
          gTag(),
          tok(),
          { id: 'args', type: 'caption', at: [6.7, G_Y + 2.4, 0], text: '__exit__(None, None, None)', plate: 'lilac', size: 14 },
        ],
        links: [
          { id: 'l-enter', from: 'enter', to: 'fobj', kind: 'dashed', label: 'returns f' },
          { id: 'l-close', from: 'exit', to: 'fobj', kind: 'dashed', label: 'close()' },
        ],
        focus: ['enter', 'exit', 'tok', 'args'],
        timeline: {
          tracks: [
            { target: 'fobj', do: 'set', prop: 'color', value: 'peach', at: 0 },
            { target: 'fobj', do: 'set', prop: 'title', value: 'open', at: 0 },
            { target: 'tok', do: 'move', path: [LANE.in, LANE.gateIn, LANE.body], at: 200, dur: 1600 },
            { target: 'enter', do: 'pulse', at: 900 },
            { target: 'n-f', do: 'show', at: 1100 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 0], at: 200, dur: 4200 },
            { target: 'tok', do: 'move', path: [LANE.body, LANE.gateOut, LANE.out], at: 2600, dur: 1600 },
            { target: 'exit', do: 'pulse', at: 3300 },
            { target: 'args', do: 'show', at: 3300 },
            ...closeFile(3500),
          ],
          duration: 5800,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Exception',
      kind: 'example',
      title: '__exit__ runs even on an exception',
      learn: 3,
      body: [
        'Now the `ValueError` happens **inside** the block. On its way out it must pass the exit: Python calls `__exit__` with the exception’s details, the file is **closed**, and then the exception continues outward.',
        'The `except` outside catches it — and by then the file is already closed.',
      ],
      blocks: [
        { type: 'code', title: 'guard.py', code: 'try:\n    with open("data.txt") as f:\n        n = int(f.readline())\nexcept ValueError:\n    print("bad data; closed?", f.closed)', runnable: false },
        { type: 'output', text: 'bad data; closed? True' },
        { type: 'callout', tone: 'info', text: '`__exit__` only *sees* the exception. A file’s `__exit__` returns `False`, which tells Python to let the exception keep travelling.' },
      ],
      scene: {
        items: [
          gZone(),
          gEnter(),
          gExit(),
          gFile(false),
          gTag(),
          { id: 'exc', type: 'chip', at: [9.6, G_Y, 0.2], text: 'ValueError', color: 'rose', upright: true, layer: 6, dim: false },
          { id: 'net', type: 'slab', at: [11.6, G_Y], w: 2.6, d: 2.2, h: 0.3, color: 'mint', label: 'except ValueError', labelSize: 12 },
          gTerm(['bad data; closed? True'], { rows: 2, w: 5 }),
        ],
        links: [{ id: 'l-close', from: 'exit', to: 'fobj', kind: 'dashed', label: 'close()' }],
        focus: ['exc', 'exit', 'fobj', 'net'],
        timeline: {
          tracks: [
            { target: 'fobj', do: 'set', prop: 'color', value: 'peach', at: 0 },
            { target: 'fobj', do: 'set', prop: 'title', value: 'open', at: 0 },
            { target: 'exc', do: 'show', at: 600 },
            { target: 'exc', do: 'move', path: [[3, G_Y, 0.2], [3, G_Y, 0.6], LANE.gateOut], at: 600, dur: 1300 },
            { target: 'exit', do: 'pulse', at: 1900 },
            ...closeFile(2200),
            { target: 'exc', do: 'move', path: [LANE.gateOut, [11.6, G_Y - 0.7, 0.9], [11.6, G_Y - 0.7, 0.3]], at: 2900, dur: 1100, ease: 'out' },
            { target: 'net', do: 'pulse', at: 4000 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['bad data; closed? True']], at: 0, dur: 8400 },
          ],
          duration: 6200,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Your own',
      kind: 'depth',
      title: 'Any object can guard a with block',
      learn: 2,
      body: [
        'Give a class the two methods and its objects work with `with`. This one just reports when each method runs. (Classes are the topic of chapter 08 — here, only the two method names matter.)',
        'The output shows the order: enter, body, exit — and `__exit__` receives the exception type before the outer `except` does.',
      ],
      blocks: [
        { type: 'code', title: 'tracker.py', code: 'class Tracker:\n    def __enter__(self):\n        print("enter")\n        return "resource"\n    def __exit__(self, exc_type, exc, tb):\n        print("exit:", exc_type)\n        return False\n\ntry:\n    with Tracker() as r:\n        print("body got", r)\n        1 / 0\nexcept ZeroDivisionError:\n    print("caught outside")' },
        { type: 'callout', tone: 'warn', text: 'If `__exit__` returned `True`, the exception would be **swallowed** and never reach the `except`. Do that only on purpose.' },
      ],
      scene: {
        items: [
          gZone(),
          gEnter(),
          gExit(),
          tok(),
          { id: 'exc', type: 'chip', at: [11.6, G_Y - 0.7, 0.3], text: 'ZeroDivisionError', color: 'rose', upright: true, layer: 6, dim: false },
          { id: 'net', type: 'slab', at: [11.6, G_Y], w: 2.6, d: 2.2, h: 0.3, color: 'mint', label: 'except', labelSize: 12 },
          gTerm(['enter', 'body got resource', "exit: <class 'ZeroDivisionError'>", 'caught outside'], { at: [12.8, -3.2], rows: 5, w: 5.6, fontSize: 11.5 }),
        ],
        focus: ['enter', 'exit', 'term', 'exc', 'net'],
        timeline: {
          tracks: [
            { target: 'tok', do: 'move', path: [LANE.in, LANE.gateIn, LANE.body], at: 200, dur: 1400 },
            { target: 'tok', do: 'hide', at: 1700, dur: 200 },
            { target: 'enter', do: 'pulse', at: 800 },
            { target: 'exc', do: 'show', at: 2600 },
            { target: 'exc', do: 'move', path: [[3, G_Y, 0.4], LANE.gateOut, [11.6, G_Y - 0.7, 0.9], [11.6, G_Y - 0.7, 0.3]], at: 2600, dur: 1900 },
            { target: 'exit', do: 'pulse', at: 3300 },
            {
              target: 'term',
              do: 'steps',
              prop: 'lines',
              values: [[], ['enter'], ['enter', 'body got resource'], ['enter', 'body got resource', "exit: <class 'ZeroDivisionError'>"], ['enter', 'body got resource', "exit: <class 'ZeroDivisionError'>", 'caught outside']],
              at: 0,
              dur: 5000,
            },
          ],
          duration: 6400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Two files',
      kind: 'how',
      title: 'One with, several resources',
      learn: 1,
      body: [
        'One `with` can guard several resources, separated by commas. They are entered **left to right** and exited in **reverse** order, like frames on a stack.',
        'Copying a file is the classic case: both files are open inside the block, and both are closed — `dst` first, then `src` — however the block ends.',
      ],
      blocks: [
        { type: 'code', title: 'copy.py', code: 'with (open("names.txt") as src,\n      open("copy.txt", "w") as dst):\n    for line in src:\n        dst.write(line)', runnable: false },
        { type: 'callout', tone: 'info', text: 'The parentheses let the header span two lines (Python 3.10+). On one line, just separate the two with a comma.' },
      ],
      scene: {
        items: [
          gZone(),
          { id: 'src', type: 'box', at: [1.6, -1.4], w: 1.6, d: 1.3, h: 0.8, color: 'gray', label: 'src', sub: "'r'", title: 'closed 2nd', labelSize: 14 },
          { id: 'dst', type: 'box', at: [4.6, -1.4], w: 1.6, d: 1.3, h: 0.8, color: 'gray', label: 'dst', sub: "'w'", title: 'closed 1st', labelSize: 14 },
          gExit(),
          tok(),
          { id: 'line', type: 'chip', at: [4.6, -1.4, 1.0], text: '"Ada\\n"', color: 'butter', size: 'sm', layer: 6 },
        ],
        links: [{ id: 'l-copy', from: 'src', to: 'dst', kind: 'flow', arrow: true }],
        focus: ['src', 'dst', 'exit', 'tok'],
        timeline: {
          tracks: [
            { target: 'src', do: 'set', prop: 'color', value: 'peach', at: 0 },
            { target: 'src', do: 'set', prop: 'title', value: 'open', at: 0 },
            { target: 'dst', do: 'set', prop: 'color', value: 'peach', at: 0 },
            { target: 'dst', do: 'set', prop: 'title', value: 'open', at: 0 },
            { target: 'tok', do: 'move', path: [LANE.in, LANE.body], at: 0, dur: 900 },
            { target: 'line', do: 'show', at: 900 },
            { target: 'line', do: 'move', path: [[1.6, -1.4, 1.0], [4.6, -1.4, 1.0]], at: 900, dur: 700 },
            { target: 'line', do: 'move', path: [[1.6, -1.4, 1.0], [4.6, -1.4, 1.0]], at: 1700, dur: 700 },
            { target: 'line', do: 'steps', prop: 'text', values: ['"Ada\\n"', '"Alan\\n"'], at: 900, dur: 1600 },
            { target: 'line', do: 'hide', at: 2400, dur: 200 },
            { target: 'tok', do: 'move', path: [LANE.body, LANE.gateOut, LANE.out], at: 2700, dur: 1400 },
            { target: 'exit', do: 'pulse', at: 3300 },
            { target: 'dst', do: 'set', prop: 'color', value: 'gray', at: 3500 },
            { target: 'dst', do: 'set', prop: 'title', value: 'closed 1st', at: 3500 },
            { target: 'src', do: 'set', prop: 'color', value: 'gray', at: 4200 },
            { target: 'src', do: 'set', prop: 'title', value: 'closed 2nd', at: 4200 },
          ],
          duration: 6000,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'The with statement, in short',
      body: [
        'Use `with` for anything that must be released — files above all. The block may end normally or by an exception; either way, control leaves through `__exit__`.',
      ],
      blocks: [
        { type: 'checklist', items: ['`f.close()` after the work is skipped if an exception happens first', '`with open(...) as f:` closes `f` when the block ends', '`__enter__` gives the value for `as`; `__exit__` cleans up', '`__exit__` runs even when an exception escapes — and then the exception continues', 'Several resources: entered left to right, exited in reverse'] },
      ],
      scene: {
        items: [gZone(), gEnter(), gExit(), gFile(false), gTag(), tok()],
        links: [{ id: 'l-close', from: 'exit', to: 'fobj', kind: 'dashed', label: 'close()' }],
        timeline: {
          tracks: [
            { target: 'fobj', do: 'set', prop: 'color', value: 'peach', at: 0 },
            { target: 'fobj', do: 'set', prop: 'title', value: 'open', at: 0 },
            { target: 'tok', do: 'move', path: [LANE.in, LANE.gateIn, LANE.body, LANE.gateOut, LANE.out], at: 200, dur: 3200, ease: 'linear' },
            ...closeFile(2700),
          ],
          duration: 4800,
        },
      },
    },
  ],
};

/* ════════════════════════ 5. exceptions ════════════════════════ */

// try / except as a floor plan: the try slab at the back, the except "net" in front of it,
// and the code after the statement to the right. A ▶ token is the point of execution.
const TRY = [0, 0];
const NET = [0, 4.2];
const AFTER = [6.6, 2.1];
const tTry = (extra = {}) => ({ id: 'try', type: 'slab', at: TRY, w: 4.8, d: 2.6, h: 0.5, color: 'sand', label: 'try', labelSize: 16, ...extra });
const tNet = (extra = {}) => ({ id: 'net', type: 'slab', at: NET, w: 4.8, d: 2.2, h: 0.5, color: 'mint', label: 'except ValueError', labelSize: 16, ...extra });
const tAfter = (extra = {}) => ({ id: 'after', type: 'box', at: AFTER, w: 2.6, d: 1.4, h: 0.5, color: 'paper', label: 'after try', labelSize: 13, ...extra });
const stmt = (id, text, y, extra = {}) => ({ id, type: 'chip', at: [TRY[0], TRY[1] + y, 0.5], text, color: 'peach', size: 'sm', ...extra });
const tLinks = (extra = {}) => [
  { id: 'l-ok', from: 'try', to: 'after', kind: 'flow', arrow: true, label: 'no exception', ...extra },
  { id: 'l-exc', from: 'try', to: 'net', kind: 'dashed', color: 'rose', arrow: true },
  { id: 'l-net', from: 'net', to: 'after', kind: 'flow', arrow: true },
];
const tTerm = (lines, extra = {}) => ({ id: 'term', type: 'screen', at: [11.2, -1.8], w: 4.4, rows: 4, title: 'Terminal', lines, ...extra });
const tCode = (lines, extra = {}) => ({ id: 'code', type: 'code', at: [-1.6, -4.6], title: 'age.py', lines, ...extra });
const tTok = (at, extra = {}) => ({ id: 'tok', type: 'chip', at, text: '▶', color: 'accent', size: 'sm', layer: 7, dim: false, ...extra });
const tExc = (text, at, extra = {}) => ({ id: 'exc', type: 'chip', at, text, color: 'rose', upright: true, layer: 7, dim: false, ...extra });
const P1 = [TRY[0], TRY[1] - 0.6, 0.9]; // above the first statement
const P2 = [TRY[0], TRY[1] + 0.6, 0.9]; // above the second
const START = [-3.6, TRY[1], 0.3];
const NETP = [NET[0], NET[1], 0.85];
const AFT = [AFTER[0], AFTER[1], 0.95];

const AGE_CODE = ['text = input("Age: ")', 'try:', '    age = int(text)', '    print("Next year:", age + 1)', 'except ValueError:', '    print("Not a number")', 'print("Bye")'];

// one run: token enters try, either finishes it or fails at the first statement
const okRun = (t0) => [
  { target: 'tok', do: 'move', path: [START, P1, P2, AFT], at: t0, dur: 2200, ease: 'linear' },
];
const failRun = (t0, exc = 'exc') => [
  { target: 'tok', do: 'move', path: [START, P1], at: t0, dur: 800 },
  { target: 'tok', do: 'hide', at: t0 + 800, dur: 150 },
  { target: exc, do: 'show', at: t0 + 800 },
  { target: exc, do: 'move', path: [P1, [NET[0] - 0.6, NET[1], 1.2], NETP], at: t0 + 900, dur: 900, ease: 'in' },
  { target: 'net', do: 'pulse', at: t0 + 1800 },
];

const SEL_CODE = ['try:', '    n = int(text)', '    print(100 / n)', 'except ValueError:', '    print("not a number")', 'except ZeroDivisionError:', '    print("zero is not allowed")'];
const NET2 = [0, 8.3];

const LOOP_CODE = ['def read_int(prompt):', '    while True:', '        try:', '            return int(input(prompt))', '        except ValueError:', '            print("Not a whole number")', '', 'n = read_int("Number: ")'];
const LOOP_OUT = ['Number: three', 'Not a whole number', 'Number: 4.5', 'Not a whole number', 'Number: 7'];

const ELSE = [5.4, 0];
const FIN = [10.2, 2.1];

const exceptions = {
  id: 'exceptions',
  title: 'Handling Exceptions',
  summary:
    'try marks code that may fail; except catches a specific kind of failure and lets the program carry on. Add else for the success path and finally for code that must always run.',
  minutes: 9,
  learn: [
    'try / except: jump to a handler on failure',
    'Each except catches only matching types',
    'Validate input with a loop and try',
    'else and finally, and why bare except is risky',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Crash',
      kind: 'problem',
      title: 'Bad input stops the program',
      body: [
        'This program trusts its user. Type `25` and it works. Type `twenty` and `int("twenty")` raises a **ValueError**: the program stops, and the last line never runs.',
        'You cannot stop users from typing nonsense. You *can* prepare for it.',
      ],
      blocks: [
        { type: 'code', title: 'age.py', code: 'text = input("Age: ")\nage = int(text)\nprint("Next year:", age + 1)\nprint("Bye")', runnable: false },
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 age.py', 'Age: twenty', 'Traceback (most recent call last):', '  File "/home/ada/age.py", line 2, in <module>', '    age = int(text)', '          ^^^^^^^^^', "ValueError: invalid literal for int() with base 10: 'twenty'"] },
      ],
      scene: {
        items: [
          tCode(['text = input("Age: ")', 'age = int(text)', 'print("Next year:", age + 1)', 'print("Bye")'], { highlight: 2, marks: { 1: 'run', 2: 'error' } }),
          tAfter({ label: 'print("Bye")', opacity: 0.45 }),
          stmt('s1', 'age = int(text)', -0.6),
          stmt('s2', 'print(age + 1)', 0.6, { opacity: 0.45 }),
          tTok(P1, { opacity: 0 }),
          tExc('ValueError', [11.2, 1.4, 0.2]),
          tTerm(['Age: twenty', "ValueError: invalid literal…"], { rows: 3 }),
        ],
        focus: ['s1', 'exc', 'term'],
        timeline: {
          tracks: [
            { target: 'term', do: 'steps', prop: 'lines', values: [['Age: twenty'], ['Age: twenty', "ValueError: invalid literal…"]], at: 0, dur: 4600 },
            { target: 'tok', do: 'show', at: 200 },
            { target: 'tok', do: 'move', path: [START, P1], at: 200, dur: 900 },
            { target: 'tok', do: 'hide', at: 1100, dur: 150 },
            { target: 'exc', do: 'show', at: 1100 },
            { target: 'exc', do: 'move', path: [P1, [5.6, -0.4, 1.4], [11.2, 1.4, 0.2]], at: 1200, dur: 1300, ease: 'in' },
            { target: 'term', do: 'pulse', at: 2400 },
          ],
          duration: 5200,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'try/except',
      kind: 'how',
      title: 'except catches it; the program goes on',
      learn: 0,
      body: [
        'Put the risky lines in a **try** block and add an **except ValueError** block. If any line in `try` raises a `ValueError`, Python **jumps** straight to the `except` block — the rest of `try` is skipped. Then execution continues after the whole statement.',
        'If nothing goes wrong, the `except` block is skipped entirely.',
      ],
      blocks: [
        { type: 'code', title: 'age.py', code: AGE_CODE.join('\n'), highlight: [2, 5] },
        { type: 'terminal', title: 'Two runs', lines: ['Age: 25', 'Next year: 26', 'Bye', 'Age: twenty', 'Not a number', 'Bye'] },
      ],
      scene: {
        items: [
          tCode(AGE_CODE, { highlight: 7 }),
          tTry(),
          tNet(),
          tAfter(),
          stmt('s1', 'age = int(text)', -0.6),
          stmt('s2', 'print(age + 1)', 0.6),
          tTok(AFT),
          tExc('ValueError', NETP),
          tTerm(['Age: twenty', 'Not a number', 'Bye']),
        ],
        links: tLinks(),
        focus: ['try', 'net', 'tok', 'exc'],
        timeline: {
          tracks: [
            { target: 'term', do: 'steps', prop: 'lines', values: [['Age: 25'], ['Age: 25', 'Next year: 26', 'Bye'], ['Age: twenty'], ['Age: twenty', 'Not a number'], ['Age: twenty', 'Not a number', 'Bye']], at: 0, dur: 7000 },
            { target: 'code', do: 'steps', prop: 'highlight', values: [3, 4, 7, 3, 6, 7], at: 0, dur: 7200 },
            ...okRun(200),
            ...failRun(2800),
            { target: 'tok', do: 'show', at: 4900 },
            { target: 'tok', do: 'move', path: [NETP, AFT], at: 4900, dur: 800 },
            { target: 'exc', do: 'hide', at: 4900, dur: 300 },
          ],
          duration: 7600,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Matching',
      kind: 'how',
      title: 'Each except catches only its own type',
      learn: 1,
      body: [
        'A `try` can have several `except` clauses. When an exception occurs, Python tests them **top to bottom** and runs the **first** whose type matches. Here `0` passes the `ValueError` net and lands in `ZeroDivisionError`.',
        'An exception that matches **no** clause is not handled here: it keeps travelling up the call stack, exactly as if there were no `try`.',
      ],
      blocks: [
        { type: 'code', title: 'divide.py', code: SEL_CODE.join('\n'), runnable: false },
        { type: 'table', head: ['text', 'What happens'], rows: [['`"4"`', 'prints `25.0`'], ['`"abc"`', 'first clause: `not a number`'], ['`"0"`', 'second clause: `zero is not allowed`']] },
        { type: 'callout', tone: 'tip', text: 'One clause can name several types: `except (ValueError, ZeroDivisionError):`.' },
      ],
      scene: {
        items: [
          tTry(),
          stmt('s1', 'n = int(text)', -0.6),
          stmt('s2', 'print(100 / n)', 0.6),
          tNet(),
          { id: 'net2', type: 'slab', at: NET2, w: 4.8, d: 2.2, h: 0.5, color: 'mint', label: 'except ZeroDivisionError', labelSize: 15 },
          tExc('ZeroDivisionError', [NET2[0] + 1.0, NET2[1] - 0.4, 0.55]),
          { id: 'b-no', type: 'bubble', at: [NET[0] + 1.6, NET[1], 0.3], text: 'no match → keep falling', offset: [150, 40], size: 13 },
        ],
        links: [
          { id: 'l-exc', from: 'try', to: 'net', kind: 'dashed', color: 'rose', arrow: true },
          { id: 'l-exc2', from: 'net', to: 'net2', kind: 'dashed', color: 'rose', arrow: true },
        ],
        focus: ['net', 'net2', 'exc'],
        timeline: {
          tracks: [
            { target: 'exc', do: 'show', at: 600 },
            { target: 'exc', do: 'move', path: [P2, [NET[0], NET[1], 0.9]], at: 600, dur: 900, ease: 'in' },
            { target: 'net', do: 'blink', times: 2, at: 1500, dur: 500 },
            { target: 'b-no', do: 'show', at: 1700 },
            { target: 'exc', do: 'move', path: [[NET[0], NET[1], 0.9], [NET2[0] + 1.0, NET2[1] - 0.4, 0.55]], at: 2400, dur: 900, ease: 'in' },
            { target: 'net2', do: 'pulse', at: 3300 },
          ],
          duration: 5400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Ask again',
      kind: 'example',
      title: 'Keep asking until the input is valid',
      learn: 2,
      body: [
        'Wrap `try` in `while True`. A valid number reaches `return`, which ends the loop **and** the function. An invalid one jumps to `except`, which prints a hint, and the loop asks **again**.',
        'The caller gets a guaranteed `int` back. All the messy checking lives in one small function.',
      ],
      blocks: [
        { type: 'code', title: 'read_int.py', code: LOOP_CODE.join('\n'), highlight: [4, 5] },
        { type: 'terminal', title: 'Terminal', lines: LOOP_OUT },
      ],
      scene: {
        items: [
          tCode(LOOP_CODE, { title: 'read_int.py', at: [-2, -4.8], highlight: 4 }),
          tTry(),
          tNet({ label: 'except ValueError' }),
          tAfter({ label: 'return 7', color: 'mint' }),
          stmt('s1', 'int(input(prompt))', 0),
          tTok(AFT),
          tExc('ValueError', NETP, { opacity: 0 }),
          tTerm(LOOP_OUT, { rows: 6, w: 5 }),
        ],
        links: [
          { id: 'l-ok', from: 'try', to: 'after', kind: 'flow', arrow: true, label: 'valid' },
          { id: 'l-exc', from: 'try', to: 'net', kind: 'dashed', color: 'rose', arrow: true },
          { id: 'l-back', from: 'net', to: 'try', kind: 'flow', arrow: true, via: [[-3.6, NET[1]], [-3.6, TRY[1]]], label: 'loop again' },
        ],
        focus: ['try', 'net', 'tok', 'term'],
        timeline: {
          tracks: [
            ...[0, 2000].flatMap((t0) => [
              { target: 'tok', do: 'show', at: t0 },
              { target: 'tok', do: 'move', path: [START, [0, 0, 0.9]], at: t0, dur: 600 },
              { target: 'tok', do: 'hide', at: t0 + 600, dur: 100 },
              { target: 'exc', do: 'show', at: t0 + 600 },
              { target: 'exc', do: 'move', path: [[0, 0, 0.9], NETP], at: t0 + 600, dur: 600, ease: 'in' },
              { target: 'exc', do: 'move', path: [NETP, [-3.6, NET[1], 0.4], [-3.6, TRY[1], 0.4], START], at: t0 + 1300, dur: 600 },
              { target: 'exc', do: 'hide', at: t0 + 1900, dur: 100 },
            ]),
            { target: 'tok', do: 'show', at: 4000 },
            { target: 'tok', do: 'move', path: [START, [0, 0, 0.9], AFT], at: 4000, dur: 1300 },
            { target: 'after', do: 'pulse', at: 5300 },
            { target: 'term', do: 'steps', prop: 'lines', values: [LOOP_OUT.slice(0, 1), LOOP_OUT.slice(0, 2), LOOP_OUT.slice(0, 3), LOOP_OUT.slice(0, 4), LOOP_OUT], at: 300, dur: 5000 },
          ],
          duration: 6800,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'else/finally',
      kind: 'how',
      title: 'else for success, finally for always',
      learn: 3,
      body: [
        'Two optional blocks complete the statement. **else** runs only if the `try` block finished **without** an exception. **finally** runs **in every case** — success, handled exception, even an unhandled one on its way out.',
        'Keep `try` small (just the risky line) and put the follow-up work in `else`, so `except` cannot catch errors from code it was never meant to guard.',
      ],
      blocks: [
        { type: 'code', title: 'parse.py', code: 'def parse(text):\n    try:\n        n = int(text)\n    except ValueError:\n        print("bad input")\n    else:\n        print("got", n)\n    finally:\n        print("done")\n\nparse("7")\nparse("x")' },
        { type: 'terminal', title: 'Output', lines: ['got 7', 'done', 'bad input', 'done'] },
      ],
      scene: {
        items: [
          tTry(),
          stmt('s1', 'n = int(text)', 0),
          tNet({ label: 'except ValueError' }),
          { id: 'else', type: 'slab', at: ELSE, w: 3.4, d: 2.2, h: 0.5, color: 'sky', label: 'else', labelSize: 16 },
          { id: 'fin', type: 'slab', at: FIN, w: 3.4, d: 2.4, h: 0.5, color: 'gray', label: 'finally', labelSize: 16 },
          tTok([FIN[0], FIN[1], 0.6]),
          tExc('ValueError', NETP, { opacity: 0 }),
          tTerm(['got 7', 'done', 'bad input', 'done'], { at: [12.4, -2.6], rows: 5, w: 3.4 }),
        ],
        links: [
          { id: 'l-else', from: 'try', to: 'else', kind: 'flow', arrow: true, label: 'no exception' },
          { id: 'l-exc', from: 'try', to: 'net', kind: 'dashed', color: 'rose', arrow: true },
          { id: 'l-fin1', from: 'else', to: 'fin', kind: 'flow', arrow: true },
          { id: 'l-fin2', from: 'net', to: 'fin', kind: 'flow', arrow: true },
        ],
        focus: ['else', 'fin', 'net', 'tok'],
        timeline: {
          tracks: [
            { target: 'tok', do: 'move', path: [START, [0, 0, 0.9], [ELSE[0], ELSE[1], 0.6], [FIN[0], FIN[1], 0.6]], at: 200, dur: 2400 },
            { target: 'else', do: 'pulse', at: 1200 },
            { target: 'fin', do: 'pulse', at: 2600 },
            { target: 'tok', do: 'move', path: [START, [0, 0, 0.9]], at: 3400, dur: 600 },
            { target: 'tok', do: 'hide', at: 4000, dur: 100 },
            { target: 'exc', do: 'show', at: 4000 },
            { target: 'exc', do: 'move', path: [[0, 0, 0.9], NETP], at: 4000, dur: 600, ease: 'in' },
            { target: 'exc', do: 'hide', at: 4700, dur: 150 },
            { target: 'tok', do: 'show', at: 4700 },
            { target: 'tok', do: 'move', path: [NETP, [FIN[0], FIN[1], 0.6]], at: 4700, dur: 1200 },
            { target: 'fin', do: 'pulse', at: 5900 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['got 7'], ['got 7', 'done'], ['got 7', 'done', 'bad input'], ['got 7', 'done', 'bad input', 'done']], at: 0, dur: 6500 },
          ],
          duration: 7400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Bare except',
      kind: 'problem',
      title: 'A bare except catches too much',
      learn: 3,
      body: [
        '`except:` with no type catches **everything**: the bad input you expected, but also a `NameError` from your own typo, and even **KeyboardInterrupt** when the user presses Ctrl-C to stop the program.',
        'The result is a program that hides its bugs and refuses to quit. Name the types you expect. If you truly need a catch-all, use `except Exception:`, which lets Ctrl-C through.',
      ],
      blocks: [
        { type: 'code', title: 'hidden_bug.py', code: 'try:\n    age = int(txet)   # typo!\nexcept:\n    print("Not a number")', runnable: false },
        { type: 'callout', tone: 'warn', text: 'Even a bare `except` cannot hide a **SyntaxError** in its own file: such a file never starts running.' },
      ],
      scene: {
        items: [
          tTry(),
          stmt('s1', 'int(txet)', 0),
          tNet({ label: 'except:  catches everything', color: 'rose', d: 3.2, at: [NET[0], NET[1] + 0.4] }),
          { id: 'e1', type: 'chip', at: [-1.8, NET[1] + 0.4, 0.85], text: 'ValueError', color: 'rose', upright: true, layer: 7, dim: false },
          { id: 'e2', type: 'chip', at: [0, NET[1] + 0.4, 0.85], text: 'NameError', color: 'rose', upright: true, layer: 7, dim: false },
          { id: 'e3', type: 'chip', at: [1.8, NET[1] + 0.4, 0.85], text: 'KeyboardInterrupt', color: 'rose', upright: true, layer: 7, dim: false },
          { id: 'b-hide', type: 'bubble', at: [0, NET[1] + 0.4, 2.0], text: 'your typo, silently swallowed', offset: [190, -75], size: 13, tone: 'dark' },
        ],
        links: [{ id: 'l-exc', from: 'try', to: 'net', kind: 'dashed', color: 'rose', arrow: true }],
        focus: ['net', 'e1', 'e2', 'e3'],
        timeline: {
          tracks: [
            { target: 'e1', do: 'show', at: 300 },
            { target: 'e1', do: 'move', path: [[0, 0, 1.0], [-1.8, NET[1] + 0.4, 0.85]], at: 300, dur: 800, ease: 'in' },
            { target: 'e2', do: 'show', at: 1400 },
            { target: 'e2', do: 'move', path: [[0, 0, 1.0], [0, NET[1] + 0.4, 0.85]], at: 1400, dur: 800, ease: 'in' },
            { target: 'b-hide', do: 'show', at: 2300 },
            { target: 'e3', do: 'show', at: 3000 },
            { target: 'e3', do: 'move', path: [[0, 0, 1.0], [1.8, NET[1] + 0.4, 0.85]], at: 3000, dur: 800, ease: 'in' },
            { target: 'net', do: 'pulse', at: 3900 },
          ],
          duration: 5600,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Handling exceptions, in short',
      body: [
        'Guard the risky line, catch the failures you expect by name, and let everything else surface — an unexpected error should be loud.',
      ],
      blocks: [
        { type: 'checklist', items: ['An exception in `try` jumps to the first matching `except`', 'The rest of the `try` block is skipped', 'Unmatched exceptions keep travelling outward', '`while True` + `try` re-asks until the input is valid', '`else` runs on success, `finally` always; avoid bare `except:`'] },
      ],
      scene: {
        items: [
          tTry(),
          stmt('s1', 'age = int(text)', -0.6),
          stmt('s2', 'print(age + 1)', 0.6),
          tNet(),
          tAfter(),
          tTok(AFT),
          tExc('ValueError', NETP, { opacity: 0 }),
        ],
        links: tLinks(),
        timeline: {
          tracks: [
            ...failRun(200),
            { target: 'exc', do: 'hide', at: 2300, dur: 200 },
            { target: 'tok', do: 'show', at: 2300 },
            { target: 'tok', do: 'move', path: [NETP, AFT], at: 2300, dur: 900 },
          ],
          duration: 4800,
        },
      },
    },
  ],
};

/* ════════════════════════ 6. raising-exceptions ════════════════════════ */

const GR_CODE = [
  'def check(grade):',
  '    if not 0 <= grade <= 5:',
  '        raise ValueError(f"bad grade: {grade}")',
  '    return grade',
  '',
  'def average(grades):',
  '    total = 0',
  '    for g in grades:',
  '        total += check(g)',
  '    return total / len(grades)',
  '',
  'try:',
  '    print(average([4, 5, 9]))',
  'except ValueError as e:',
  '    print("skipped:", e)',
];
const grCode = (extra = {}) => ({ id: 'code', type: 'code', at: [-0.4, -3.6], title: 'grades.py', lines: GR_CODE, fontSize: 11.5, lineH: 0.42, ...extra });
const grStack = (layers, extra = {}) => ({ id: 'calls', type: 'stack', at: [6.4, 0.8], w: 3.2, d: 1.6, layerH: 0.6, title: 'call stack', layers, minLayers: 3, mono: true, labelSize: 13, ...extra });
const G = {
  mod: { label: '<module> · try', color: 'sand' },
  avg: { label: 'average', color: 'peach' },
  chk: { label: 'check(g=9)', color: 'peach' },
};
const hotF = (f, color = 'rose') => ({ ...f, color });
const excObj = (extra = {}) => ({ id: 'eobj', type: 'box', at: [11.6, 3.0], w: 2.4, d: 1.4, h: 0.8, color: 'rose', label: 'ValueError', sub: 'object', labelSize: 14, ...extra });
const excTable = (extra = {}) => ({ id: 'eattrs', type: 'table', at: [12.2, -1.6], title: 'the exception object', color: 'rose', rows: [['type', 'ValueError'], ['args', "('bad grade: 9',)"], ['str(e)', "'bad grade: 9'"]], fontSize: 13, ...extra });

const HIER = {
  label: 'BaseException',
  color: 'gray',
  id: 'base',
  children: [
    {
      label: 'Exception',
      color: 'rose',
      id: 'exc',
      children: [
        { label: 'ArithmeticError', id: 'arith', color: 'peach', children: [{ label: 'ZeroDivisionError', id: 'zde', color: 'rose' }] },
        { label: 'LookupError', id: 'lookup', color: 'peach', children: [{ label: 'IndexError', id: 'idx', color: 'rose' }, { label: 'KeyError', id: 'key', color: 'rose' }] },
        { label: 'OSError', id: 'os', color: 'peach', children: [{ label: 'FileNotFoundError', id: 'fnf', color: 'rose' }] },
        { label: 'ValueError', id: 'val', color: 'rose' },
      ],
    },
    { label: 'KeyboardInterrupt', id: 'kbi', color: 'gray' },
  ],
};

const raisingExceptions = {
  id: 'raising-exceptions',
  title: 'Raising and Propagating Exceptions',
  summary:
    'Your own code can raise exceptions too. A raised exception climbs the call stack, frame by frame, until an except catches it — and except matches whole families of exception types.',
  minutes: 9,
  learn: [
    'raise creates and throws an exception object',
    'Exceptions travel up the call stack to a handler',
    'except … as e gives you the object',
    'The exception hierarchy decides what except matches',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'raise',
      kind: 'concept',
      title: 'raise reports a problem you detected',
      learn: 0,
      body: [
        'Python raises exceptions for problems *it* notices, like `int("x")`. Your function can do the same for problems only *you* can recognise: a grade of 9 is a valid `int`, but not a valid grade.',
        '`raise ValueError("bad grade: 9")` **creates** an exception object holding your message, then **throws** it: the function stops right there and returns nothing.',
      ],
      blocks: [
        { type: 'code', title: 'grades.py', code: GR_CODE.slice(0, 4).join('\n'), highlight: 3 },
        { type: 'callout', tone: 'tip', text: 'Pick the type that names the problem: `ValueError` for a bad value, `TypeError` for a wrong type. The message should say what was wrong.' },
      ],
      scene: {
        items: [
          grCode({ highlight: 3, lines: GR_CODE.slice(0, 4), fontSize: 13, lineH: 0.5, at: [0, -2.4] }),
          excObj({ at: [5.6, 1.6] }),
          { id: 'b-msg', type: 'bubble', at: [5.6, 1.6, 0.8], text: '"bad grade: 9"', offset: [130, -10], size: 13 },
        ],
        links: [{ id: 'l-new', from: { id: 'code', line: 3 }, to: 'eobj', kind: 'flow', arrow: true, label: 'creates' }],
        focus: ['eobj', 'code'],
        timeline: {
          tracks: [
            { target: 'code', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 0, dur: 2400 },
            { target: 'eobj', do: 'show', at: 1800 },
            { target: 'eobj', do: 'move', path: [[5.6, 1.6, 1.2], [5.6, 1.6, 0]], at: 1800, dur: 600, ease: 'out' },
            { target: 'b-msg', do: 'show', at: 2600 },
            { target: 'eobj', do: 'pulse', at: 3400 },
          ],
          duration: 5200,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Propagate',
      kind: 'how',
      title: 'The exception climbs the call stack',
      learn: 1,
      body: [
        '`check(9)` raises inside the top frame. `check` has no handler, so its frame is **abandoned**. The exception moves to the caller, `average`, in the middle of line 9 — no handler there either, so that frame goes too.',
        'In `<module>` the call sits inside `try … except ValueError`: a match. The unwinding **stops**, and the `except` block runs.',
      ],
      blocks: [
        { type: 'code', title: 'grades.py', code: GR_CODE.join('\n'), highlight: [3, 9, 13, 14] },
        { type: 'output', text: 'skipped: bad grade: 9' },
      ],
      scene: {
        items: [
          grCode({ highlight: 15 }),
          grStack([hotF(G.mod, 'mint')]),
          { id: 'exc', type: 'chip', at: [3.6, 0.8, 0.3], text: 'ValueError', color: 'rose', upright: true, layer: 7, dim: false },
          { id: 'term', type: 'screen', at: [11.2, -2.2], w: 4, rows: 2, lines: ['skipped: bad grade: 9'], title: 'Output' },
        ],
        links: [{ id: 'l-out', from: 'calls', to: 'term', kind: 'flow', arrow: true, color: 'mint' }],
        focus: ['calls', 'exc', 'code'],
        timeline: {
          tracks: [
            {
              target: 'calls',
              do: 'steps',
              prop: 'layers',
              values: [[G.mod], [G.mod, G.avg], [G.mod, G.avg, G.chk], [G.mod, G.avg, hotF(G.chk)], [G.mod, hotF(G.avg)], [hotF(G.mod, 'mint')], [hotF(G.mod, 'mint')]],
              at: 0,
              dur: 7000,
            },
            { target: 'code', do: 'steps', prop: 'highlight', values: [13, 9, 2, 3, 9, 14, 15], at: 0, dur: 7000 },
            { target: 'exc', do: 'show', at: 3000 },
            { target: 'exc', do: 'move', path: [[3.6, 0.8, 1.75], [3.6, 0.8, 1.1], [3.6, 0.8, 0.3]], at: 3300, dur: 2200, ease: 'linear' },
            { target: 'exc', do: 'set', prop: 'color', value: 'mint', at: 5300 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['skipped: bad grade: 9']], at: 0, dur: 12000 },
          ],
          duration: 8000,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'as e',
      kind: 'how',
      title: 'except … as e hands you the object',
      learn: 2,
      body: [
        '`except ValueError as e:` binds the name **e** to the exception object that arrived. The object carries the **type** and the **arguments** given to it; `str(e)` is the message.',
        'Printing `e` shows exactly what went wrong, so the user sees *bad grade: 9* instead of a generic *something failed*.',
      ],
      blocks: [
        { type: 'terminal', title: 'Inside the except block', lines: ['>>> type(e).__name__', "'ValueError'", '>>> e.args', "('bad grade: 9',)", '>>> str(e)', "'bad grade: 9'"] },
        { type: 'callout', tone: 'info', text: 'The name `e` is deleted when the `except` block ends, so use it inside the block.' },
      ],
      scene: {
        items: [
          excObj(),
          excTable({ highlight: 2 }),
          { id: 'n-e', type: 'tag', at: [8.4, 4.2], name: 'e', to: 'eobj' },
        ],
        links: [{ id: 'l-attrs', from: 'eobj', to: 'eattrs', kind: 'dashed' }],
        focus: ['eobj', 'eattrs', 'n-e'],
        timeline: {
          tracks: [
            { target: 'n-e', do: 'show', at: 500 },
            { target: 'eattrs', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 1200, dur: 1800, ease: 'linear' },
            { target: 'eattrs', do: 'steps', prop: 'highlight', values: [0, 1, 2], at: 1200, dur: 3000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Hierarchy',
      kind: 'concept',
      title: 'Exceptions form a family tree',
      learn: 3,
      body: [
        'Exception types are arranged in a **hierarchy**. `except LookupError:` catches a `LookupError` **and every type below it** — both `IndexError` and `KeyError`.',
        'Almost everything descends from **Exception**. `KeyboardInterrupt` (Ctrl-C) deliberately does not, so `except Exception:` lets the user still stop the program.',
      ],
      blocks: [
        { type: 'code', title: 'lookup.py', code: 'data = {"a": [1, 2]}\nfor key, i in [("a", 5), ("b", 0)]:\n    try:\n        print(data[key][i])\n    except LookupError as e:\n        print("missing:", type(e).__name__)' },
        { type: 'terminal', title: 'Output', lines: ['missing: IndexError', 'missing: KeyError'] },
      ],
      scene: {
        items: [
          { id: 'tree', type: 'tree', at: [4, 0], title: 'exception hierarchy (part)', root: HIER, highlight: ['lookup', 'idx', 'key'], fontSize: 12.5, gapX: 0.4 },
        ],
        focus: ['tree'],
        timeline: {
          tracks: [
            { target: 'tree', do: 'tween', prop: 'reveal', from: 1, to: 11, at: 200, dur: 2400, ease: 'linear' },
            { target: 'tree', do: 'steps', prop: 'highlight', values: [[], ['lookup', 'idx', 'key'], ['exc', 'arith', 'zde', 'lookup', 'idx', 'key', 'os', 'fnf', 'val'], ['lookup', 'idx', 'key']], at: 2800, dur: 4800 },
          ],
          duration: 8000,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Order',
      kind: 'problem',
      title: 'Specific except clauses go first',
      learn: 3,
      body: [
        'Clauses are tested top to bottom, and a general type matches its whole family. Put `except Exception` first and it catches the `FileNotFoundError` too — the specific clause below can **never** run.',
        'Python does not warn you. Order clauses from **most specific** to **most general**.',
      ],
      blocks: [
        { type: 'code', title: 'wrong order', code: 'try:\n    open("missing.txt")\nexcept Exception:\n    print("failed")    # always\nexcept FileNotFoundError:\n    print("no file")   # never', runnable: false },
      ],
      scene: {
        items: [
          { id: 'try', type: 'slab', at: [0, 0], w: 4.8, d: 2.4, h: 0.5, color: 'sand', label: 'try', labelSize: 16 },
          { id: 'net', type: 'slab', at: [0, 4.0], w: 4.8, d: 2.2, h: 0.5, color: 'mint', label: 'except Exception', labelSize: 16 },
          { id: 'net2', type: 'slab', at: [0, 7.2], w: 4.8, d: 2.2, h: 0.5, color: 'mint', label: 'except FileNotFoundError', labelSize: 15, opacity: 0.45 },
          { id: 'exc', type: 'chip', at: [0, 4.0, 0.85], text: 'FileNotFoundError', color: 'rose', upright: true, layer: 7, dim: false },
          { id: 'b-never', type: 'bubble', at: [1.6, 7.2, 0.5], text: 'never reached', offset: [130, 10], size: 13, tone: 'dark' },
        ],
        links: [
          { id: 'l-exc', from: 'try', to: 'net', kind: 'dashed', color: 'rose', arrow: true },
          { id: 'l-exc2', from: 'net', to: 'net2', kind: 'dashed', color: 'gray' },
        ],
        focus: ['net', 'exc', 'net2'],
        timeline: {
          tracks: [
            { target: 'exc', do: 'show', at: 400 },
            { target: 'exc', do: 'move', path: [[0, 0, 0.9], [0, 4.0, 0.85]], at: 400, dur: 900, ease: 'in' },
            { target: 'net', do: 'pulse', at: 1300 },
            { target: 'b-never', do: 'show', at: 2300 },
          ],
          duration: 4800,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Raise vs -1',
      kind: 'tradeoff',
      title: 'Raise instead of returning a fake value',
      learn: 1,
      body: [
        'A tempting alternative is to return a **sentinel** such as `-1` for bad input. But the caller must remember to check it every time — and if it forgets, the `-1` flows into the arithmetic and gives a **wrong answer with no error**.',
        'An exception cannot be ignored by accident: it climbs until something handles it, or it stops the program with a traceback that points at the problem.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'return -1', items: ['Easy to forget the check', '`(4 + 5 + -1) / 3` → 2.67, silently wrong', 'Fails far from the cause'] }, right: { title: 'raise ValueError', items: ['Cannot pass unnoticed', 'Handled where it makes sense', 'Traceback points at the cause'] } },
        { type: 'callout', tone: 'tip', text: 'Inside an `except` block, a bare `raise` re-raises the same exception — handy to log a problem and still pass it on.' },
      ],
      scene: {
        items: [
          { id: 'lane1', type: 'zone', at: [1.4, -0.6], w: 13.2, d: 2, color: 'gray', label: 'return -1' },
          { id: 'lane2', type: 'zone', at: [1.4, 2.8], w: 13.2, d: 2, color: 'accent', label: 'raise ValueError' },
          { id: 'f1', type: 'box', at: [0, -0.6], w: 1.8, d: 1.2, h: 0.6, color: 'lilac', label: 'check(9)', labelSize: 12 },
          { id: 'r1', type: 'box', at: [6, -0.6], w: 2.2, d: 1.2, h: 0.6, color: 'mint', label: 'avg 2.67', labelSize: 13 },
          { id: 'f2', type: 'box', at: [0, 2.8], w: 1.8, d: 1.2, h: 0.6, color: 'lilac', label: 'check(9)', labelSize: 12 },
          { id: 'r2', type: 'box', at: [6, 2.8], w: 2.2, d: 1.2, h: 0.6, color: 'mint', label: 'except', labelSize: 13 },
          { id: 'v1', type: 'chip', at: [3.6, -0.6, 0.6], text: '-1', color: 'gray', upright: true, layer: 7, dim: false },
          { id: 'v2', type: 'chip', at: [3.4, 2.8, 0.6], text: 'ValueError', color: 'rose', upright: true, layer: 7, dim: false },
          { id: 'b-wrong', type: 'bubble', at: [6.6, -0.6, 0.6], text: 'wrong, and nobody knows', offset: [110, -50], size: 13, tone: 'dark' },
        ],
        links: [
          { id: 'l1', from: 'f1', to: 'r1', kind: 'flow', arrow: true },
          { id: 'l2', from: 'f2', to: 'r2', kind: 'flow', arrow: true, color: 'rose' },
        ],
        focus: ['r1', 'r2', 'v1', 'v2'],
        timeline: {
          tracks: [
            { target: 'v1', do: 'move', path: [[0, -0.6, 0.6], [3.6, -0.6, 0.6]], at: 300, dur: 1400 },
            { target: 'v2', do: 'move', path: [[0, 2.8, 0.6], [3.4, 2.8, 0.6]], at: 300, dur: 1400 },
            { target: 'r1', do: 'steps', prop: 'label', values: ['avg ?', 'avg 2.67'], at: 0, dur: 3600 },
            { target: 'b-wrong', do: 'show', at: 2000 },
            { target: 'r2', do: 'pulse', at: 1800 },
          ],
          duration: 5000,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Raising exceptions, in short',
      body: [
        'Detect the problem where it happens and **raise**; handle it where you know what to do about it. In between, the exception travels up the stack on its own.',
      ],
      blocks: [
        { type: 'checklist', items: ['`raise ValueError("message")` creates and throws an exception', 'Frames without a matching handler are abandoned, one by one', '`except T as e` binds `e` to the exception object', '`except T` also catches every subclass of `T`', 'Specific clauses first; raise rather than return a fake value'] },
      ],
      scene: {
        items: [grStack([G.mod, G.avg, G.chk]), { id: 'exc', type: 'chip', at: [3.6, 0.8, 0.3], text: 'ValueError', color: 'rose', upright: true, layer: 7, dim: false }, { id: 'term', type: 'screen', at: [11.2, -2.2], w: 4, rows: 2, lines: ['skipped: bad grade: 9'], title: 'Output' }],
        links: [{ id: 'l-out', from: 'calls', to: 'term', kind: 'flow', arrow: true, color: 'mint' }],
        timeline: {
          tracks: [
            { target: 'calls', do: 'steps', prop: 'layers', values: [[G.mod, G.avg, hotF(G.chk)], [G.mod, hotF(G.avg)], [hotF(G.mod, 'mint')]], at: 300, dur: 3000 },
            { target: 'exc', do: 'move', path: [[3.6, 0.8, 1.75], [3.6, 0.8, 0.3]], at: 300, dur: 2200, ease: 'linear' },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['skipped: bad grade: 9']], at: 0, dur: 5000 },
          ],
          duration: 4800,
        },
      },
    },
  ],
};

/* ════════════════════════ 7. scope-legb ════════════════════════ */

// Four namespace tables side by side, searched left to right: L → E → G → B.
// A lookup chip walks along the front of them and stops at the first table holding the name.
// +x −y runs straight right on screen, so the four tables stand in one row, left to right
const NS = { L: [0, 0], E: [2.7, -2.7], G: [5.4, -5.4], B: [8.1, -8.1] };
const FRONT = 2.0; // the lookup lane runs this far in front of the tables
const nsT = (k, title, rows, color, extra = {}) => ({ id: `ns-${k}`, type: 'table', at: NS[k], title, color, rows, w: 3.8, minRows: 3, fontSize: 13.5, rowH: 0.52, ...extra });
const BUILTINS = [['print', '<built-in>'], ['len', '<built-in>'], ['ValueError', '<class>']];
const nsL = (rows = [], extra = {}) => nsT('L', 'local · inner()', rows, 'peach', extra);
const nsE = (rows = [], extra = {}) => nsT('E', 'enclosing · outer()', rows, 'lilac', extra);
const nsG = (rows = [], extra = {}) => nsT('G', 'global · module', rows, 'sky', extra);
const nsB = (rows = BUILTINS, extra = {}) => nsT('B', 'built-in', rows, 'gray', extra);
const nsLinks = [
  { id: 'l-le', from: 'ns-L', to: 'ns-E', kind: 'line', arrow: true },
  { id: 'l-eg', from: 'ns-E', to: 'ns-G', kind: 'line', arrow: true },
  { id: 'l-gb', from: 'ns-G', to: 'ns-B', kind: 'line', arrow: true },
];
const lookAt = (k) => [NS[k][0] + FRONT, NS[k][1] + FRONT, 0];
const lookChip = (text, k, extra = {}) => ({ id: 'look', type: 'chip', at: lookAt(k), text, color: 'accent', upright: true, layer: 7, dim: false, ...extra });
// walk the chip through the given tables, one per `dt` ms
const walk = (keys, t0, dt = 900) => keys.slice(1).map((k, i) => ({ target: 'look', do: 'move', path: [lookAt(keys[i]), lookAt(k)], at: t0 + i * dt, dur: dt * 0.6 }));
const sOut = (lines, extra = {}) => ({ id: 'term', type: 'screen', at: [9.8, 3.0], w: 3.6, rows: 2, title: 'Output', lines, ...extra });

const LEGB_CODE = 'x = "global"\n\ndef outer():\n    x = "enclosing"\n    def inner():\n        print(x)\n    inner()\n\nouter()';

const scopeLegb = {
  id: 'scope-legb',
  title: 'Scope: Local, Enclosing, Global, Built-in',
  summary:
    'When Python meets a name, it searches four namespaces in a fixed order — Local, Enclosing, Global, Built-in — and stops at the first match. Assignment decides which namespace a name belongs to.',
  minutes: 10,
  learn: [
    'The LEGB order and first-match lookup',
    'Assignment makes a name local — at compile time',
    'global and nonlocal rebind outer names',
    'Why passing data beats shared globals',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Four tables',
      kind: 'concept',
      title: 'Four namespaces, searched in order',
      learn: 0,
      body: [
        'A running function can see names from up to four **namespaces**: its own **L**ocals, the locals of any **E**nclosing function it is defined in, the module’s **G**lobals, and Python’s **B**uilt-ins (`print`, `len`, …).',
        'To evaluate a name, Python searches them in exactly that order: **L → E → G → B**.',
      ],
      blocks: [{ type: 'code', title: 'legb.py', code: LEGB_CODE }],
      scene: {
        items: [nsL(), nsE([['x', "'enclosing'"], ['inner', '<function>']]), nsG([['x', "'global'"], ['outer', '<function>']]), nsB()],
        links: nsLinks,
        focus: ['ns-L', 'ns-E', 'ns-G', 'ns-B'],
        timeline: {
          tracks: [
            { target: 'ns-B', do: 'show', at: 200 },
            { target: 'ns-G', do: 'show', at: 900 },
            { target: 'ns-E', do: 'show', at: 1600 },
            { target: 'ns-L', do: 'show', at: 2300 },
            { target: 'ns-L', do: 'pulse', at: 3200 },
            { target: 'ns-E', do: 'pulse', at: 3600 },
            { target: 'ns-G', do: 'pulse', at: 4000 },
            { target: 'ns-B', do: 'pulse', at: 4400 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'First match',
      kind: 'example',
      title: 'Lookup stops at the first match',
      learn: 0,
      body: [
        '`inner` prints `x`. Its local table has no `x`, so Python moves on to the enclosing table — and finds `x = "enclosing"` there. The search **stops**.',
        'The global `x` is never consulted. A nearer name **shadows** a farther one with the same spelling.',
      ],
      blocks: [{ type: 'code', title: 'legb.py', code: LEGB_CODE, highlight: 6 }, { type: 'output', text: 'enclosing' }],
      scene: {
        items: [nsL(), nsE([['x', "'enclosing'"], ['inner', '<function>']], { highlight: 0 }), nsG([['x', "'global'"], ['outer', '<function>']]), nsB(), lookChip('x?', 'E'), sOut(['enclosing'])],
        links: nsLinks,
        focus: ['look', 'ns-L', 'ns-E'],
        timeline: {
          tracks: [
            { target: 'look', do: 'set', prop: 'color', value: 'accent', at: 0 },
            { target: 'ns-L', do: 'blink', times: 2, at: 500, dur: 500 },
            ...walk(['L', 'E'], 1200),
            { target: 'ns-E', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 3600 },
            { target: 'look', do: 'set', prop: 'color', value: 'mint', at: 1800 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['enclosing']], at: 0, dur: 4800 },
          ],
          duration: 5200,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Built-ins',
      kind: 'problem',
      title: 'Built-ins come last — and can be hidden',
      learn: 0,
      body: [
        '`len` is not in L, E or G, so normally the search ends in **built-ins**. But assign `len = 5` at the top of your file and the search stops at **G**: `len("abc")` now tries to call the integer 5.',
        'Never reuse built-in names such as `list`, `str`, `sum`, `input` or `len` for your own variables.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> len = 5', '>>> len("abc")', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "TypeError: 'int' object is not callable", '>>> del len', '>>> len("abc")', '3'] },
      ],
      scene: {
        items: [nsL([], { opacity: 0.5, title: 'local · none' }), nsE([], { opacity: 0.5, title: 'enclosing · none' }), nsG([['len', '5']], { highlight: 0 }), nsB(BUILTINS, { highlight: 1 }), lookChip('len?', 'G', { color: 'rose' })],
        links: nsLinks,
        focus: ['look', 'ns-G', 'ns-B'],
        timeline: {
          tracks: [
            { target: 'ns-G', do: 'steps', prop: 'rows', values: [[], [['len', '5']]], at: 0, dur: 6400 },
            { target: 'look', do: 'move', path: [lookAt('L'), lookAt('G')], at: 200, dur: 900 },
            { target: 'look', do: 'move', path: [lookAt('G'), lookAt('B')], at: 1300, dur: 700 },
            { target: 'ns-B', do: 'steps', prop: 'highlight', values: [-1, 1, -1], at: 0, dur: 4800 },
            { target: 'look', do: 'move', path: [lookAt('L'), lookAt('G')], at: 3500, dur: 900 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'mint', 'accent', 'rose'], at: 0, dur: 5600 },
            { target: 'ns-G', do: 'steps', prop: 'highlight', values: [-1, 0], at: 3200, dur: 2400 },
          ],
          duration: 6400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Unbound',
      kind: 'how',
      title: 'An assignment makes the name local',
      learn: 1,
      body: [
        'Python decides each name’s scope **when it compiles the function**, not line by line. Any assignment to `count` anywhere in `bump` — here `count += 1` — makes `count` **local** for the whole function.',
        'So at run time the lookup stops at the local table, finds the slot still **empty**, and raises **UnboundLocalError**. It does not fall back to the global `count`.',
      ],
      blocks: [
        { type: 'code', title: 'counter.py', code: 'count = 0\n\ndef bump():\n    count += 1   # local!\n\nbump()', highlight: 4, runnable: false },
        { type: 'terminal', title: 'Terminal', lines: ['Traceback (most recent call last):', '    count += 1   # local!', '    ^^^^^', "UnboundLocalError: cannot access local variable 'count' where it is not associated with a value"] },
      ],
      scene: {
        items: [nsL([['count', '(empty)']], { title: 'local · bump()', highlight: 0 }), nsE([], { opacity: 0.5, title: 'enclosing · none' }), nsG([['count', '0'], ['bump', '<function>']]), nsB(), lookChip('count?', 'L', { color: 'rose' })],
        links: nsLinks,
        focus: ['look', 'ns-L'],
        timeline: {
          tracks: [
            { target: 'ns-L', do: 'steps', prop: 'rows', values: [[], [['count', '(empty)']]], at: 0, dur: 1800 },
            { target: 'ns-L', do: 'pulse', at: 900 },
            { target: 'look', do: 'show', at: 1800 },
            { target: 'look', do: 'move', path: [[NS.L[0] + FRONT - 1.8, NS.L[1] + FRONT + 1.8, 0], lookAt('L')], at: 1800, dur: 700 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'rose'], at: 1800, dur: 1600 },
            { target: 'ns-L', do: 'steps', prop: 'highlight', values: [-1, 0], at: 1800, dur: 1600 },
          ],
          duration: 5200,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'global',
      kind: 'how',
      title: 'global: rebind the module’s name',
      learn: 2,
      body: [
        '`global count` tells the compiler: in this function, `count` means the **global** name. No local slot is made; reading and assigning both go straight to the global table.',
        'Each call now changes the module-level `count`. It works — but see the next step for why it is rarely the best design.',
      ],
      blocks: [
        { type: 'code', title: 'counter.py', code: 'count = 0\n\ndef bump():\n    global count\n    count += 1\n\nbump()\nbump()\nprint(count)', highlight: 4 },
        { type: 'output', text: '2' },
      ],
      scene: {
        items: [nsL([], { title: 'local · bump()' }), nsE([], { opacity: 0.5, title: 'enclosing · none' }), nsG([['count', '2'], ['bump', '<function>']], { highlight: 0 }), nsB(), lookChip('count', 'G', { color: 'mint' }), sOut(['2'])],
        links: [{ id: 'l-glob', from: 'ns-L', to: 'ns-G', kind: 'flow', arrow: true, label: 'global count', via: [[NS.L[0] + FRONT + 1.2, NS.L[1] + FRONT + 1.2], [NS.G[0] + FRONT + 1.2, NS.G[1] + FRONT + 1.2]] }],
        focus: ['look', 'ns-G', 'ns-L'],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [lookAt('L'), lookAt('G')], at: 300, dur: 900 },
            { target: 'ns-G', do: 'steps', prop: 'rows', values: [[['count', '0'], ['bump', '<function>']], [['count', '1'], ['bump', '<function>']], [['count', '2'], ['bump', '<function>']]], at: 0, dur: 4200 },
            { target: 'look', do: 'move', path: [lookAt('L'), lookAt('G')], at: 1700, dur: 900 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['2']], at: 0, dur: 6400 },
          ],
          duration: 5400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'nonlocal',
      kind: 'depth',
      title: 'nonlocal: rebind the enclosing name',
      learn: 2,
      body: [
        '`nonlocal n` does the same for an **enclosing** function’s name. Here `step` updates the `n` that lives in `counter`’s namespace.',
        'That namespace outlives the call to `counter`: the returned `step` keeps it alive, so `n` remembers its value between calls.',
      ],
      blocks: [
        { type: 'code', title: 'closure.py', code: 'def counter():\n    n = 0\n    def step():\n        nonlocal n\n        n += 1\n        return n\n    return step\n\ntick = counter()\nprint(tick(), tick())', highlight: 4 },
        { type: 'output', text: '1 2' },
      ],
      scene: {
        items: [
          nsL([], { title: 'local · step()' }),
          nsE([['n', '2'], ['step', '<function>']], { title: 'enclosing · counter()', highlight: 0 }),
          nsG([['counter', '<function>'], ['tick', '<function>']]),
          nsB(),
          lookChip('n', 'E', { color: 'mint' }),
          sOut(['1 2']),
        ],
        links: [{ id: 'l-nl', from: 'ns-L', to: 'ns-E', kind: 'flow', arrow: true, label: 'nonlocal n' }],
        focus: ['look', 'ns-E', 'ns-L'],
        timeline: {
          tracks: [
            { target: 'look', do: 'move', path: [lookAt('L'), lookAt('E')], at: 300, dur: 800 },
            { target: 'ns-E', do: 'steps', prop: 'rows', values: [[['n', '0'], ['step', '<function>']], [['n', '1'], ['step', '<function>']], [['n', '2'], ['step', '<function>']]], at: 0, dur: 4200 },
            { target: 'look', do: 'move', path: [lookAt('L'), lookAt('E')], at: 1700, dur: 800 },
            { target: 'term', do: 'steps', prop: 'lines', values: [[], ['1'], ['1 2']], at: 0, dur: 4200 },
          ],
          duration: 5400,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Pass data',
      kind: 'tradeoff',
      title: 'Pass data in, return results out',
      learn: 3,
      body: [
        'Functions that read and rebind globals are **coupled** through hidden state: to understand one, you must know every other function that touches the same global, and in what order they ran.',
        'Instead, pass what a function needs as **arguments** and **return** what it produces. A small `main()` then wires the steps together in plain sight.',
      ],
      blocks: [
        { type: 'code', title: 'pipeline.py', code: 'def read_grades(text):\n    return [int(p) for p in text.split(";")]\n\ndef average(grades):\n    return sum(grades) / len(grades)\n\ndef main():\n    grades = read_grades("4;5;3")\n    print(average(grades))\n\nmain()' },
        { type: 'output', text: '4.0' },
        { type: 'callout', tone: 'tip', text: 'Globals are fine for **constants** that never change, written in capitals: `MAX_GRADE = 5`.' },
      ],
      scene: {
        items: [
          nsG([['read_grades', '<function>'], ['average', '<function>'], ['main', '<function>']], { at: [-1.4, -5.4] }),
          { id: 'f-read', type: 'box', at: [0, 0], w: 2.6, d: 1.4, h: 0.6, color: 'lilac', label: 'read_grades', labelSize: 13 },
          { id: 'f-avg', type: 'box', at: [3.4, -3.4], w: 2.6, d: 1.4, h: 0.6, color: 'lilac', label: 'average', labelSize: 13 },
          { id: 'f-print', type: 'box', at: [6.8, -6.8], w: 2.6, d: 1.4, h: 0.6, color: 'paper', label: 'print', labelSize: 13 },
          { id: 'val', type: 'chip', at: [6.8, -6.8, 0.6], text: '4.0', color: 'mint', upright: true, layer: 7, dim: false },
        ],
        links: [
          { id: 'l-a', from: 'f-read', to: 'f-avg', kind: 'flow', arrow: true, label: 'returns [4, 5, 3]' },
          { id: 'l-b', from: 'f-avg', to: 'f-print', kind: 'flow', arrow: true, label: 'returns 4.0' },
        ],
        focus: ['f-read', 'f-avg', 'f-print', 'val'],
        timeline: {
          tracks: [
            { target: 'val', do: 'steps', prop: 'text', values: ['"4;5;3"', '[4, 5, 3]', '4.0'], at: 0, dur: 4200 },
            { target: 'val', do: 'steps', prop: 'color', values: ['butter', 'peach', 'mint'], at: 0, dur: 4200 },
            { target: 'val', do: 'move', path: [[-2.4, 2.4, 0.6], [0, 0, 0.6]], at: 200, dur: 900 },
            { target: 'val', do: 'move', path: [[0, 0, 0.6], [3.4, -3.4, 0.6]], at: 1400, dur: 1000 },
            { target: 'val', do: 'move', path: [[3.4, -3.4, 0.6], [6.8, -6.8, 0.6]], at: 2800, dur: 1000 },
            { target: 'f-print', do: 'pulse', at: 3900 },
          ],
          duration: 5400,
        },
      },
    },

    /* 8 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Scope, in short',
      body: [
        'Reading a name searches **L → E → G → B** and takes the first match. Assigning a name makes it local unless `global` or `nonlocal` says otherwise.',
      ],
      blocks: [
        { type: 'checklist', items: ['Lookup order: local, enclosing, global, built-in', 'The first match wins; nearer names shadow farther ones', 'Any assignment in a function makes the name local (decided at compile time)', '`global` / `nonlocal` rebind outer names — use sparingly', 'Prefer parameters and return values to shared globals'] },
      ],
      scene: {
        items: [nsL(), nsE([['x', "'enclosing'"], ['inner', '<function>']]), nsG([['x', "'global'"], ['outer', '<function>']]), nsB(), lookChip('print?', 'B', { color: 'mint' })],
        links: nsLinks,
        timeline: {
          tracks: [
            ...walk(['L', 'E', 'G', 'B'], 300, 1000),
            { target: 'ns-B', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 6000 },
            { target: 'look', do: 'steps', prop: 'color', values: ['accent', 'mint'], at: 0, dur: 6000 },
          ],
          duration: 5400,
        },
      },
    },
  ],
};

export default {
  id: 'files-errors',
  number: 6,
  title: 'Files & Errors',
  icon: 'file',
  summary: 'Reading and writing files, and handling exceptions gracefully.',
  source: 'MOOC.fi part 6',
  lessons: [readingFiles, csvFiles, writingFiles, withStatement, exceptions, raisingExceptions, scopeLegb],
};
