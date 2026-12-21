// Lessons for chapter 00, group a. Written per docs/AUTHORING.md and docs/CURRICULUM-PHASE1.md.
// tokens → parsing-ast → bytecode → the-vm: how CPython 3.12 turns source into execution.
// Every listing below was checked against CPython 3.12 (`tokenize`, `ast.dump`, `dis`).

/* ───────── shared visual vocabulary (same colors as "From Source to Output") ───────── */

const T = { name: 'sky', op: 'gray', num: 'mint', str: 'butter', kw: 'lilac', nl: 'paper', ind: 'peach', cm: 'gray' };
const tk = (v, type, color) => ({ v, index: type, color });
const cpython = (extra = {}) => ({ id: 'cpython', type: 'machine', w: 2.8, d: 2.8, label: 'CPython', ...extra });

/* ══════════════════════════ Lesson 2 · tokens ══════════════════════════ */

const SHOP = ['price = 20  # euros', 'if price > 10:', '    print("big")'];
const shop = (extra = {}) => ({ id: 'editor', type: 'code', at: [1.6, -3.2], title: 'shop.py', lines: SHOP, ...extra });

const CHARS_1 = ['p', 'r', 'i', 'c', 'e', '␣', '=', '␣', '2', '0', '\\n'];
const TOK_1 = [tk('price', 'NAME', T.name), tk('=', 'OP', T.op), tk('20', 'NUMBER', T.num), tk('\\n', 'NEWLINE', T.nl)];
const TOK_2 = [
  tk('if', 'NAME', T.kw), tk('price', 'NAME', T.name), tk('>', 'OP', T.op),
  tk('10', 'NUMBER', T.num), tk(':', 'OP', T.op), tk('\\n', 'NEWLINE', T.nl),
];
const TOK_3 = [
  tk('····', 'INDENT', T.ind), tk('print', 'NAME', T.name), tk('(', 'OP', T.op),
  tk('"big"', 'STRING', T.str), tk(')', 'OP', T.op), tk('\\n', 'NEWLINE', T.nl),
];
const TOK_4 = [tk('', 'DEDENT', T.ind), tk('', 'ENDMARKER', 'gray')];
const tokRow = (id, values, at, extra = {}) => ({ id, type: 'cells', at, values, cellW: 1.55, gap: 0.12, fontSize: 13, ...extra });

