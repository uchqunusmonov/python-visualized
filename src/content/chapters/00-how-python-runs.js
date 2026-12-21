// Chapter 00 — How Python Runs Your Code
import groupA from "./parts/00a.js";
import groupB from "./parts/00b.js";
// The sample lesson below is the quality bar for every other lesson (see docs/AUTHORING.md).

/* ───────── shared pieces of the "From Source to Output" world ───────── */

const SOURCE = ['greeting = "Hello"', 'print(greeting + ", world!")'];

// The same few objects appear in most steps; keeping their ids stable makes them
// glide between steps instead of popping.
const src = (extra = {}) => ({ id: 'src', type: 'file', at: [-0.6, 1.4], name: 'hello.py', ...extra });
const editor = (extra = {}) => ({ id: 'editor', type: 'code', at: [2.6, -2.2], title: 'hello.py', lines: SOURCE, ...extra });
const cpython = (extra = {}) => ({ id: 'cpython', type: 'machine', at: [4.6, 1.6], w: 3.4, d: 3.4, label: 'CPython', ...extra });

// Tokens of the two source lines, colored by token type.
const T = {
  name: 'sky', op: 'gray', str: 'butter', kw: 'lilac', nl: 'paper',
};
const TOKENS_1 = [
  { v: 'greeting', color: T.name }, { v: '=', color: T.op }, { v: '"Hello"', color: T.str }, { v: 'NEWLINE', color: T.nl },
];
const TOKENS_2 = [
  { v: 'print', color: T.name }, { v: '(', color: T.op }, { v: 'greeting', color: T.name }, { v: '+', color: T.op },
  { v: '", world!"', color: T.str }, { v: ')', color: T.op }, { v: 'NEWLINE', color: T.nl },
];

// The bytecode CPython 3.12 produces for hello.py (housekeeping instructions left out).
const BYTECODE = [
  ['LOAD_CONST', "'Hello'"],
  ['STORE_NAME', 'greeting'],
  ['LOAD_NAME', 'print'],
  ['LOAD_NAME', 'greeting'],
  ['LOAD_CONST', "', world!'"],
  ['BINARY_OP', '+'],
  ['CALL', '1'],
  ['POP_TOP', ''],
  ['RETURN_CONST', 'None'],
];

// What the value stack, the names and the screen look like after each instruction.
const S = (label, color) => ({ label, color });
const RUN = [
  { stack: [S("'Hello'", 'butter')], names: [], out: [] },
  { stack: [], names: [['greeting', "'Hello'"]], out: [] },
  { stack: [S('print', 'lilac')], names: [['greeting', "'Hello'"]], out: [] },
  { stack: [S('print', 'lilac'), S("'Hello'", 'butter')], names: [['greeting', "'Hello'"]], out: [] },
  { stack: [S('print', 'lilac'), S("'Hello'", 'butter'), S("', world!'", 'butter')], names: [['greeting', "'Hello'"]], out: [] },
  { stack: [S('print', 'lilac'), S("'Hello, world!'", 'peach')], names: [['greeting', "'Hello'"]], out: [] },
  { stack: [S('None', 'gray')], names: [['greeting', "'Hello'"]], out: ['Hello, world!'] },
  { stack: [], names: [['greeting', "'Hello'"]], out: ['Hello, world!'] },
  { stack: [], names: [['greeting', "'Hello'"]], out: ['Hello, world!'] },
];
const TICK = 950; // ms per instruction in the PVM step

const ast = {
  label: 'Module',
  color: 'gray',
  children: [
    {
      label: 'Assign',
      color: 'peach',
      children: [
        { label: 'greeting', color: 'sky' },
        { label: "'Hello'", color: 'butter' },
      ],
    },
    {
      label: 'Expr',
      color: 'peach',
      children: [
        {
          label: 'Call',
          color: 'lilac',
          children: [
            { label: 'print', color: 'sky' },
            {
              label: 'BinOp +',
              color: 'mint',
              children: [
                { label: 'greeting', color: 'sky' },
                { label: "', world!'", color: 'butter' },
              ],
            },
          ],
        },
      ],
    },
  ],
};

/* ───────── the lesson ───────── */