const tokens = {
  id: 'tokens',
  title: 'Tokens: How Python Reads Text',
  summary:
    'The first thing CPython does with your file: scan its characters and group them into tokens — names, numbers, strings, operators, and the invisible NEWLINE, INDENT and DEDENT.',
  minutes: 8,
  learn: [
    'Source code is a stream of characters',
    'The token types: NAME, NUMBER, STRING, OP, NEWLINE',
    'How indentation becomes INDENT and DEDENT',
    'Why some SyntaxErrors come from the tokenizer',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Characters',
      kind: 'concept',
      title: 'The tokenizer groups characters',
      learn: 0,
      body: [
        'To CPython, `shop.py` is at first just a **stream of characters**: `p`, `r`, `i`, `c`, `e`, a space, `=` …',
        'The **tokenizer** reads them left to right and groups them into **tokens**, the smallest meaningful pieces. Letters that belong together become one token; the space only marks where one token ends.',
      ],
      blocks: [{ type: 'code', title: 'shop.py', code: SHOP.join('\n'), highlight: 1 }],
      scene: {
        items: [
          shop({ highlight: 1 }),
          { id: 'chars', type: 'cells', at: [4.4, 1.4], values: CHARS_1, cellW: 0.75, gap: 0.1, label: 'characters', highlightColor: 'accent' },
          tokRow('tok1', TOK_1, [4.4, 4.6], { label: 'tokens', indices: false }),
        ],
        links: [{ id: 'l-chars', from: 'editor', to: 'chars', kind: 'dashed', route: 'yx' }],
        focus: ['chars', 'tok1'],
        timeline: {
          tracks: [
            {
              target: 'chars', do: 'steps', prop: 'highlight', at: 300, dur: 5200,
              values: [[0], [0, 1], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3, 4], [5], [6], [7], [8], [8, 9], [10], []],
            },
            { target: 'tok1', do: 'steps', prop: 'reveal', at: 300, dur: 5200, values: [0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 3, 4] },
            { target: 'tok1', do: 'pulse', at: 5600 },
          ],
          duration: 7000,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Types',
      kind: 'how',
      title: 'Every token has a type',
      learn: 1,
      body: [
        'Each token is a pair: its **type** and its exact text. `price` is a **NAME**, `20` a **NUMBER**, `>` an **OP**, and the end of a finished statement is a **NEWLINE**.',
        'Keywords such as `if` also arrive as NAME tokens. Only the parser, in the next stage, treats them as keywords.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['Type', 'Examples from shop.py'],
          rows: [
            ['NAME', '`price` `if` `print`'],
            ['NUMBER', '`20` `10`'],
            ['STRING', '`"big"`'],
            ['OP', '`=` `>` `:` `(` `)`'],
            ['NEWLINE', 'end of a statement'],
          ],
        },
      ],
      scene: {
        items: [
          shop({ highlight: 1 }),
          tokRow('tok1', TOK_1, [3.2, 1.6], { label: 'line 1' }),
          tokRow('tok2', TOK_2, [4.6, 4.6], { label: 'line 2' }),
          { id: 'b-if', type: 'bubble', at: [0.85, 6.1, 0.4], text: 'a keyword,\nbut still a NAME', offset: [-90, 40], size: 13 },
        ],
        focus: ['tok1', 'tok2'],
        timeline: {
          tracks: [
            { target: 'editor', do: 'steps', prop: 'highlight', values: [1, 2], at: 200, dur: 4000 },
            { target: 'tok1', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 300, dur: 1400, ease: 'linear' },
            { target: 'tok2', do: 'tween', prop: 'reveal', from: 0, to: 6, at: 2200, dur: 2000, ease: 'linear' },
            { target: 'b-if', do: 'show', at: 2600 },
            { target: 'tok2', do: 'steps', prop: 'highlight', values: [0, []], at: 2600, dur: 2400 },
          ],
          duration: 6400,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Dropped',
      kind: 'how',
      title: 'Spaces and comments are dropped',
      body: [
        'Spaces between tokens and **comments** never reach the parser. The tokenizer skips them, so `price=20` and `price   =   20` give exactly the same tokens.',
        'A line break inside brackets is also ignored, and a blank line produces no NEWLINE: only the end of a complete **statement** does.',
      ],
      blocks: [
        {
          type: 'callout',
          tone: 'info',
          text: 'The `tokenize` module still reports comments (as COMMENT and NL tokens) because tools like formatters need them. The tokenizer that feeds the parser throws them away.',
        },
      ],
      scene: {
        items: [
          shop({ highlight: 1 }),
          {
            id: 'raw1', type: 'cells', at: [3.6, 1.4], label: 'scanned', fontSize: 13, gap: 0.12, indices: false,
            values: [{ v: 'price', color: T.name }, '␣', { v: '=', color: T.op }, '␣', { v: '20', color: T.num }, '␣␣', { v: '# euros', color: T.cm }, { v: '\\n', color: T.nl }],
          },
          tokRow('tok1', TOK_1, [3.6, 4.6], { label: 'tokens' }),
          { id: 'bin', type: 'zone', at: [10.4, 3.2], w: 3, d: 3, color: 'gray', label: 'skipped' },
          { id: 'c-cm', type: 'chip', at: [5.75, 1.4, 0.4], text: '# euros', color: 'gray', size: 'sm' },
          { id: 'c-sp', type: 'chip', at: [4.6, 1.4, 0.4], text: '␣␣', color: 'paper', size: 'sm' },
        ],
        focus: ['raw1', 'tok1', 'bin'],
        timeline: {
          tracks: [
            { target: 'raw1', do: 'steps', prop: 'highlight', values: [[], [1, 3, 5, 6], [1, 3, 5, 6], []], at: 200, dur: 3200 },
            { target: 'c-sp', do: 'show', at: 1000 },
            { target: 'c-sp', do: 'move', path: [[4.6, 1.4, 0.4], [7.4, 2.2, 1.2], [10.0, 3.0, 0.1]], at: 1000, dur: 1400 },
            { target: 'c-cm', do: 'show', at: 1400 },
            { target: 'c-cm', do: 'move', path: [[5.75, 1.4, 0.4], [8.2, 2.6, 1.2], [10.8, 3.6, 0.1]], at: 1400, dur: 1400 },
            { target: 'tok1', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 3000, dur: 1600, ease: 'linear' },
          ],
          duration: 6200,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Indentation',
      kind: 'how',
      title: 'Indentation becomes INDENT and DEDENT',
      learn: 2,
      body: [
        'Python has no braces, so the tokenizer turns **indentation** into tokens. It keeps a **stack of indent widths**, starting with `0`.',
        'Line 3 starts 4 spaces in: 4 is wider than the top of the stack, so it pushes 4 and emits **INDENT**. At the end of the file the width is back to 0, so it pops 4 and emits **DEDENT**.',
      ],
      blocks: [
        { type: 'sequence', items: ['Wider than the top → push, emit INDENT', 'Same as the top → nothing', 'Narrower → pop until it matches, one DEDENT per pop'] },
      ],
      scene: {
        items: [
          shop({ at: [0.6, -3.2], highlight: 3 }),
          { id: 'istack', type: 'stack', at: [9.4, -1.6], w: 2, d: 1.4, layers: [{ label: '0', color: 'sand' }], minLayers: 2, title: 'indent stack', mono: true, labelSize: 18 },
          tokRow('tok3', TOK_3, [3.4, 2.6], { label: 'line 3' }),
          tokRow('tok4', TOK_4, [2.1, 5.4], { label: 'end', cellW: 1.9 }),
        ],
        links: [{ id: 'l-ind', from: 'istack', to: 'tok3', kind: 'dashed', route: 'yx' }],
        focus: ['istack', 'tok3', 'tok4'],
        timeline: {
          tracks: [
            { target: 'editor', do: 'steps', prop: 'highlight', values: [3, 3, 0, 0], at: 200, dur: 6000 },
            {
              target: 'istack', do: 'steps', prop: 'layers', at: 200, dur: 6000,
              values: [[{ label: '0', color: 'sand' }], [{ label: '0', color: 'sand' }, { label: '4', color: 'peach' }], [{ label: '0', color: 'sand' }, { label: '4', color: 'peach' }], [{ label: '0', color: 'sand' }]],
            },
            { target: 'tok3', do: 'tween', prop: 'reveal', from: 0, to: 6, at: 1700, dur: 2600, ease: 'linear' },
            { target: 'tok3', do: 'steps', prop: 'highlight', values: [0, []], at: 1700, dur: 1800 },
            { target: 'tok4', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 4700, dur: 1000, ease: 'linear' },
            { target: 'tok4', do: 'steps', prop: 'highlight', values: [0, []], at: 4700, dur: 1600 },
          ],
          duration: 7600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Positions',
      kind: 'example',
      title: 'Each token remembers where it was',
      body: [
        'Every token also records its **position**: the line and the column where it starts and ends (columns count from 0).',
        'That is how an error message can point a caret `^` at the exact spot in your code. You can print the full token stream yourself.',
      ],
      blocks: [
        {
          type: 'terminal',
          title: 'python3 -m tokenize shop.py (line 2)',
          lines: ['$ python3 -m tokenize shop.py', "2,0-2,2:    NAME      'if'", "2,3-2,8:    NAME      'price'", "2,9-2,10:   OP        '>'", "2,11-2,13:  NUMBER    '10'", "2,13-2,14:  OP        ':'", "2,14-2,15:  NEWLINE   '\\n'"],
        },
      ],
      scene: {
        items: [
          shop({ highlight: 2 }),
          {
            id: 'chars2', type: 'cells', at: [4.6, 1.6], cellW: 0.62, gap: 0.08, fontSize: 13, label: 'columns',
            values: ['i', 'f', '␣', 'p', 'r', 'i', 'c', 'e', '␣', '>', '␣', '1', '0', ':', '\\n'],
          },
          tokRow('tok2', TOK_2.map((t, i) => ({ ...t, index: ['2,0', '2,3', '2,9', '2,11', '2,13', '2,14'][i] })), [4.6, 4.8], { label: 'tokens' }),
        ],
        focus: ['chars2', 'tok2'],
        timeline: {
          tracks: [
            { target: 'tok2', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, 5, []], at: 300, dur: 6300 },
            { target: 'chars2', do: 'steps', prop: 'highlight', values: [[0, 1], [3, 4, 5, 6, 7], [9], [11, 12], [13], [14], []], at: 300, dur: 6300 },
          ],
          duration: 7400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Errors',
      kind: 'problem',
      title: 'Some SyntaxErrors start here',
      learn: 3,
      body: [
        'A string token runs from its opening quote to the matching closing quote. In `print("hi)` the tokenizer reaches the end of the line still inside the string, so it **cannot finish the token**.',
        'It stops with a `SyntaxError` before the parser ever starts. A line whose indent matches no width on the indent stack fails here too, with an **IndentationError**.',
      ],
      blocks: [
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 oops.py', '  File "oops.py", line 1', '    print("hi)', '          ^', 'SyntaxError: unterminated string literal (detected at line 1)'] },
      ],
      scene: {
        items: [
          { id: 'editor', type: 'code', at: [1.8, -2.6], title: 'oops.py', lines: ['print("hi)'], highlight: 1 },
          {
            id: 'chars3', type: 'cells', at: [4.4, 1.4], cellW: 0.75, gap: 0.1, label: 'line 1', highlightColor: 'butter',
            values: ['p', 'r', 'i', 'n', 't', '(', '"', 'h', 'i', ')', '\\n'],
          },
          { id: 'err', type: 'box', at: [8.6, 4.4], w: 2.6, d: 1.4, h: 0.6, color: 'rose', label: 'SyntaxError', labelSize: 13 },
          { id: 'b-str', type: 'bubble', at: [5.25, 1.4, 0.4], text: 'a string starts…', offset: [50, -95], size: 13 },
        ],
        links: [{ id: 'l-err', from: 'chars3', to: 'err', kind: 'dashed', route: 'yx' }],
        focus: ['chars3', 'err'],
        timeline: {
          tracks: [
            {
              target: 'chars3', do: 'steps', prop: 'highlight', at: 300, dur: 4400,
              values: [[0, 1, 2, 3, 4], [5], [6], [6, 7], [6, 7, 8], [6, 7, 8, 9], [6, 7, 8, 9, 10]],
            },
            { target: 'b-str', do: 'show', at: 1600 },
            { target: 'b-str', do: 'move', path: [[5.25, 1.4, 0.4], [8.65, 1.4, 0.4]], at: 3600, dur: 900 },
            { target: 'b-str', do: 'steps', prop: 'text', values: ['a string starts…', '…and never ends'], at: 1600, dur: 3800 },
            { target: 'chars3', do: 'steps', prop: 'highlightColor', values: ['accent', 'accent', 'butter', 'butter', 'butter', 'butter', 'rose'], at: 300, dur: 4400 },
            { target: 'err', do: 'show', at: 5000 },
            { target: 'err', do: 'pulse', at: 5300 },
          ],
          duration: 7200,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Text in, tokens out',
      body: [
        'The tokenizer is the first stage of the pipeline. It turns characters into a flat **stream of typed tokens**, with positions, ready for the parser. It does not yet know what the code *means*.',
      ],
      blocks: [
        {
          type: 'checklist',
          items: [
            'Characters are grouped into tokens, left to right',
            'Token types: NAME, NUMBER, STRING, OP, NEWLINE',
            'Spaces and comments are skipped',
            'Indentation becomes INDENT and DEDENT tokens',
            'Unclosed strings and bad indents fail right here',
          ],
        },
      ],
      scene: {
        items: [
          shop({ at: [-1.6, -1.2], highlight: 0 }),
          cpython({ at: [3.2, 2.2], chipLabel: 'tokenize', busy: true }),
          tokRow('tok1', TOK_1, [9.2, -0.4], { indices: false }),
          tokRow('tok2', TOK_2, [10.4, 1.8], { indices: false }),
          tokRow('tok3', TOK_3, [10.4, 4.0], { indices: false }),
          tokRow('tok4', TOK_4.map((t) => ({ ...t, v: t.index })), [9.0, 6.2], { indices: false, cellW: 2.3, fontSize: 11.5 }),
        ],
        links: [
          { id: 'l-in', from: 'editor', to: 'cpython', kind: 'flow', route: 'yx' },
          { id: 'l-out', from: 'cpython', to: [6.2, 2.2], kind: 'pipe', arrow: true },
        ],
        timeline: {
          tracks: [
            { target: 'editor', do: 'steps', prop: 'highlight', values: [1, 2, 3, 0], at: 200, dur: 5200 },
            { target: 'tok1', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 200, dur: 1200, ease: 'linear' },
            { target: 'tok2', do: 'tween', prop: 'reveal', from: 0, to: 6, at: 1500, dur: 1200, ease: 'linear' },
            { target: 'tok3', do: 'tween', prop: 'reveal', from: 0, to: 6, at: 2800, dur: 1200, ease: 'linear' },
            { target: 'tok4', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 4100, dur: 800, ease: 'linear' },
          ],
          duration: 6600,
        },
      },
    },
  ],
};

/* ══════════════════════════ Lesson 3 · parsing-ast ══════════════════════════ */

const EXPR_TOK = [
  { v: 'total', color: T.name }, { v: '=', color: T.op }, { v: '2', color: T.num }, { v: '+', color: T.op },
  { v: '3', color: T.num }, { v: '*', color: T.op }, { v: '4', color: T.num }, { v: '\\n', color: T.nl },
];
// 8 cells, cellW 1.1, gap 0.1 → pitch 1.2; centred at x = cx → cell i at cx - 4.2 + 1.2 i.
const exprRow = (at, extra = {}) => ({ id: 'ptok', type: 'cells', at, values: EXPR_TOK, cellW: 1.1, gap: 0.1, fontSize: 13, indices: false, ...extra });
const cellX = (cx, i) => cx - 4.2 + 1.2 * i;

const TREE_1 = {
  label: 'Assign', color: 'peach', id: 'assign',
  children: [
    { label: 'total', color: 'sky', id: 'total' },
    {
      label: 'BinOp +', color: 'mint', id: 'add',
      children: [
        { label: '2', color: 'mint', id: 'c2' },
        { label: 'BinOp *', color: 'mint', id: 'mul', children: [{ label: '3', color: 'mint', id: 'c3' }, { label: '4', color: 'mint', id: 'c4' }] },
      ],
    },
  ],
};
const TREE_PAREN = {
  label: 'Assign', color: 'peach', id: 'assign',
  children: [
    { label: 'total', color: 'sky', id: 'total' },
    {
      label: 'BinOp *', color: 'mint', id: 'mul',
      children: [
        { label: 'BinOp +', color: 'mint', id: 'add', children: [{ label: '2', color: 'mint', id: 'c2' }, { label: '3', color: 'mint', id: 'c3' }] },
        { label: '4', color: 'mint', id: 'c4' },
      ],
    },
  ],
};
const TREE_REAL = {
  label: 'Module', color: 'gray', id: 'module',
  children: [
    {
      label: 'Assign', color: 'peach', id: 'assign',
      children: [
        { label: "Name 'total'", color: 'sky', id: 'total' },
        {
          label: 'BinOp', color: 'mint', id: 'add',
          children: [
            { label: 'Constant 2', color: 'mint', id: 'c2' },
            { label: 'Add', color: 'gray', id: 'op-add' },
            {
              label: 'BinOp', color: 'mint', id: 'mul',
              children: [{ label: 'Constant 3', color: 'mint', id: 'c3' }, { label: 'Mult', color: 'gray', id: 'op-mul' }, { label: 'Constant 4', color: 'mint', id: 'c4' }],
            },
          ],
        },
      ],
    },
  ],
};
const TREE_BROKEN = {
  label: 'Assign', color: 'peach', id: 'assign',
  children: [
    { label: 'total', color: 'sky', id: 'total' },
    { label: 'BinOp +', color: 'mint', id: 'add', children: [{ label: '2', color: 'mint', id: 'c2' }, { label: '  ?  ', color: 'rose', id: 'hole' }] },
  ],
};

const GRAMMAR = [
  ['assign', "NAME '=' sum"],
  ['sum', "sum '+' term | term"],
  ['term', "term '*' atom | atom"],
  ['atom', "NUMBER | NAME | '(' sum ')'"],
];
// The scene panel shows the rules without their alternatives (the card shows them in full).
const GRAMMAR_SHORT = [['assign', "NAME '=' sum"], ['sum', "sum '+' term"], ['term', "term '*' atom"], ['atom', 'NUMBER | NAME']];

const parsingAst = {
  id: 'parsing-ast',
  title: 'Parsing: From Tokens to a Tree',
  summary:
    'How the parser uses Python’s grammar to turn a flat row of tokens into an abstract syntax tree, and why operator precedence is really just the shape of that tree.',
  minutes: 8,
  learn: [
    'Why a flat row of tokens is not enough',
    'How grammar rules group tokens',
    'Precedence decides the shape of the tree',
    'Reading a real tree with ast.dump',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Flat row',
      kind: 'concept',
      title: 'Tokens alone are ambiguous',
      learn: 0,
      body: [
        'The tokenizer hands over a **flat row** of tokens. For `total = 2 + 3 * 4` it does not say which operation happens first.',
        'Grouped as `(2 + 3) * 4` the answer is 20; grouped as `2 + (3 * 4)` it is 14. Python must pick one grouping, every time. That is the **parser**’s job.',
      ],
      blocks: [{ type: 'code', title: 'calc.py', code: 'total = 2 + 3 * 4\nprint(total)   # 14' }],
      scene: {
        items: [
          exprRow([4, 2]),
          { id: 'g-a', type: 'zone', at: [cellX(4, 3), 2], w: 3.7, d: 2.8, color: 'rose', label: '(2 + 3) * 4 → 20', fill: 0.14 },
          { id: 'g-b', type: 'zone', at: [cellX(4, 5), 2], w: 3.7, d: 2.8, color: 'mint', label: '2 + (3 * 4) → 14', fill: 0.18 },
          { id: 'b-which', type: 'bubble', at: [cellX(4, 4), 2, 0.4], text: 'which pair goes first?', offset: [40, -120] },
        ],
        focus: ['ptok', 'g-a', 'g-b'],
        timeline: {
          tracks: [
            { target: 'ptok', do: 'tween', prop: 'reveal', from: 0, to: 8, at: 200, dur: 1400, ease: 'linear' },
            { target: 'g-a', do: 'show', at: 1900 },
            { target: 'ptok', do: 'steps', prop: 'highlight', values: [[2, 3, 4], [4, 5, 6]], at: 1900, dur: 2800 },
            { target: 'g-a', do: 'hide', at: 3300 },
            { target: 'g-b', do: 'show', at: 3300 },
          ],
          duration: 6400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Grammar',
      kind: 'how',
      title: 'Grammar rules group the tokens',
      learn: 1,
      body: [
        'Python’s **grammar** is a set of rules saying which token patterns form which constructs. The parser tries the rules and groups the tokens that match.',
        'Here `*` lives in the rule **term** and `+` in the rule **sum**, and a sum is built *out of* terms. So `3 * 4` is grouped first, as one term, and only then added to `2`.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'grammar (simplified)', code: GRAMMAR.map(([k, v]) => `${k.padEnd(7)}: ${v}`).join('\n') },
        { type: 'callout', tone: 'info', text: 'The real rules live in `Grammar/python.gram` in the CPython source. Since 3.9 CPython uses a **PEG parser** generated from that file.' },
      ],
      scene: {
        items: [
          { id: 'grammar', type: 'table', at: [3.6, -3.4], title: 'grammar (simplified)', rows: GRAMMAR_SHORT, fontSize: 12.5, w: 5.6 },
          exprRow([4, 2.6]),
          { id: 'z-term', type: 'zone', at: [cellX(4, 5), 2.6], w: 3.7, d: 2.8, color: 'lilac', label: 'term', fill: 0.16 },
          { id: 'z-sum', type: 'zone', at: [cellX(4, 4), 2.6], w: 6.2, d: 3.8, color: 'mint', label: 'sum', fill: 0.1 },
          { id: 'z-assign', type: 'zone', at: [cellX(4, 3) , 2.6], w: 8.6, d: 4.8, color: 'peach', label: 'assign', fill: 0.06 },
        ],
        focus: ['ptok', 'grammar', 'z-term', 'z-sum', 'z-assign'],
        timeline: {
          tracks: [
            { target: 'grammar', do: 'steps', prop: 'highlight', values: [[], 2, 1, 0, []], at: 300, dur: 5600 },
            { target: 'ptok', do: 'steps', prop: 'highlight', values: [[], [4, 5, 6], [2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6], []], at: 300, dur: 5600 },
            { target: 'z-term', do: 'show', at: 1420 },
            { target: 'z-sum', do: 'show', at: 2540 },
            { target: 'z-assign', do: 'show', at: 3660 },
          ],
          duration: 7000,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'The tree',
      kind: 'how',
      title: 'The groups become a tree',
      body: [
        'Each matched rule builds a node of the **abstract syntax tree** (AST). The `=` becomes an **Assign** node; each operator becomes a **BinOp** node whose children are its two operands.',
        'The tree is “abstract” because it drops what is no longer needed: there is no node for `=` itself, for spaces, or for the NEWLINE.',
      ],
      blocks: [
        { type: 'table', head: ['Tokens', 'Node'], rows: [['`total =` …', 'Assign'], ['`2 + …`', 'BinOp (Add)'], ['`3 * 4`', 'BinOp (Mult)'], ['`2` `3` `4`', 'Constant']] },
      ],
      scene: {
        items: [
          exprRow([4.6, 5.6]),
          { id: 'ast', type: 'tree', at: [3.2, 0.6], root: TREE_1, title: 'abstract syntax tree', gapZ: 1.2 },
        ],
        links: [{ id: 'l-grow', from: 'ptok', to: 'ast', kind: 'flow', arrow: true }],
        focus: ['ast', 'ptok'],
        timeline: {
          tracks: [
            { target: 'ast', do: 'tween', prop: 'reveal', from: 0, to: 7, at: 300, dur: 4200, ease: 'linear' },
            { target: 'ast', do: 'steps', prop: 'highlight', values: [['assign'], ['total'], ['add'], ['c2'], ['mul'], ['c3', 'c4'], []], at: 300, dur: 4900 },
            { target: 'ptok', do: 'steps', prop: 'highlight', values: [[1], [0], [3], [2], [5], [4, 6], []], at: 300, dur: 4900 },
          ],
          duration: 6600,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Precedence',
      kind: 'how',
      title: 'Precedence is the shape of the tree',
      learn: 2,
      body: [
        'A BinOp needs the values of its children before it can run, so **deeper nodes are computed first**. Operator **precedence** is nothing more than which operator ends up deeper.',
        'Parentheses force a different grouping, and so a different shape. Once the tree exists, the parentheses are gone: the shape remembers them.',
      ],
      blocks: [
        { type: 'compare', left: { title: '2 + 3 * 4', items: ['`*` is deeper', 'result **14**'] }, right: { title: '(2 + 3) * 4', items: ['`+` is deeper', 'result **20**'] } },
      ],
      scene: {
        items: [
          { id: 'ast', type: 'tree', at: [1.2, 2.6], root: TREE_1, title: 'total = 2 + 3 * 4', gapZ: 1.1 },
          { id: 'ast2', type: 'tree', at: [7.8, -1.0], root: TREE_PAREN, title: 'total = (2 + 3) * 4', gapZ: 1.1 },
          { id: 'r1', type: 'chip', at: [2.6, 4.6], text: '14', color: 'mint', size: 'lg' },
          { id: 'r2', type: 'chip', at: [9.2, 1.0], text: '20', color: 'mint', size: 'lg' },
        ],
        focus: ['ast', 'ast2', 'r1', 'r2'],
        timeline: {
          tracks: [
            { target: 'ast', do: 'steps', prop: 'highlight', values: [[], ['mul'], ['add'], ['assign']], at: 300, dur: 4000 },
            { target: 'ast2', do: 'steps', prop: 'highlight', values: [[], ['add'], ['mul'], ['assign']], at: 300, dur: 4000 },
            { target: 'r1', do: 'show', at: 3400 },
            { target: 'r2', do: 'show', at: 3400 },
            { target: 'r1', do: 'pulse', at: 3700 },
            { target: 'r2', do: 'pulse', at: 3700 },
          ],
          duration: 6000,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'ast.dump',
      kind: 'example',
      title: 'See the real tree with ast.dump',
      learn: 3,
      body: [
        'The `ast` module lets you see the tree CPython builds. The real nodes have a few more parts: a **Module** at the root, **Name** with a context (`Store`, since `total` is being assigned) and **Constant** for literal values.',
        'The operator is a child node too: `Add()` or `Mult()`.',
      ],
      blocks: [
        { type: 'code', title: 'peek.py', code: 'import ast\ntree = ast.parse("total = 2 + 3 * 4")\nprint(ast.dump(tree, indent=2))' },
        {
          type: 'terminal',
          title: 'Output (abridged)',
          lines: ['Module(body=[', '  Assign(', "    targets=[Name(id='total', ctx=Store())],", '    value=BinOp(', '      left=Constant(value=2),', '      op=Add(),', '      right=BinOp(', '        left=Constant(value=3), op=Mult(),', '        right=Constant(value=4))))])'],
        },
      ],
      scene: {
        items: [{ id: 'ast', type: 'tree', at: [3, 1.4], root: TREE_REAL, title: 'ast.parse("total = 2 + 3 * 4")', gapZ: 1.05, fontSize: 12 }],
        focus: ['ast'],
        timeline: {
          tracks: [
            { target: 'ast', do: 'tween', prop: 'reveal', from: 0, to: 10, at: 200, dur: 2400, ease: 'linear' },
            {
              target: 'ast', do: 'steps', prop: 'highlight', at: 2900, dur: 4000,
              values: [['module'], ['assign'], ['total'], ['c2', 'c3', 'c4'], ['op-add', 'op-mul'], []],
            },
          ],
          duration: 7800,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'No match',
      kind: 'problem',
      title: 'No rule matches: SyntaxError',
      body: [
        'In `total = 2 +` every token is fine, so the tokenizer is happy. But the rule **sum** needs a term after `+`, and the next token is NEWLINE. **No rule matches**.',
        'The parser stops and reports a `SyntaxError` at that spot. Nothing in the file runs: not even the lines before the error.',
      ],
      blocks: [
        { type: 'terminal', title: 'Terminal', lines: ['$ python3 calc.py', '  File "calc.py", line 1', '    total = 2 +', '               ^', 'SyntaxError: invalid syntax'] },
        { type: 'callout', tone: 'tip', text: 'An unclosed bracket fails here too: `print(x` gives `SyntaxError: \'(\' was never closed`.' },
      ],
      scene: {
        items: [
          {
            id: 'ptok', type: 'cells', at: [2.6, 5.4], cellW: 1.1, gap: 0.1, fontSize: 13, indices: false,
            values: EXPR_TOK.slice(0, 4).concat([{ v: '\\n', color: T.nl }]),
          },
          { id: 'ast', type: 'tree', at: [2.4, 0.8], root: TREE_BROKEN, title: 'parser, mid-way', gapZ: 1.2, highlightColor: 'rose' },
          { id: 'err', type: 'box', at: [8.6, 3.8], w: 2.6, d: 1.4, h: 0.6, color: 'rose', label: 'SyntaxError', labelSize: 13 },
        ],
        links: [{ id: 'l-err', from: 'ptok', to: 'err', kind: 'dashed', route: 'xy' }],
        focus: ['ast', 'err', 'ptok'],
        timeline: {
          tracks: [
            { target: 'ast', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 200, dur: 2000, ease: 'linear' },
            { target: 'ast', do: 'steps', prop: 'highlight', values: [[], ['hole']], at: 200, dur: 4400 },
            { target: 'ptok', do: 'steps', prop: 'highlight', values: [[], [3], [4]], at: 1400, dur: 2400 },
            { target: 'err', do: 'show', at: 3600 },
            { target: 'err', do: 'pulse', at: 3900 },
          ],
          duration: 6000,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Tokens in, tree out',
      body: [
        'The parser checks the tokens against Python’s grammar and builds the **AST**. The tree holds the meaning and the order of operations. The compiler, in the next lesson, only ever looks at the tree, never at your text.',
      ],
      blocks: [
        {
          type: 'checklist',
          items: ['A flat token row needs grouping', 'Grammar rules decide the grouping', 'Deeper nodes are evaluated first', '`ast.dump(ast.parse(src))` shows the tree', 'Grammar violations are SyntaxErrors'],
        },
      ],
      scene: {
        items: [
          exprRow([-0.4, 6.0]),
          cpython({ at: [6.8, 6.0], chipLabel: 'parse', busy: true, w: 2.4, d: 2.4 }),
          { id: 'ast', type: 'tree', at: [7.4, 0.8], root: TREE_1, title: 'AST', gapZ: 1.1 },
        ],
        links: [
          { id: 'l-in', from: 'ptok', to: 'cpython', kind: 'pipe' },
          { id: 'l-out', from: 'cpython', to: 'ast', kind: 'flow', route: 'yx', arrow: true },
        ],
        timeline: {
          tracks: [
            { target: 'ptok', do: 'tween', prop: 'reveal', from: 0, to: 8, at: 200, dur: 1200, ease: 'linear' },
            { target: 'cpython', do: 'pulse', at: 1500 },
            { target: 'ast', do: 'tween', prop: 'reveal', from: 0, to: 7, at: 1800, dur: 2400, ease: 'linear' },
          ],
          duration: 5800,
        },
      },
    },
  ],
};

/* ══════════════════════════ Lesson 4 · bytecode ══════════════════════════ */

const AREA = ['width = 3', 'height = 4', 'area = width * height'];
const areaEditor = (extra = {}) => ({ id: 'editor', type: 'code', at: [-0.6, -2.4], title: 'area.py', lines: AREA, ...extra });

// Python 3.12: dis.dis(compile(AREA, 'area.py', 'exec'))
const LISTING = [
  ['0', 'RESUME 0'],
  ['2', 'LOAD_CONST 0 (3)'],
  ['4', 'STORE_NAME 0 (width)'],
  ['6', 'LOAD_CONST 1 (4)'],
  ['8', 'STORE_NAME 1 (height)'],
  ['10', 'LOAD_NAME 0 (width)'],
  ['12', 'LOAD_NAME 1 (height)'],
  ['14', 'BINARY_OP 5 (*)'],
  ['18', 'STORE_NAME 2 (area)'],
  ['20', 'RETURN_CONST 2 (None)'],
];
const CONSTS = [['0', '3'], ['1', '4'], ['2', 'None']];
const NAMES = [['0', 'width'], ['1', 'height'], ['2', 'area']];
// co_code, byte by byte: opcode (lilac), argument (mint), inline cache (gray).
const OP = (v) => ({ v, color: 'lilac' });
const ARG = (v) => ({ v, color: 'mint' });
const CACHE = (v) => ({ v, color: 'gray' });
const BYTES_A = [OP('151'), ARG('0'), OP('100'), ARG('0'), OP('90'), ARG('0'), OP('100'), ARG('1'), OP('90'), ARG('1')];
const BYTES_B = [OP('101'), ARG('0'), OP('101'), ARG('1'), OP('122'), ARG('5'), CACHE('0'), CACHE('0'), OP('90'), ARG('2'), OP('121'), ARG('2')];
const bytesRows = (a = [0.2, 2.6], b = [0.2, 5.0], extra = {}) => [
  { id: 'bytesA', type: 'cells', at: a, values: BYTES_A, cellW: 0.85, gap: 0.1, fontSize: 13, indices: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], label: 'co_code', ...extra },
  { id: 'bytesB', type: 'cells', at: b, values: BYTES_B, cellW: 0.85, gap: 0.1, fontSize: 13, indices: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21'], ...extra },
];
// Which bytes each instruction of LISTING occupies (row A or B).
const BYTE_SPANS = [
  { a: [0, 1], b: [] }, { a: [2, 3], b: [] }, { a: [4, 5], b: [] }, { a: [6, 7], b: [] }, { a: [8, 9], b: [] },
  { a: [], b: [0, 1] }, { a: [], b: [2, 3] }, { a: [], b: [4, 5, 6, 7] }, { a: [], b: [8, 9] }, { a: [], b: [10, 11] },
];

const AREA_TREE = {
  label: 'Assign', color: 'peach', id: 'assign',
  children: [
    { label: 'area', color: 'sky', id: 'area' },
    { label: 'BinOp *', color: 'mint', id: 'mul', children: [{ label: 'width', color: 'sky', id: 'width' }, { label: 'height', color: 'sky', id: 'height' }] },
  ],
};
const EMIT = [['LOAD_NAME', 'width'], ['LOAD_NAME', 'height'], ['BINARY_OP', '*'], ['STORE_NAME', 'area']];

const bytecode = {
  id: 'bytecode',
  title: 'Compiling to Bytecode',
  summary:
    'How the compiler walks the syntax tree and writes bytecode into a code object, what co_code, co_consts and co_names hold, and when CPython reuses a cached .pyc file.',
  minutes: 9,
  learn: [
    'The compiler walks the tree, children first',
    'A code object holds co_code, co_consts, co_names',
    'Reading bytecode with dis',
    'How __pycache__ and .pyc files save work',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Walk',
      kind: 'concept',
      title: 'The compiler walks the tree',
      learn: 0,
      body: [
        'The **compiler** visits the AST and writes **bytecode instructions** for each node. It handles a node’s **children first**, then the node itself.',
        'For `area = width * height`: load `width`, load `height`, multiply them, then store the result under `area`. Operands are ready before the operation that needs them.',
      ],
      blocks: [{ type: 'sequence', items: ['`width` → LOAD_NAME width', '`height` → LOAD_NAME height', '`BinOp *` → BINARY_OP *', '`Assign` → STORE_NAME area'] }],
      scene: {
        items: [
          { id: 'ast', type: 'tree', at: [0.8, 2.2], root: AREA_TREE, title: 'area = width * height', gapZ: 1.2 },
          { id: 'emit', type: 'table', at: [8.6, -0.6], title: 'bytecode', rows: EMIT, w: 4.2 },
        ],
        links: [{ id: 'l-emit', from: { id: 'ast', node: 'height' }, to: { id: 'emit', row: 0, side: 'left' }, kind: 'flow', arrow: true }],
        focus: ['ast', 'emit'],
        timeline: {
          tracks: [
            { target: 'ast', do: 'steps', prop: 'highlight', values: [[], ['width'], ['height'], ['mul'], ['assign', 'area'], []], at: 300, dur: 6000 },
            { target: 'emit', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3, 4, 4], at: 300, dur: 6000 },
            { target: 'emit', do: 'steps', prop: 'highlight', values: [[], 0, 1, 2, 3, []], at: 300, dur: 6000 },
          ],
          duration: 7400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Code object',
      kind: 'how',
      title: 'The result is a code object',
      learn: 1,
      body: [
        'Compiling `area.py` produces one **code object**. It keeps the instructions apart from the data they use.',
        '**co_code** holds the instructions as raw bytes. **co_consts** holds the constant values (`3`, `4`, and `None`, which the module returns at the end). **co_names** holds the names the code reads or writes.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'inspect.py', code: 'src = open("area.py").read()\ncode = compile(src, "area.py", "exec")\nprint(code.co_consts)\nprint(code.co_names)\nprint(len(code.co_code))' },
        { type: 'terminal', lines: ['(3, 4, None)', "('width', 'height', 'area')", '22'] },
      ],
      scene: {
        items: [
          areaEditor(),
          cpython({ at: [-0.4, 3.6], chipLabel: 'compile', busy: true, w: 2.4, d: 2.4 }),
          { id: 'codeobj', type: 'zone', at: [8.2, 1.6], w: 9, d: 6.2, color: 'lilac', label: 'code object', fill: 0.1 },
          { id: 'consts', type: 'table', at: [6.2, -0.6], title: 'co_consts', rows: CONSTS, w: 2.6, color: 'mint' },
          { id: 'names', type: 'table', at: [9.8, -0.6], title: 'co_names', rows: NAMES, w: 2.8, color: 'sky' },
          { id: 'cocode', type: 'chip', at: [8.4, 2.8], text: "co_code: b'\\x97\\x00d\\x00…' · 22 bytes", color: 'lilac', size: 'md' },
        ],
        links: [
          { id: 'l-in', from: 'editor', to: 'cpython', kind: 'flow' },
          { id: 'l-out', from: 'cpython', to: 'codeobj', kind: 'pipe', arrow: true },
        ],
        focus: ['consts', 'names', 'cocode', 'codeobj'],
        timeline: {
          tracks: [
            { target: 'cpython', do: 'pulse', at: 200 },
            { target: 'cocode', do: 'show', at: 900 },
            { target: 'consts', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 1500, dur: 1200, ease: 'linear' },
            { target: 'names', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 2800, dur: 1200, ease: 'linear' },
            { target: 'editor', do: 'steps', prop: 'highlight', values: [1, 2, 3, 0], at: 1500, dur: 3600 },
          ],
          duration: 6400,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Bytes',
      kind: 'how',
      title: 'co_code is a row of bytes',
      body: [
        'In CPython 3.12 every instruction is **two bytes**: an **opcode** (which operation) and an **argument**. `100` means LOAD_CONST, `90` STORE_NAME, `122` BINARY_OP.',
        'A few instructions are followed by **inline cache** bytes the interpreter uses to speed itself up. BINARY_OP has one such slot, which is why the next instruction starts at 18, not 16.',
      ],
      blocks: [
        { type: 'table', head: ['Opcode', 'Name'], rows: [['151', 'RESUME'], ['100', 'LOAD_CONST'], ['90', 'STORE_NAME'], ['101', 'LOAD_NAME'], ['122', 'BINARY_OP'], ['121', 'RETURN_CONST']] },
      ],
      scene: {
        items: [
          { id: 'listing', type: 'table', at: [9.8, -2.4], title: 'dis', rows: LISTING, w: 5.4, fontSize: 12 },
          ...bytesRows([1.2, 1.2], [1.2, 4.0]),
        ],
        focus: ['listing', 'bytesA', 'bytesB'],
        timeline: {
          tracks: [
            { target: 'listing', do: 'steps', prop: 'highlight', values: LISTING.map((_, i) => i).concat([[]]), at: 200, dur: 7700 },
            { target: 'bytesA', do: 'steps', prop: 'highlight', values: BYTE_SPANS.map((s) => s.a).concat([[]]), at: 200, dur: 7700 },
            { target: 'bytesB', do: 'steps', prop: 'highlight', values: BYTE_SPANS.map((s) => s.b).concat([[]]), at: 200, dur: 7700 },
          ],
          duration: 8600,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Arguments',
      kind: 'example',
      title: 'Arguments are indexes into tables',
      learn: 2,
      body: [
        'An argument is usually not a value but an **index**. `LOAD_CONST 0` means “push `co_consts[0]`”, which is `3`. `STORE_NAME 2` means “store under `co_names[2]`”, which is `area`.',
        'The `dis` module decodes all of this for you and prints the looked-up value in brackets.',
      ],
      blocks: [
        { type: 'terminal', title: 'python3 -m dis area.py', lines: ['  0  RESUME         0', '  2  LOAD_CONST     0 (3)', '  4  STORE_NAME     0 (width)', '  6  LOAD_CONST     1 (4)', '  8  STORE_NAME     1 (height)', ' 10  LOAD_NAME      0 (width)', ' 12  LOAD_NAME      1 (height)', ' 14  BINARY_OP      5 (*)', ' 18  STORE_NAME     2 (area)', ' 20  RETURN_CONST   2 (None)'] },
      ],
      scene: {
        items: [
          { id: 'listing', type: 'table', at: [1.2, -1.6], title: 'dis', rows: LISTING, w: 5.4, fontSize: 12 },
          { id: 'consts', type: 'table', at: [7.6, -1.0], title: 'co_consts', rows: CONSTS, w: 2.6, color: 'mint' },
          { id: 'names', type: 'table', at: [7.6, 3.4], title: 'co_names', rows: NAMES, w: 2.8, color: 'sky' },
        ],
        links: [
          { id: 'l-c', from: 'listing', to: 'consts', kind: 'dashed', label: 'LOAD_CONST i' },
          { id: 'l-n', from: 'listing', to: 'names', kind: 'dashed', route: 'yx', label: 'LOAD/STORE_NAME i' },
        ],
        focus: ['listing', 'consts', 'names'],
        timeline: {
          tracks: [
            { target: 'listing', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4, 5, 6, 8, 9, []], at: 200, dur: 7200 },
            { target: 'consts', do: 'steps', prop: 'highlight', values: [0, [], 1, [], [], [], [], 2, []], at: 200, dur: 7200 },
            { target: 'names', do: 'steps', prop: 'highlight', values: [[], 0, [], 1, 0, 1, 2, [], []], at: 200, dur: 7200 },
          ],
          duration: 8200,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Folding',
      kind: 'depth',
      title: 'The compiler folds constants',
      body: [
        'Before writing bytecode, the compiler tidies the tree. A subtree made only of constants can be computed right away, so `2 + 3 * 4` is **folded** into a single `14`.',
        'That is why `dis` shows no BINARY_OP for this line at all. The arithmetic happened at **compile time**, once, instead of every time the line runs.',
      ],
      blocks: [
        { type: 'terminal', title: "dis.dis('total = 2 + 3 * 4')", lines: ['  0  RESUME         0', '  2  LOAD_CONST     0 (14)', '  4  STORE_NAME     0 (total)', '  6  RETURN_CONST   1 (None)'] },
      ],
      scene: {
        items: [
          { id: 'ast', type: 'tree', at: [1.4, 2.2], root: TREE_1, title: 'total = 2 + 3 * 4', gapZ: 1.1 },
          { id: 'folded', type: 'chip', at: [2.6, 3.4, 0.2], text: '14', color: 'mint', size: 'lg' },
          { id: 'emit', type: 'table', at: [9.0, -0.6], title: 'bytecode', rows: [['LOAD_CONST', '14'], ['STORE_NAME', 'total'], ['RETURN_CONST', 'None']], w: 4.4 },
        ],
        links: [{ id: 'l-emit', from: 'folded', to: 'emit', kind: 'flow', arrow: true }],
        focus: ['ast', 'folded', 'emit'],
        timeline: {
          tracks: [
            { target: 'ast', do: 'steps', prop: 'highlight', values: [[], ['mul', 'c3', 'c4'], ['add', 'c2', 'mul']], at: 300, dur: 2700 },
            { target: 'ast', do: 'tween', prop: 'opacity', from: 1, to: 0.18, at: 3000, dur: 700 },
            { target: 'folded', do: 'show', at: 3200 },
            { target: 'folded', do: 'pulse', at: 3600 },
            { target: 'emit', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 4000, dur: 1200, ease: 'linear' },
          ],
          duration: 6800,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: '__pycache__',
      kind: 'how',
      title: 'Imports cache bytecode in .pyc files',
      learn: 3,
      body: [
        'When a module is **imported**, CPython writes its compiled code object to disk: `__pycache__/shapes.cpython-312.pyc`. The `cpython-312` tag keeps files from different Python versions apart.',
        'The script you run directly (`main.py`) is compiled fresh every time and never cached.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'main.py', code: 'import shapes\nprint(shapes.area(3, 4))' },
        { type: 'terminal', lines: ['$ python3 main.py', '12', '$ ls __pycache__', 'shapes.cpython-312.pyc'] },
      ],
      scene: {
        items: [
          { id: 'proj', type: 'zone', at: [0.4, 1.4], w: 5.6, d: 3.4, color: 'accent', label: 'project/' },
          { id: 'main', type: 'file', at: [-1.2, 1.2], name: 'main.py' },
          { id: 'shapes', type: 'file', at: [1.9, 1.2], name: 'shapes.py', text: ['def area(w, h):', '    return w * h'] },
          cpython({ at: [6.4, 1.4], chipLabel: 'compile', busy: true, w: 2.4, d: 2.4 }),
          { id: 'cache', type: 'zone', at: [11.4, 1.4], w: 4.6, d: 3.6, color: 'lilac' },
          { id: 'pyc', type: 'file', at: [11.4, 1.0], name: 'shapes.cpython-312.pyc', label: '__pycache__/shapes.cpython-312.pyc', kind: 'pyc' },
        ],
        links: [
          { id: 'l-imp', from: 'shapes', to: 'cpython', kind: 'flow', label: 'import shapes' },
          { id: 'l-pyc', from: 'cpython', to: 'cache', kind: 'pipe', arrow: true },
        ],
        focus: ['shapes', 'pyc', 'cpython'],
        timeline: {
          tracks: [
            { target: 'main', do: 'pulse', at: 200 },
            { target: 'shapes', do: 'pulse', at: 900 },
            { target: 'cpython', do: 'pulse', at: 1500 },
            { target: 'pyc', do: 'show', at: 2800 },
            { target: 'pyc', do: 'pulse', at: 3200 },
          ],
          duration: 5600,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Reuse',
      kind: 'how',
      title: 'A .pyc is reused only if it is fresh',
      body: [
        'A `.pyc` starts with a 16-byte **header**: a magic number for the Python version, flags, and the source file’s **modification time** and **size** at compile time.',
        'On the next import CPython compares those with `shapes.py` now. If they match, it loads the code object and skips tokenizing, parsing and compiling. If you edited the file, they differ, so it **recompiles** and rewrites the `.pyc`.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'Source unchanged', items: ['mtime and size match', 'load bytecode from the .pyc'] }, right: { title: 'Source edited', items: ['mtime or size differs', 'recompile, write a new .pyc'] } },
      ],
      scene: {
        items: [
          { id: 'shapes', type: 'file', at: [-0.4, 1.4], name: 'shapes.py', text: ['def area(w, h):', '    return w * h'] },
          { id: 'src-meta', type: 'cells', at: [-0.4, 4.4], values: [{ v: 'mtime', color: 'sky' }, { v: 'size', color: 'sky' }], indices: false, fontSize: 12.5, label: 'source' },
          {
            id: 'header', type: 'cells', at: [7.2, -0.6], fontSize: 12.5, label: '.pyc',
            values: [{ v: 'magic', color: 'gray' }, { v: 'flags', color: 'gray' }, { v: 'mtime', color: 'sky' }, { v: 'size', color: 'sky' }, { v: 'code object …', color: 'lilac' }],
            indices: ['4 B', '4 B', '4 B', '4 B', 'marshalled'],
          },
          { id: 'cmp', type: 'box', at: [4.4, 4.2], w: 1.2, d: 1.2, h: 0.6, color: 'gray', label: '=?', labelSize: 14 },
          { id: 'v-ok', type: 'chip', at: [7.6, 5.0], text: 'same → load the .pyc', color: 'mint', size: 'md' },
          { id: 'v-bad', type: 'chip', at: [7.6, 5.0], text: 'changed → recompile', color: 'rose', size: 'md' },
        ],
        links: [
          { id: 'l-cmp', from: 'src-meta', to: 'cmp', kind: 'dashed' },
          { id: 'l-cmp2', from: 'header', to: 'cmp', kind: 'dashed', route: 'yx' },
        ],
        focus: ['header', 'src-meta', 'cmp', 'v-ok', 'v-bad'],
        timeline: {
          tracks: [
            { target: 'header', do: 'steps', prop: 'highlight', values: [[], [2, 3], [4], [2, 3], [2, 3]], at: 300, dur: 7000 },
            { target: 'src-meta', do: 'steps', prop: 'highlight', values: [[], [0, 1], [], [0], [0]], at: 300, dur: 7000 },
            { target: 'cmp', do: 'pulse', at: 1700 },
            { target: 'v-ok', do: 'show', at: 2000 },
            { target: 'v-ok', do: 'hide', at: 4300 },
            { target: 'shapes', do: 'pulse', at: 4500 },
            { target: 'src-meta', do: 'steps', prop: 'values', values: [[{ v: 'mtime', color: 'sky' }, { v: 'size', color: 'sky' }], [{ v: 'mtime*', color: 'rose' }, { v: 'size', color: 'sky' }]], at: 300, dur: 8400 },
            { target: 'cmp', do: 'pulse', at: 5300 },
            { target: 'v-bad', do: 'show', at: 5600 },
          ],
          duration: 8400,
        },
      },
    },

    /* 8 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Tree in, code object out',
      body: [
        'The compiler turns the AST into a **code object**: instruction bytes in `co_code`, values in `co_consts`, names in `co_names`. For imported modules it is cached in `__pycache__` and reused while the source is unchanged.',
      ],
      blocks: [
        {
          type: 'checklist',
          items: ['Children are compiled before their parent', 'Each instruction is an opcode byte plus an argument byte', 'Arguments index into co_consts and co_names', '`dis` shows bytecode in readable form', '.pyc files are reused while mtime and size match'],
        },
      ],
      scene: {
        items: [
          { id: 'ast', type: 'tree', at: [-0.4, 2.0], root: AREA_TREE, title: 'AST', gapZ: 1.1 },
          cpython({ at: [4.6, 3.6], chipLabel: 'compile', busy: true, w: 2.4, d: 2.4 }),
          { id: 'codeobj', type: 'zone', at: [10.6, 1.8], w: 6.4, d: 5.2, color: 'lilac', label: 'code object', fill: 0.1 },
          { id: 'consts', type: 'table', at: [8.9, 0.2], title: 'co_consts', rows: CONSTS, w: 2.4, color: 'mint' },
          { id: 'names', type: 'table', at: [12.2, 0.2], title: 'co_names', rows: NAMES, w: 2.6, color: 'sky' },
          { id: 'cocode', type: 'chip', at: [10.8, 3.2], text: 'co_code · 22 bytes', color: 'lilac' },
          { id: 'pyc', type: 'file', at: [4.6, 8.0], name: 'shapes.cpython-312.pyc', label: '.pyc', kind: 'pyc' },
        ],
        links: [
          { id: 'l-in', from: [1.6, 3.6], to: 'cpython', kind: 'pipe' },
          { id: 'l-out', from: 'cpython', to: 'codeobj', kind: 'pipe', arrow: true },
          { id: 'l-pyc', from: 'cpython', to: 'pyc', kind: 'dashed' },
        ],
        timeline: {
          tracks: [
            { target: 'ast', do: 'steps', prop: 'highlight', values: [['width'], ['height'], ['mul'], ['assign'], []], at: 200, dur: 3000 },
            { target: 'cocode', do: 'pulse', at: 3400 },
            { target: 'pyc', do: 'pulse', at: 4200 },
          ],
          duration: 5800,
        },
      },
    },
  ],
};

/* ══════════════════════════ Lesson 5 · the-vm ══════════════════════════ */

const S = (label, color = 'mint') => ({ label, color });
// State after each instruction of LISTING has run.
const VM_RUN = [
  { stack: [], names: [] },
  { stack: [S('3')], names: [] },
  { stack: [], names: [['width', '3']] },
  { stack: [S('4')], names: [['width', '3']] },
  { stack: [], names: [['width', '3'], ['height', '4']] },
  { stack: [S('3')], names: [['width', '3'], ['height', '4']] },
  { stack: [S('3'), S('4')], names: [['width', '3'], ['height', '4']] },
  { stack: [S('12', 'accent')], names: [['width', '3'], ['height', '4']] },
  { stack: [], names: [['width', '3'], ['height', '4'], ['area', '12']] },
  { stack: [], names: [['width', '3'], ['height', '4'], ['area', '12']] },
];
const VTICK = 900;
const vstack = (extra = {}) => ({ id: 'vstack', type: 'stack', w: 2.4, d: 1.4, layerH: 0.6, layers: [], minLayers: 2, title: 'value stack', mono: true, labelSize: 16, ...extra });
const globalsTable = (extra = {}) => ({ id: 'names', type: 'table', title: 'globals', rows: [], w: 3, minRows: 3, ...extra });

const LOOP_CODE = [
  'ip = 0',
  'while True:',
  '    op, arg = co_code[ip], co_code[ip + 1]   # fetch',
  '    ip += 2',
  '    if op == LOAD_CONST:                     # decode',
  '        stack.append(co_consts[arg])         # execute',
  '    elif op == STORE_NAME:',
  '        names[co_names[arg]] = stack.pop()',
  '    elif op == RETURN_CONST:',
  '        return co_consts[arg]',
].join('\n');

const theVm = {
  id: 'the-vm',
  title: 'The Virtual Machine Loop',
  summary:
    'Inside the Python Virtual Machine: a loop that fetches one instruction at a time, an instruction pointer that walks through co_code, and a value stack where every calculation happens.',
  minutes: 9,
  learn: [
    'The eval loop: fetch, decode, execute',
    'The instruction pointer walks through co_code',
    'The value stack: push, pop, compute',
    'Why Python is compiled and interpreted',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'The loop',
      kind: 'concept',
      title: 'A loop at the heart of CPython',
      learn: 0,
      body: [
        'The **Python Virtual Machine** is a loop written in C. Each turn it **fetches** the next instruction, **decodes** its opcode to pick the right piece of C code, and **executes** it.',
        'Then it goes round again, until an instruction such as RETURN_CONST ends the code object.',
      ],
      blocks: [
        { type: 'code', runnable: false, title: 'the eval loop, sketched in Python', code: LOOP_CODE },
        { type: 'callout', tone: 'info', text: 'The real loop is `_PyEval_EvalFrameDefault` in CPython’s C source; in 3.12 its cases are generated from `Python/bytecodes.c`.' },
      ],
      scene: {
        items: [
          { id: 'loopz', type: 'zone', at: [4, 2], w: 10.2, d: 9.8, color: 'gray', fill: 0.05 },
          cpython({ at: [4, 2], w: 3.2, d: 3.2, chipLabel: 'PVM', busy: true }),
          { id: 'fetch', type: 'box', at: [4, -2.4], w: 2, d: 1.4, h: 0.7, color: 'sky', label: 'fetch', labelSize: 14 },
          { id: 'decode', type: 'box', at: [8.6, 2], w: 2, d: 1.4, h: 0.7, color: 'lilac', label: 'decode', labelSize: 14 },
          { id: 'execute', type: 'box', at: [4, 6.4], w: 2, d: 1.4, h: 0.7, color: 'mint', label: 'execute', labelSize: 14 },
          { id: 'instr', type: 'chip', at: [4, -2.4, 1.2], text: 'LOAD_CONST 0', color: 'accent', size: 'sm' },
        ],
        links: [
          { id: 'c1', from: 'fetch', to: 'decode', kind: 'pipe', route: 'xy', arrow: true },
          { id: 'c2', from: 'decode', to: 'execute', kind: 'pipe', route: 'yx', arrow: true },
          { id: 'c3', from: 'execute', to: [-0.6, 6.4], kind: 'pipe' },
          { id: 'c4', from: [-0.6, 6.4], to: 'fetch', kind: 'pipe', route: 'yx', arrow: true, label: 'ip += 2' },
        ],
        focus: ['fetch', 'decode', 'execute', 'instr'],
        timeline: {
          tracks: [
            ...[0, 1, 2].map((k) => ({
              target: 'instr', do: 'move', at: 200 + k * 2100, dur: 2000,
              path: [[4, -2.4, 1.2], [8.6, -2.4, 0.4], [8.6, 2, 1.2], [8.6, 6.4, 0.4], [4, 6.4, 1.2], [-0.6, 6.4, 0.4], [-0.6, -2.4, 0.4], [4, -2.4, 1.2]],
            })),
            { target: 'instr', do: 'steps', prop: 'text', values: ['LOAD_CONST 0', 'STORE_NAME 0', 'LOAD_CONST 1'], at: 200, dur: 6300 },
            { target: 'fetch', do: 'pulse', at: 200 },
            { target: 'decode', do: 'pulse', at: 900 },
            { target: 'execute', do: 'pulse', at: 1500 },
          ],
          duration: 6800,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Pointer',
      kind: 'how',
      title: 'The instruction pointer',
      learn: 1,
      body: [
        'The loop remembers where it is with an **instruction pointer**: the byte offset of the next instruction in `co_code`.',
        'Normally it moves forward by 2. After BINARY_OP it also skips the 2 cache bytes, jumping from 14 to 18. Loops and `if` statements work by **jump** instructions that set the pointer somewhere else.',
      ],
      blocks: [{ type: 'formula', text: 'next ip = ip + 2 + 2 × (cache entries)' }],
      scene: {
        items: [
          ...bytesRows([1.2, 1.2], [1.2, 4.0]),
          { id: 'listing', type: 'table', at: [9.8, -2.4], title: 'dis', rows: LISTING, w: 5.4, fontSize: 12 },
          { id: 'ip', type: 'chip', at: [1.2, -1.4], text: 'ip = 0', color: 'accent', size: 'lg' },
        ],
        focus: ['bytesA', 'bytesB', 'ip', 'listing'],
        timeline: {
          tracks: [
            { target: 'listing', do: 'steps', prop: 'highlight', values: LISTING.map((_, i) => i), at: 200, dur: 7200 },
            { target: 'bytesA', do: 'steps', prop: 'highlight', values: BYTE_SPANS.map((s) => s.a), at: 200, dur: 7200 },
            { target: 'bytesB', do: 'steps', prop: 'highlight', values: BYTE_SPANS.map((s) => s.b), at: 200, dur: 7200 },
            { target: 'ip', do: 'steps', prop: 'text', values: LISTING.map(([o]) => `ip = ${o}`), at: 200, dur: 7200 },
            { target: 'ip', do: 'pulse', at: 200 + 720 * 7 },
          ],
          duration: 8400,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Stack',
      kind: 'how',
      title: 'Work happens on a value stack',
      learn: 2,
      body: [
        'The VM has no named registers. Instructions talk through a **value stack**: LOAD instructions **push** a value on top; others **pop** values off the top.',
        '`LOAD_CONST 0` pushes `co_consts[0]`, the `3`. `STORE_NAME 0` pops it and binds the name `width` to it in the module’s globals.',
      ],
      blocks: [{ type: 'table', head: ['Instruction', 'Stack effect'], rows: [['`LOAD_CONST 0`', 'push `3`'], ['`STORE_NAME 0`', 'pop → `width`']] }],
      scene: {
        items: [
          { id: 'listing', type: 'table', at: [0.4, -2.2], title: 'dis', rows: LISTING.slice(0, 3), w: 5.4, fontSize: 12, highlight: 1 },
          { id: 'consts', type: 'table', at: [-1.2, 3.4], title: 'co_consts', rows: CONSTS, w: 2.4, color: 'mint' },
          vstack({ at: [4.4, 4.2] }),
          globalsTable({ at: [8.6, 0.4] }),
          { id: 'v3', type: 'chip', at: [-1.2, 3.4, 1.6], text: '3', color: 'mint', size: 'md' },
        ],
        focus: ['vstack', 'names', 'v3', 'consts'],
        timeline: {
          tracks: [
            { target: 'listing', do: 'steps', prop: 'highlight', values: [1, 2], at: 300, dur: 4600 },
            { target: 'consts', do: 'steps', prop: 'highlight', values: [0, []], at: 300, dur: 4600 },
            { target: 'v3', do: 'show', at: 500 },
            { target: 'v3', do: 'move', path: [[-1.2, 3.4, 1.6], [1.6, 3.8, 2.2], [4.4, 4.2, 1.4]], at: 500, dur: 1500 },
            { target: 'v3', do: 'hide', at: 2000, dur: 200 },
            { target: 'vstack', do: 'steps', prop: 'layers', values: [[], [S('3')], []], at: 300, dur: 4500 },
            { target: 'names', do: 'steps', prop: 'rows', values: [[], [], [['width', '3']]], at: 300, dur: 4500 },
            { target: 'names', do: 'pulse', at: 3400 },
          ],
          duration: 6400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Run area.py',
      kind: 'example',
      title: 'Running area.py, step by step',
      body: [
        'Here is the whole module running. Watch the **stack** grow and shrink: every value passes through it on the way to a name.',
        'At offset 14 two values sit on the stack: `3` and `4`. BINARY_OP consumes both and leaves `12`, which STORE_NAME moves into `area`.',
      ],
      blocks: [
        {
          type: 'table',
          head: ['After', 'Stack', 'Globals'],
          rows: [['`LOAD_NAME height`', '`3` `4`', 'width, height'], ['`BINARY_OP *`', '`12`', 'width, height'], ['`STORE_NAME area`', '(empty)', 'width, height, area']],
        },
      ],
      scene: {
        items: [
          { id: 'listing', type: 'table', at: [0.4, -2.0], title: 'dis', rows: LISTING, w: 5.4, fontSize: 12, highlight: 0 },
          cpython({ at: [4.4, 3.0], chipLabel: 'PVM', busy: true, w: 2.6, d: 2.6 }),
          vstack({ at: [8.6, 3.0], minLayers: 3 }),
          globalsTable({ at: [8.8, -1.8] }),
          { id: 'ip', type: 'chip', at: [0.6, 5.6], text: 'ip = 0', color: 'accent', size: 'md' },
        ],
        links: [
          { id: 'l-fetch', from: 'listing', to: 'cpython', kind: 'flow', route: 'yx' },
          { id: 'l-stack', from: 'cpython', to: 'vstack', kind: 'line' },
        ],
        focus: ['listing', 'vstack', 'names', 'ip'],
        timeline: {
          tracks: [
            { target: 'listing', do: 'steps', prop: 'highlight', values: LISTING.map((_, i) => i), at: 0, dur: VTICK * 10 },
            { target: 'vstack', do: 'steps', prop: 'layers', values: VM_RUN.map((r) => r.stack), at: 0, dur: VTICK * 10 },
            { target: 'names', do: 'steps', prop: 'rows', values: VM_RUN.map((r) => r.names), at: 0, dur: VTICK * 10 },
            { target: 'ip', do: 'steps', prop: 'text', values: LISTING.map(([o]) => `ip = ${o}`), at: 0, dur: VTICK * 10 },
            { target: 'vstack', do: 'pulse', at: VTICK * 7 + 100 },
          ],
          duration: VTICK * 10 + 1500,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'BINARY_OP',
      kind: 'how',
      title: 'BINARY_OP pops two, pushes one',
      body: [
        '`BINARY_OP 5` pops the right operand (`4`), then the left (`3`). Its argument `5` selects the operation: multiply. It asks the left object’s type how to multiply and **pushes** the result, `12`.',
        'Types are only checked now, while running. `3 * None` compiles without complaint and fails right here, with a `TypeError`.',
      ],
      blocks: [{ type: 'terminal', title: 'Python shell', lines: ['>>> 3 * None', 'Traceback (most recent call last):', '  File "<stdin>", line 1, in <module>', "TypeError: unsupported operand type(s) for *: 'int' and 'NoneType'"] }],
      scene: {
        items: [
          vstack({ at: [1.0, 3.0], layers: [S('3'), S('4')], minLayers: 3 }),
          { id: 'mul', type: 'box', at: [6.4, 3.0], w: 2, d: 2, h: 0.9, color: 'lilac', label: 'int  *  int', labelSize: 13, title: 'multiply' },
          { id: 'a', type: 'chip', at: [1.0, 3.0, 1.5], text: '4', color: 'mint', size: 'md' },
          { id: 'b', type: 'chip', at: [1.0, 3.0, 1.0], text: '3', color: 'mint', size: 'md' },
          { id: 'r', type: 'chip', at: [6.4, 3.0, 1.0], text: '12', color: 'accent', size: 'md' },
        ],
        focus: ['vstack', 'mul', 'a', 'b', 'r'],
        timeline: {
          tracks: [
            { target: 'vstack', do: 'steps', prop: 'layers', values: [[S('3'), S('4')], [S('3')], [], [S('12', 'accent')]], at: 300, dur: 5600 },
            { target: 'a', do: 'show', at: 1700 },
            { target: 'a', do: 'move', path: [[1.0, 3.0, 1.5], [3.6, 2.6, 2.2], [6.2, 2.8, 1.0]], at: 1700, dur: 1100 },
            { target: 'a', do: 'hide', at: 2800, dur: 200 },
            { target: 'b', do: 'show', at: 3100 },
            { target: 'b', do: 'move', path: [[1.0, 3.0, 1.0], [3.6, 3.4, 2.0], [6.6, 3.2, 1.0]], at: 3100, dur: 1100 },
            { target: 'b', do: 'hide', at: 4200, dur: 200 },
            { target: 'mul', do: 'pulse', at: 4300 },
            { target: 'r', do: 'show', at: 4500 },
            { target: 'r', do: 'move', path: [[6.4, 3.0, 1.0], [3.8, 3.0, 2.4], [1.0, 3.0, 1.0]], at: 4500, dur: 1300 },
            { target: 'r', do: 'hide', at: 5800, dur: 200 },
          ],
          duration: 7400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Both',
      kind: 'tradeoff',
      title: 'Compiled, then interpreted',
      learn: 3,
      body: [
        'So is Python compiled or interpreted? **Both.** Your source is compiled once, to bytecode. Then the eval loop **interprets** that bytecode, one instruction at a time.',
        'A C program is instead compiled to machine code that the CPU runs directly. Each bytecode instruction costs the PVM a trip through its loop, which is the main reason CPython is slower than C.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'C', items: ['compiled to machine code', 'the CPU runs it directly'] }, right: { title: 'CPython', items: ['compiled to bytecode', 'a C loop runs each instruction'] } },
        { type: 'callout', tone: 'tip', title: 'In depth', text: 'Since 3.11 the loop **specializes** hot instructions. After a few runs with ints, `BINARY_OP` becomes `BINARY_OP_MULTIPLY_INT`. See it with `dis.dis(f, adaptive=True)`.' },
      ],
      scene: {
        items: [
          { id: 'c-src', type: 'file', at: [-0.6, -1.6], name: 'area.c' },
          { id: 'c-mc', type: 'box', at: [3.8, -1.6], w: 1.8, d: 1.4, h: 0.8, color: 'gray', label: 'machine code', labelSize: 12 },
          { id: 'py-src', type: 'file', at: [-0.6, 3.6], name: 'area.py' },
          { id: 'py-bc', type: 'box', at: [3.8, 3.6], w: 1.8, d: 1.4, h: 0.8, color: 'butter', label: 'bytecode', labelSize: 12 },
          cpython({ at: [7.8, 3.6], chipLabel: 'PVM', busy: true, w: 2.4, d: 2.4 }),
          { id: 'cpu', type: 'machine', at: [11.6, 1.0], w: 2.6, d: 2.6, label: 'CPU', chipLabel: 'CPU', chipColor: 'dark' },
          { id: 'pk-c', type: 'chip', at: [-0.6, -1.6, 1.9], text: 'add', color: 'gray', size: 'sm' },
          { id: 'pk-py', type: 'chip', at: [-0.6, 3.6, 1.9], text: 'BINARY_OP', color: 'butter', size: 'sm' },
        ],
        links: [
          { id: 'lc1', from: 'c-src', to: 'c-mc', kind: 'pipe', label: 'compile' },
          { id: 'lc2', from: 'c-mc', to: 'cpu', kind: 'pipe', route: 'xy', arrow: true },
          { id: 'lp1', from: 'py-src', to: 'py-bc', kind: 'pipe', label: 'compile' },
          { id: 'lp2', from: 'py-bc', to: 'cpython', kind: 'pipe', label: 'interpret' },
          { id: 'lp3', from: 'cpython', to: 'cpu', kind: 'pipe', route: 'xy', arrow: true },
        ],
        focus: ['cpython', 'cpu', 'c-mc', 'py-bc'],
        timeline: {
          tracks: [
            { target: 'pk-c', do: 'move', path: [[-0.6, -1.6, 1.9], [3.8, -1.6, 1.2], [11.6, -1.6, 1.2], [11.6, 1.0, 1.2]], at: 300, dur: 2400 },
            { target: 'pk-c', do: 'hide', at: 2700, dur: 200 },
            { target: 'pk-py', do: 'move', path: [[-0.6, 3.6, 1.9], [3.8, 3.6, 1.2], [7.8, 3.6, 1.4]], at: 300, dur: 2400 },
            { target: 'cpython', do: 'pulse', at: 2800 },
            { target: 'pk-py', do: 'steps', prop: 'text', values: ['BINARY_OP', 'decode…', 'C code'], at: 2700, dur: 1800 },
            { target: 'pk-py', do: 'move', path: [[7.8, 3.6, 1.4], [11.6, 3.6, 1.2], [11.6, 1.0, 1.2]], at: 4500, dur: 1400 },
            { target: 'pk-py', do: 'hide', at: 5900, dur: 200 },
          ],
          duration: 7200,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'The whole loop, in one picture',
      body: [
        'The PVM is a loop over a code object. An **instruction pointer** picks the next instruction, the instruction pushes and pops the **value stack**, and names land in a namespace. Every Python program you write runs through this loop.',
      ],
      blocks: [
        {
          type: 'checklist',
          items: ['Fetch, decode, execute, repeat', 'ip = byte offset of the next instruction', 'LOAD pushes, STORE pops, BINARY_OP pops two and pushes one', 'Type errors appear only while running', 'Compiled to bytecode, then interpreted'],
        },
      ],
      scene: {
        items: [
          { id: 'listing', type: 'table', at: [0.4, -2.0], title: 'dis', rows: LISTING, w: 5.4, fontSize: 12, highlight: 0 },
          cpython({ at: [4.4, 3.0], chipLabel: 'PVM', busy: true, w: 2.6, d: 2.6 }),
          vstack({ at: [8.6, 3.0], minLayers: 3 }),
          globalsTable({ at: [8.8, -1.8] }),
          { id: 'ip', type: 'chip', at: [0.6, 5.6], text: 'ip = 0', color: 'accent', size: 'md' },
        ],
        links: [
          { id: 'l-fetch', from: 'listing', to: 'cpython', kind: 'flow', route: 'yx' },
          { id: 'l-stack', from: 'cpython', to: 'vstack', kind: 'line' },
          { id: 'l-names', from: 'vstack', to: 'names', kind: 'flow', label: 'STORE_NAME' },
        ],
        timeline: {
          tracks: [
            { target: 'listing', do: 'steps', prop: 'highlight', values: LISTING.map((_, i) => i), at: 0, dur: 600 * 10 },
            { target: 'vstack', do: 'steps', prop: 'layers', values: VM_RUN.map((r) => r.stack), at: 0, dur: 600 * 10 },
            { target: 'names', do: 'steps', prop: 'rows', values: VM_RUN.map((r) => r.names), at: 0, dur: 600 * 10 },
            { target: 'ip', do: 'steps', prop: 'text', values: LISTING.map(([o]) => `ip = ${o}`), at: 0, dur: 600 * 10 },
          ],
          duration: 600 * 10 + 1500,
        },
      },
    },
  ],
};

// A cells row's own floor caption sits behind the row and gets hidden by the raised cells,
// so captions are moved to a floor label just left of the row's first cell.
const MONO_W = 0.6 / 40; // monospace char width per px of font size, in grid cells
const rowWidth = (c) => {
  const fs = c.fontSize || 13;
  const ws = c.values.map((v) => {
    const t = typeof v === 'object' ? v.v : v;
    return c.cellW ?? Math.max(c.size ?? 0.9, t.length * fs * MONO_W + 0.36);
  });
  return ws.reduce((a, b) => a + b, 0) + (ws.length - 1) * (c.gap ?? 0.1);
};
const sideLabel = (it) => {
  if (it.type !== 'cells' || !it.label) return [it];
  const { label, ...cells } = it;
  const [x, y, z = 0] = it.at;
  return [cells, { id: `${it.id}-lbl`, type: 'label', at: [x - rowWidth(it) / 2 - 0.6, y, z], text: label, face: 'top', anchor: 'end', size: 12, upper: true }];
};
const LESSONS = [tokens, parsingAst, bytecode, theVm];
for (const l of LESSONS) for (const st of l.steps) st.scene.items = st.scene.items.flatMap(sideLabel);

export default LESSONS;