const sourceToOutput = {
  id: 'source-to-output',
  title: 'From Source to Output',
  summary:
    'What really happens between typing python3 hello.py and seeing Hello, world! — the journey from text, to tokens, to a tree, to bytecode, to a running program.',
  minutes: 9,
  learn: [
    'A program is plain text in a .py file',
    'How CPython turns text into tokens and a tree',
    'What bytecode is, and where .pyc files come from',
    'How the Python Virtual Machine runs bytecode',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Just text',
      kind: 'concept',
      title: 'A program is just a text file',
      learn: 0,
      body: [
        'A Python program starts life as **plain text**: lines of characters saved in a file whose name ends in `.py`. You could write it in any text editor.',
        'Here is a two-line program. Nothing has run yet — to the computer this is no different from a shopping list.',
      ],
      blocks: [
        { type: 'code', title: 'hello.py', code: SOURCE.join('\n') },
        { type: 'callout', tone: 'info', text: 'The program that reads and runs this text is the **Python interpreter**. The standard one, written in C, is called **CPython**.' },
      ],
      scene: {
        items: [
          { id: 'folder', type: 'zone', at: [-0.6, 1.6], w: 3.2, d: 3.4, label: 'my-project/', color: 'accent' },
          src(),
          editor({ highlight: 0 }),
          { id: 'b-text', type: 'bubble', at: [-0.6, 1.4, 1.8], text: 'just characters', offset: [-70, -60] },
        ],
        links: [{ id: 'l-open', from: 'src', to: 'editor', kind: 'dashed', route: 'yx', label: 'open in an editor' }],
        focus: ['src', 'editor'],
        timeline: {
          tracks: [
            { target: 'editor', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 300, dur: 1400, ease: 'linear' },
            { target: 'editor', do: 'steps', prop: 'highlight', values: [1, 2, 0], at: 2000, dur: 2400 },
            { target: 'src', do: 'pulse', at: 4600 },
          ],
          duration: 5600,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Run it',
      kind: 'how',
      title: 'Running it hands the text to CPython',
      body: [
        'When you type `python3 hello.py` in a terminal, the operating system starts **CPython** and gives it the name of your file.',
        'CPython opens `hello.py` and reads it from top to bottom as text. Before anything can run, it has to *understand* that text — and that happens in a few clear stages.',
      ],
      blocks: [
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 hello.py', 'Hello, world!'] },
        {
          type: 'sequence',
          items: ['**Tokenize** — chop the text into words', '**Parse** — arrange the words into a tree', '**Compile** — turn the tree into bytecode', '**Execute** — the virtual machine runs the bytecode'],
        },
      ],
      scene: {
        items: [
          { id: 'folder', type: 'zone', at: [-0.6, 1.6], w: 3.2, d: 3.4, label: 'my-project/', color: 'accent' },
          src(),
          editor({ highlight: 0, opacity: 0.9 }),
          cpython({ chipLabel: 'python3', busy: true }),
          { id: 'term', type: 'screen', at: [9.2, -0.8], w: 4.4, lines: [], rows: 4, title: 'Terminal' },
          { id: 'line1', type: 'chip', at: [-0.6, 1.4, 1.9], text: 'greeting = …', color: 'sky', size: 'sm', opacity: 0, dim: false },
          { id: 'line2', type: 'chip', at: [-0.6, 1.4, 1.9], text: 'print(…)', color: 'sky', size: 'sm', opacity: 0, dim: false },
        ],
        links: [
          { id: 'l-read', from: 'src', to: 'cpython', kind: 'flow', label: 'reads' },
          { id: 'l-cmd', from: 'term', to: 'cpython', kind: 'dashed', route: 'yx', label: 'starts' },
        ],
        focus: ['cpython', 'term', 'src'],
        timeline: {
          tracks: [
            { target: 'term', do: 'type', text: '$ python3 hello.py', at: 200, dur: 1300 },
            { target: 'cpython', do: 'pulse', at: 1600 },
            { target: 'line1', do: 'show', at: 1900 },
            { target: 'line1', do: 'move', path: [[-0.6, 1.4, 1.9], [1.6, 1.5, 1.6], [4.6, 1.6, 1.25]], at: 1900, dur: 1500 },
            { target: 'line1', do: 'hide', at: 3400, dur: 300 },
            { target: 'line2', do: 'show', at: 2500 },
            { target: 'line2', do: 'move', path: [[-0.6, 1.4, 1.9], [1.6, 1.5, 1.6], [4.6, 1.6, 1.25]], at: 2500, dur: 1500 },
            { target: 'line2', do: 'hide', at: 4000, dur: 300 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Tokenize',
      kind: 'how',
      title: 'Tokenize: text becomes tokens',
      body: [
        'First, the **tokenizer** scans the characters and groups them into **tokens** — the words and punctuation of Python.',
        '`greeting` is a **NAME**, `=` and `+` are **operators**, `"Hello"` is a **STRING**, and the end of each line becomes a **NEWLINE** token. Spaces between tokens are thrown away.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Text', 'Token type'],
          rows: [['`greeting`', 'NAME'], ['`=` `(` `+` `)`', 'OP'], ['`"Hello"`', 'STRING'], ['end of line', 'NEWLINE']],
        },
        { type: 'callout', tone: 'tip', text: 'You can watch this yourself: `python3 -m tokenize hello.py` prints every token.' },
      ],
      scene: {
        items: [
          editor({ at: [1.2, -2.2] }),
          cpython({ chipLabel: 'tokenize', busy: true }),
          { id: 'tokens1', type: 'cells', at: [3.2, 5.6], values: TOKENS_1, indices: false, label: 'line 1', fontSize: 12.5 },
          { id: 'tokens2', type: 'cells', at: [5.0, 7.4], values: TOKENS_2, indices: false, label: 'line 2', fontSize: 12.5 },
        ],
        links: [
          { id: 'l-tok', from: 'editor', to: 'cpython', kind: 'flow', route: 'yx' },
          { id: 'l-tok-out', from: 'cpython', to: 'tokens1', kind: 'flow', arrow: true },
        ],
        focus: ['tokens1', 'tokens2', 'cpython'],
        timeline: {
          tracks: [
            { target: 'editor', do: 'steps', prop: 'highlight', values: [1, 2], at: 200, dur: 3600 },
            { target: 'tokens1', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 300, dur: 1500, ease: 'linear' },
            { target: 'tokens2', do: 'tween', prop: 'reveal', from: 0, to: 7, at: 2000, dur: 1800, ease: 'linear' },
          ],
          duration: 5600,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Parse',
      kind: 'how',
      title: 'Parse: tokens become a tree',
      learn: 1,
      body: [
        'Next, the **parser** checks that the tokens follow Python’s grammar and arranges them into an **abstract syntax tree** (AST).',
        'The tree captures *meaning*: line 1 is an **assignment** of `\'Hello\'` to the name `greeting`; line 2 is a **call** to `print` whose argument is a **sum**.',
        'If the tokens break the grammar — say, a missing `)` — this is where you get a `SyntaxError`, before a single line runs.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'peek at the tree', code: 'import ast\nprint(ast.dump(ast.parse(open("hello.py").read()), indent=2))' },
      ],
      scene: {
        items: [
          cpython({ at: [-0.6, 4.6], w: 2.8, d: 2.8, chipLabel: 'parse', busy: true }),
          { id: 'tokens1', type: 'cells', at: [4.2, 6.2], values: TOKENS_1, indices: false, fontSize: 12, size: 0.8 },
          { id: 'tokens2', type: 'cells', at: [5.4, 7.6], values: TOKENS_2, indices: false, fontSize: 12, size: 0.8 },
          { id: 'ast', type: 'tree', at: [4.4, 0.4], root: ast, title: 'abstract syntax tree' },
        ],
        links: [
          { id: 'l-tokin', from: 'tokens1', to: 'cpython', kind: 'flow', arrow: true },
          { id: 'l-parse', from: 'cpython', to: 'ast', kind: 'flow', route: 'yx', arrow: true },
        ],
        focus: ['ast'],
        timeline: {
          tracks: [
            { target: 'ast', do: 'tween', prop: 'reveal', from: 0, to: 10, at: 200, dur: 2600, ease: 'linear' },
            { target: 'ast', do: 'steps', prop: 'highlight', values: [[], ['Assign'], ['Call'], ['BinOp +'], []], at: 3000, dur: 3400 },
          ],
          duration: 7200,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Compile',
      kind: 'how',
      title: 'Compile: the tree becomes bytecode',
      learn: 2,
      body: [
        'The **compiler** walks the tree and writes out **bytecode**: a flat list of tiny instructions for an imaginary computer. Each one does a single small job — load a value, store a name, add two things, call a function.',
        'Bytecode is not machine code for your CPU. It is the private language of the **Python Virtual Machine**, which we meet next.',
      ],
      blocks: [
        { type: 'terminal', title: 'python3 -m dis hello.py (shortened)', lines: ['LOAD_CONST     0 (\'Hello\')', 'STORE_NAME     0 (greeting)', 'LOAD_NAME      1 (print)', 'LOAD_NAME      0 (greeting)', "LOAD_CONST     1 (', world!')", 'BINARY_OP      0 (+)', 'CALL           1', 'POP_TOP', 'RETURN_CONST   2 (None)'] },
        { type: 'callout', tone: 'info', title: 'Where do .pyc files come from?', text: 'When you **import** a module, CPython saves its bytecode in a `__pycache__` folder as a `.pyc` file, so the next run can skip tokenizing, parsing and compiling. The script you run directly is compiled fresh each time.' },
      ],
      scene: {
        items: [
          { id: 'ast-box', type: 'box', at: [0.2, 1.6], w: 1.6, d: 1.6, h: 1.1, color: 'lilac', label: 'AST', title: 'tree' },
          cpython({ chipLabel: 'compile', busy: true }),
          { id: 'bytecode', type: 'table', at: [9.4, -0.6], w: 4.6, title: 'bytecode', rows: BYTECODE },
          { id: 'pyc', type: 'file', at: [2.4, 6.4], name: '__pycache__/….pyc', kind: 'pyc', opacity: 0.9 },
          { id: 'b-pyc', type: 'bubble', at: [2.4, 6.4, 1.8], text: 'cached for imported modules', offset: [-120, -30], size: 13 },
        ],
        links: [
          { id: 'l-in', from: 'ast-box', to: 'cpython', kind: 'flow', arrow: true },
          { id: 'l-out', from: 'cpython', to: 'bytecode', kind: 'pipe', route: 'xy', arrow: true },
          { id: 'l-pyc', from: 'cpython', to: 'pyc', kind: 'dashed', route: 'yx' },
        ],
        focus: ['bytecode', 'cpython'],
        timeline: {
          tracks: [
            { target: 'ast-box', do: 'pulse', at: 200 },
            { target: 'bytecode', do: 'tween', prop: 'reveal', from: 0, to: 9, at: 700, dur: 2700, ease: 'linear' },
            { target: 'pyc', do: 'pulse', at: 3800 },
          ],
          duration: 7400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Execute',
      kind: 'example',
      title: 'The PVM runs the bytecode',
      learn: 3,
      body: [
        'Now the **Python Virtual Machine** (PVM) — a loop inside CPython — runs the instructions one at a time. It keeps a **value stack**: instructions push values onto it and pop them off.',
        '`STORE_NAME` pops `\'Hello\'` and binds the name `greeting` to it. `BINARY_OP +` pops two strings and pushes their sum. `CALL 1` calls `print`, and the text finally reaches your screen.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Instruction', 'Stack afterwards'],
          rows: [['`LOAD_CONST \'Hello\'`', "`'Hello'`"], ['`STORE_NAME greeting`', '(empty)'], ['`BINARY_OP +`', "`print`, `'Hello, world!'`"], ['`CALL 1`', '`None`']],
        },
        { type: 'number', value: '~4×', caption: 'roughly how many bytecode instructions one short line of Python becomes here.' },
      ],
      scene: {
        items: [
          { id: 'bytecode', type: 'table', at: [0.4, -1.8], w: 4.4, title: 'bytecode', rows: BYTECODE, highlight: 0 },
          cpython({ at: [4.2, 2.4], chipLabel: 'PVM', busy: true }),
          { id: 'vstack', type: 'stack', at: [8.6, 2.4], w: 3.2, d: 1.5, layerH: 0.46, layers: [], minLayers: 3, title: 'value stack', mono: true, labelSize: 13 },
          { id: 'names', type: 'table', at: [7.2, -2.4], w: 3.6, title: 'names', rows: [] },
          { id: 'term', type: 'screen', at: [13.2, -0.6], w: 4.2, lines: ['$ python3 hello.py'], rows: 4, title: 'Terminal' },
        ],
        links: [
          { id: 'l-fetch', from: 'bytecode', to: 'cpython', kind: 'flow', route: 'yx' },
          { id: 'l-stack', from: 'cpython', to: 'vstack', kind: 'line' },
          { id: 'l-out', from: 'vstack', to: 'term', kind: 'pipe', route: 'xy', arrow: true },
        ],
        focus: ['cpython', 'vstack', 'bytecode', 'names', 'term'],
        timeline: {
          tracks: [
            { target: 'bytecode', do: 'steps', prop: 'highlight', values: RUN.map((_, i) => i), at: 0, dur: TICK * RUN.length },
            { target: 'vstack', do: 'steps', prop: 'layers', values: RUN.map((r) => r.stack), at: 0, dur: TICK * RUN.length },
            { target: 'names', do: 'steps', prop: 'rows', values: RUN.map((r) => r.names), at: 0, dur: TICK * RUN.length },
            { target: 'term', do: 'steps', prop: 'lines', values: RUN.map((r) => ['$ python3 hello.py', ...r.out]), at: 0, dur: TICK * RUN.length },
            { target: 'term', do: 'pulse', at: TICK * 6 + 100 },
          ],
          duration: TICK * RUN.length + 1600,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'The whole journey',
      body: [
        'Every time you run a Python program, CPython takes your text through the same pipeline. Knowing the stages helps you read errors: a `SyntaxError` comes from **parsing**, while errors like `NameError` happen later, while the **PVM is running**.',
      ],
      blocks: [
        {
          type: 'checklist',
          items: ['Source code is plain text in a `.py` file', 'The tokenizer splits it into tokens', 'The parser builds an abstract syntax tree', 'The compiler turns the tree into bytecode', 'The PVM executes bytecode, one instruction at a time'],
        },
        { type: 'compare', left: { title: 'Found before running', items: ['SyntaxError', 'IndentationError'] }, right: { title: 'Found while running', items: ['NameError', 'TypeError', 'ZeroDivisionError'] } },
      ],
      scene: {
        items: [
          src({ at: [-0.4, 4.2] }),
          { id: 'st-tok', type: 'box', at: [3, 4.2], w: 1.4, d: 1.4, h: 0.9, color: 'sky', label: 'tokens', labelSize: 13, title: 'tokenize' },
          { id: 'ast-box', type: 'box', at: [6.2, 4.2], w: 1.4, d: 1.4, h: 0.9, color: 'lilac', label: 'AST', title: 'parse' },
          { id: 'st-bc', type: 'box', at: [6.2, 0.6], w: 1.4, d: 1.4, h: 0.9, color: 'butter', label: 'bytecode', labelSize: 12, title: 'compile' },
          cpython({ at: [6.4, -3.4], w: 2.8, d: 2.8, chipLabel: 'PVM', busy: true }),
          { id: 'term', type: 'screen', at: [11.2, -3.6], w: 4.2, lines: ['$ python3 hello.py', 'Hello, world!'], rows: 3, title: 'Terminal' },
          { id: 'packet', type: 'chip', at: [-0.4, 4.2, 1.9], text: 'hello.py', color: 'accent', size: 'sm' },
        ],
        links: [
          { id: 'p1', from: 'src', to: 'st-tok', kind: 'pipe' },
          { id: 'p2', from: 'st-tok', to: 'ast-box', kind: 'pipe' },
          { id: 'p3', from: 'ast-box', to: 'st-bc', kind: 'pipe' },
          { id: 'p4', from: 'st-bc', to: 'cpython', kind: 'pipe' },
          { id: 'p5', from: 'cpython', to: 'term', kind: 'pipe', route: 'xy', arrow: true },
        ],
        timeline: {
          tracks: [
            {
              target: 'packet',
              do: 'move',
              path: [[-0.4, 4.2, 1.9], [3, 4.2, 1.2], [6.2, 4.2, 1.2], [6.2, 0.6, 1.2], [6.4, -3.4, 1.3]],
              at: 300,
              dur: 4200,
            },
            { target: 'packet', do: 'steps', prop: 'text', values: ['hello.py', 'tokens', 'AST', 'bytecode', 'running'], at: 300, dur: 4800 },
            { target: 'term', do: 'pulse', at: 4700 },
          ],
          duration: 6200,
        },
      },
    },
  ],
};

export default {
  id: 'how-python-runs',
  number: 0,
  title: 'How Python Runs Your Code',
  icon: 'cpu',
  summary: 'The big picture first: what the Python interpreter does with the text you write.',
  source: 'Background',
  lessons: [sourceToOutput, ...groupA, ...groupB],
};
