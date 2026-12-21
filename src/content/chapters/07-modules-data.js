// Chapter 07 — Modules & Data
// Lessons written per docs/AUTHORING.md and docs/CURRICULUM-PHASE2.md (chapter 07).
// Adapted from MOOC.fi programming-26, part 7 (CC BY-NC-SA 4.0); rewritten.
// Every output below was checked by running CPython.

/* ═════════════════════════ 1 · How import Works ═════════════════════════ */

const MAIN_SRC = ['import greet', 'import greet', 'print(greet.hello("Ada"))'];
const GREET_SRC = ['print("loading greet")', 'greeting = "Hello"', '', 'def hello(name):', '    return f"{greeting}, {name}!"'];
const MODS = [['sys', '→ module'], ['builtins', '→ module'], ['os', '→ module']];
const MODS_G = [...MODS, ['greet', '→ module']];
const GREET_NS = [['__name__', "'greet'"], ['greeting', "'Hello'"], ['hello', '→ function']];

const imMain = (extra = {}) => ({ id: 'im-main', type: 'code', at: [0, -3], title: 'main.py', lines: MAIN_SRC, w: 4.2, ...extra });
const imMods = (rows, extra = {}) => ({ id: 'im-mods', type: 'table', at: [4.6, -7.6], title: 'sys.modules', color: 'peach', rows, minRows: 4, w: 3.6, ...extra });
const imMod = (rows, extra = {}) => ({ id: 'im-mod', type: 'table', at: [9, -12], title: 'module greet', color: 'lilac', rows, minRows: 3, w: 3.8, ...extra });
// Panels stand in one row at the back: a step of (+1, −1) moves one cell straight right on screen.
// sys.path is drawn as three folders in a row in front, searched left to right.
const DIR = (i) => [i * 4.4, 1];
const folder = (i, label, extra = {}) => ({ id: `im-dir${i}`, type: 'slab', at: DIR(i), w: 3.8, d: 2.6, h: 0.55, color: i === 0 ? 'sky' : 'sand', label, labelSize: 14, ...extra });
const folders = () => [
  folder(0, '1. my-project/'),
  folder(1, '2. python3.12/'),
  folder(2, '3. site-packages/'),
];
const FX = 1.05; // files sit at ±FX inside a folder
const inDir = (i, dx, z = 0) => [DIR(i)[0] + dx, DIR(i)[1] - 0.5, z + 0.55];
const pyFile = (id, at, name, extra = {}) => ({ id, type: 'file', at, name, w: 0.9, h: 1.15, ...extra });
const projectFiles = () => [
  pyFile('im-f-main', inDir(0, -FX), 'main.py'),
  pyFile('im-f-greet', inDir(0, FX), 'greet.py'),
];
const stdFiles = () => [
  pyFile('im-f-json', inDir(1, -FX), 'json/', { kind: 'dir' }),
  pyFile('im-f-rand', inDir(1, FX), 'random.py'),
];
const HOP = 2.1; // height a search chip travels at
const searchPath = (lastDir, lastDx) => {
  const pts = [[DIR(0)[0] - 2.8, DIR(0)[1] - 0.5, HOP]];
  for (let i = 0; i <= lastDir; i++) {
    for (const dx of [-FX, FX]) {
      pts.push(inDir(i, dx, HOP));
      if (i === lastDir && dx === lastDx) return pts;
    }
  }
  return pts;
};

const modulesAndImports = {
  id: 'modules-and-imports',
  title: 'How import Works',
  summary:
    'What Python does when it meets an import line: check a cache, search a list of folders, run the file once, and hand you a module object whose namespace holds everything the file defined.',
  minutes: 10,
  learn: [
    'A module is a file whose names you reach with a dot',
    'Import checks `sys.modules`, then searches `sys.path`',
    'A module runs once, into its own namespace',
    '`import x` versus `from x import y`',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Modules',
      kind: 'concept',
      title: 'A module is a toolbox of names',
      learn: 0,
      body: [
        'A **module** is a file of Python code that other programs can use. The **standard library** ships hundreds of them: `math`, `random`, `datetime`, `json`…',
        '`import math` gives you one name, `math`. Everything the module defines lives **inside** it, and you reach it with a dot: `math.sqrt`, `math.pi`.',
      ],
      blocks: [
        { type: 'code', title: 'roots.py', code: 'import math\n\nprint(math.sqrt(16))\nprint(math.pi)' },
        { type: 'terminal', lines: ['$ python3 roots.py', '4.0', '3.141592653589793'] },
      ],
      scene: {
        items: [
          { id: 'im-main', type: 'code', at: [0, -3], title: 'roots.py', lines: ['import math', '', 'print(math.sqrt(16))', 'print(math.pi)'], w: 4.2, highlight: 3 },
          { id: 'im-math', type: 'table', at: [4.6, -7.6], title: 'module math', color: 'lilac', rows: [['pi', '3.14159…'], ['sqrt', '→ function'], ['floor', '→ function'], ['log2', '→ function']], w: 3.8 },
          { id: 'im-n-math', type: 'tag', at: [7.6, -4.6], name: 'math', to: { id: 'im-math', row: 0 }, color: 'sky' },
          { id: 'im-term', type: 'screen', at: [9, -12], w: 3.8, rows: 3, lines: ['4.0', '3.141592653589793'] },
        ],
        focus: ['im-math', 'im-n-math'],
        timeline: {
          tracks: [
            { target: 'im-main', do: 'steps', prop: 'highlight', values: [1, 3, 4], at: 0, dur: 3600 },
            { target: 'im-n-math', do: 'show', at: 500 },
            { target: 'im-math', do: 'steps', prop: 'highlight', values: [-1, 'sqrt', 'pi'], at: 0, dur: 3600 },
            { target: 'im-term', do: 'steps', prop: 'lines', values: [[], ['4.0'], ['4.0', '3.141592653589793']], at: 0, dur: 3600 },
          ],
          duration: 5200,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Cache',
      kind: 'how',
      title: 'First stop: the sys.modules cache',
      learn: 1,
      body: [
        'Now our own program: `main.py` imports `greet`, a file next to it. The first thing `import greet` does is look the name up in `sys.modules`, a dict of every module loaded so far.',
        'Some modules are loaded before your first line runs, such as `sys`, `builtins` and `os`. `greet` is not, so the lookup **misses** and the real work begins.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> import sys', ">>> 'os' in sys.modules", 'True', ">>> 'greet' in sys.modules", 'False'] },
      ],
      scene: {
        items: [
          imMain({ highlight: 1 }),
          imMods(MODS),
          { id: 'im-q', type: 'chip', at: [6.8, -5.4, 0.02], text: "'greet' ?", color: 'accent', size: 'sm', upright: true },
        ],
        links: [{ id: 'im-l-ask', from: { id: 'im-main', line: 1 }, to: 'im-mods', kind: 'flow', arrow: true, label: 'look up' }],
        focus: ['im-mods', 'im-q'],
        timeline: {
          tracks: [
            { target: 'im-q', do: 'show', at: 300 },
            { target: 'im-mods', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 900, dur: 2400 },
            { target: 'im-q', do: 'steps', prop: 'text', values: ["'greet' ?", 'not found'], at: 900, dur: 4400 },
            { target: 'im-q', do: 'set', prop: 'color', value: 'rose', at: 3100 },
            { target: 'im-q', do: 'pulse', at: 3200 },
          ],
          duration: 5200,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Search',
      kind: 'how',
      title: 'Then search sys.path, in order',
      body: [
        'On a miss, Python walks `sys.path`: a list of folders, tried **in order**. The first entry is the folder of the script you ran, then the standard library, then `site-packages`, where installed packages live.',
        'In each folder it looks for `greet.py` (or a package folder `greet/`). The **first match wins**; the search stops there.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python 3.12 on Linux (paths vary by machine)', lines: ['>>> import sys', '>>> for p in sys.path: print(repr(p))', '... ', "''", "'/usr/local/lib/python312.zip'", "'/usr/local/lib/python3.12'", "'/usr/local/lib/python3.12/lib-dynload'", "'/usr/local/lib/python3.12/site-packages'"] },
        { type: 'callout', tone: 'info', text: '`\'\'` is the shell’s current folder; for a script it is the script’s folder. The scene keeps three of these. Found nowhere? `ModuleNotFoundError: No module named \'greet\'`.' },
      ],
      scene: {
        items: [
          imMain({ highlight: 1, at: [4.4, -4.4] }),
          ...folders(),
          ...projectFiles(),
          ...stdFiles(),
          { id: 'im-q', type: 'chip', at: inDir(0, FX, HOP), text: 'greet.py ✓', color: 'mint', size: 'sm', upright: true },
          { id: 'im-q2', type: 'chip', at: inDir(1, -FX, HOP), text: 'json/ ✓', color: 'mint', size: 'sm', opacity: 0, upright: true },
        ],
        focus: ['im-q', 'im-f-greet', 'im-q2', 'im-f-json', 'im-dir0', 'im-dir1'],
        timeline: {
          tracks: [
            { target: 'im-q', do: 'move', path: searchPath(0, FX), at: 200, dur: 1600 },
            { target: 'im-q', do: 'steps', prop: 'text', values: ["'greet' ?", 'greet.py ✓'], at: 200, dur: 3200 },
            { target: 'im-q', do: 'steps', prop: 'color', values: ['accent', 'mint'], at: 200, dur: 3200 },
            { target: 'im-f-greet', do: 'pulse', at: 1800 },
            { target: 'im-q2', do: 'show', at: 2600 },
            { target: 'im-q2', do: 'move', path: searchPath(1, -FX), at: 2600, dur: 2000 },
            { target: 'im-q2', do: 'steps', prop: 'text', values: ["'json' ?", 'json/ ✓'], at: 2600, dur: 4000 },
            { target: 'im-q2', do: 'steps', prop: 'color', values: ['accent', 'mint'], at: 2600, dur: 4000 },
            { target: 'im-f-json', do: 'pulse', at: 4600 },
          ],
          duration: 6400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Run once',
      kind: 'how',
      title: 'The file runs into a new module object',
      learn: 2,
      body: [
        'Found it. Python creates an empty **module object**, stores it in `sys.modules` under `\'greet\'`, then **runs** `greet.py` **from top to bottom**, using the module’s own namespace as its globals.',
        'Every name the file binds — `greeting`, `hello` — becomes a row in that namespace. Finally `import` binds the name `greet` in `main.py` to the module object.',
      ],
      blocks: [
        { type: 'code', title: 'greet.py', code: GREET_SRC.join('\n') },
        { type: 'sequence', items: ['Create an empty module object', 'Register it in `sys.modules`', 'Run the file inside its namespace', 'Bind the name `greet` in the importer'] },
      ],
      scene: {
        items: [
          { id: 'im-greet', type: 'code', at: [0, -3], title: 'greet.py', lines: GREET_SRC, w: 5, highlight: 0 },
          imMods(MODS_G, { highlight: 3 }),
          imMod(GREET_NS),
          { id: 'im-n-greet', type: 'tag', at: [11.4, -9.4], name: 'greet', note: 'in main.py', to: { id: 'im-mod', row: 0 }, color: 'sky' },
          { id: 'im-term', type: 'screen', at: [3.4, 1.2], w: 4.2, rows: 3, lines: ['$ python3 main.py', 'loading greet'] },
        ],
        links: [{ id: 'im-l-reg', from: { id: 'im-mods', row: 3 }, to: 'im-mod', kind: 'dashed', arrow: true }],
        focus: ['im-mod', 'im-greet', 'im-mods'],
        timeline: {
          tracks: [
            { target: 'im-mod', do: 'steps', prop: 'rows', values: [[GREET_NS[0]], [GREET_NS[0]], GREET_NS.slice(0, 2), GREET_NS, GREET_NS], at: 0, dur: 5000 },
            { target: 'im-mods', do: 'steps', prop: 'rows', values: [MODS, MODS_G], at: 0, dur: 1200 },
            { target: 'im-mods', do: 'steps', prop: 'highlight', values: [-1, 3], at: 0, dur: 1200 },
            { target: 'im-greet', do: 'steps', prop: 'highlight', values: [0, 1, 2, 4, 0], at: 0, dur: 5000 },
            { target: 'im-term', do: 'steps', prop: 'lines', values: [['$ python3 main.py'], ['$ python3 main.py', 'loading greet']], at: 0, dur: 2000 },
            { target: 'im-n-greet', do: 'show', at: 4200 },
          ],
          duration: 6400,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Again',
      kind: 'example',
      title: 'A second import hits the cache',
      body: [
        'Line 2 imports `greet` again. This time the `sys.modules` lookup **hits**: Python returns the same module object and runs nothing. `loading greet` is printed **once**.',
        'That is why importing the same module from ten files costs almost nothing, and why every importer sees **one shared** module object.',
      ],
      blocks: [
        { type: 'terminal', lines: ['$ python3 main.py', 'loading greet', 'Hello, Ada!'] },
        { type: 'callout', tone: 'info', title: 'And the .pyc file?', text: 'The first import also saves the compiled bytecode in `__pycache__/greet.cpython-312.pyc`. The next **run** of the program skips compiling — but the module’s code still runs once per run.' },
      ],
      scene: {
        items: [
          imMain({ highlight: 3 }),
          imMods(MODS_G, { highlight: 3 }),
          imMod(GREET_NS, { highlight: 'hello' }),
          { id: 'im-n-greet', type: 'tag', at: [11.4, -9.4], name: 'greet', note: 'in main.py', to: { id: 'im-mod', row: 0 }, color: 'sky' },
          { id: 'im-term', type: 'screen', at: [3.4, 1.2], w: 4.2, rows: 3, lines: ['$ python3 main.py', 'loading greet', 'Hello, Ada!'] },
          { id: 'im-q', type: 'chip', at: [6.8, -5.4, 0.02], text: 'hit: same object', color: 'mint', size: 'sm', upright: true },
        ],
        links: [
          { id: 'im-l-ask', from: { id: 'im-main', line: 2 }, to: 'im-mods', kind: 'flow', arrow: true, label: 'look up' },
          { id: 'im-l-reg', from: { id: 'im-mods', row: 3 }, to: 'im-mod', kind: 'dashed', arrow: true },
        ],
        focus: ['im-mods', 'im-q', 'im-term'],
        timeline: {
          tracks: [
            { target: 'im-main', do: 'steps', prop: 'highlight', values: [2, 3], at: 0, dur: 4000 },
            { target: 'im-q', do: 'steps', prop: 'text', values: ["'greet' ?", 'hit: same object'], at: 0, dur: 2000 },
            { target: 'im-q', do: 'steps', prop: 'color', values: ['accent', 'mint'], at: 0, dur: 2000 },
            { target: 'im-mods', do: 'steps', prop: 'highlight', values: [-1, 3], at: 0, dur: 2000 },
            { target: 'im-n-greet', do: 'pulse', at: 1300 },
            { target: 'im-mod', do: 'steps', prop: 'highlight', values: [-1, 'hello'], at: 0, dur: 4000 },
            { target: 'im-term', do: 'steps', prop: 'lines', values: [['$ python3 main.py', 'loading greet'], ['$ python3 main.py', 'loading greet', 'Hello, Ada!']], at: 0, dur: 4600 },
          ],
          duration: 6000,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'from…import',
      kind: 'tradeoff',
      title: 'from x import y copies one reference',
      learn: 3,
      body: [
        '`from greet import hello` runs the **same import machinery** — cache, search, run once. The difference is the last step: instead of binding `greet`, it binds `hello` in your namespace to the object found **inside** the module.',
        'Now two references point at one function: the module’s row and your own name. You write `hello("Ada")` with no prefix.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'import greet', items: ['binds the module', 'call `greet.hello(…)`', 'clear where names come from'] }, right: { title: 'from greet import hello', items: ['binds just `hello`', 'call `hello(…)`', 'shorter, but may clash with your names'] } },
        { type: 'callout', tone: 'warn', text: 'Avoid `from math import *`: it dumps every public name into your namespace, and you can no longer tell where a name came from.' },
      ],
      scene: {
        items: [
          { id: 'im-main', type: 'code', at: [0, -3], title: 'main.py', lines: ['from greet import hello', '', 'print(hello("Ada"))'], w: 4.2, highlight: 1 },
          { id: 'im-glob', type: 'table', at: [4.6, -7.6], title: 'main globals', color: 'sky', rows: [['hello', '→ function']], minRows: 2, w: 3.4 },
          imMod(GREET_NS, { highlight: 'hello' }),
          { id: 'im-fn', type: 'box', at: [10, -7.4], w: 1.6, d: 1.4, h: 0.8, color: 'lilac', label: 'hello', sub: 'function', labelSize: 13 },
          { id: 'im-n-hello', type: 'tag', at: [6.6, -4.4], name: 'hello', note: 'main', to: 'im-fn', color: 'sky' },
        ],
        links: [{ id: 'im-l-row', from: { id: 'im-mod', row: 'hello', side: 'left' }, to: 'im-fn', kind: 'line', arrow: true, color: 'lilac' }],
        focus: ['im-fn', 'im-n-hello', 'im-glob'],
        timeline: {
          tracks: [
            { target: 'im-glob', do: 'steps', prop: 'rows', values: [[], [['hello', '→ function']]], at: 0, dur: 2400 },
            { target: 'im-glob', do: 'steps', prop: 'highlight', values: [-1, 0], at: 0, dur: 2400 },
            { target: 'im-n-hello', do: 'show', at: 1300 },
            { target: 'im-fn', do: 'pulse', at: 2200 },
            { target: 'im-main', do: 'steps', prop: 'highlight', values: [1, 3], at: 0, dur: 5000 },
          ],
          duration: 6000,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Shadowing',
      kind: 'problem',
      title: 'Your random.py hides the real one',
      body: [
        'Because the script’s own folder is searched **first**, a file of yours named like a standard module **shadows** it. Save notes as `random.py`, and `import random` in a neighbouring file finds *your* file.',
        'Your module has no `randint`, so the call fails. The cure: never name your files after modules you want to import.',
      ],
      blocks: [
        { type: 'code', title: 'game.py', code: 'import random\nprint(random.randint(1, 6))', runnable: false },
        { type: 'terminal', lines: ['$ python3 game.py', 'Traceback (most recent call last):', '  ...', "AttributeError: module 'random' has no attribute 'randint'"] },
        { type: 'callout', tone: 'tip', text: 'This is the Python 3.12 message. From 3.13 on, it ends with a hint: *(consider renaming \'…/random.py\' since it has the same name as the standard library module named \'random\' …)*.' },
      ],
      scene: {
        items: [
          { id: 'im-main', type: 'code', at: [4.4, -4.4], title: 'game.py', lines: ['import random', 'print(random.randint(1, 6))'], w: 4.2, highlight: 2, marks: { 1: 'run', 2: 'error' } },
          ...folders(),
          pyFile('im-f-main', inDir(0, -FX), 'game.py'),
          pyFile('im-f-greet', inDir(0, FX), 'random.py', { text: ['# my notes', '# on luck'] }),
          ...stdFiles(),
          { id: 'im-q', type: 'chip', at: inDir(0, FX, HOP), text: 'wrong file!', color: 'rose', size: 'sm', upright: true },
          { id: 'im-b', type: 'bubble', at: inDir(1, FX, 1.15), text: 'the real random.py:\nnever reached', offset: [120, 10], size: 13 },
        ],
        focus: ['im-q', 'im-f-greet', 'im-main', 'im-dir0'],
        timeline: {
          tracks: [
            { target: 'im-main', do: 'steps', prop: 'highlight', values: [1, 2], at: 0, dur: 4400 },
            { target: 'im-main', do: 'steps', prop: 'marks', values: [{}, { 1: 'run', 2: 'error' }], at: 0, dur: 4400 },
            { target: 'im-q', do: 'move', path: searchPath(0, FX), at: 200, dur: 1600 },
            { target: 'im-q', do: 'steps', prop: 'text', values: ["'random' ?", 'random.py ✓', 'wrong file!'], at: 200, dur: 4400 },
            { target: 'im-q', do: 'steps', prop: 'color', values: ['accent', 'mint', 'rose'], at: 200, dur: 4400 },
            { target: 'im-f-greet', do: 'pulse', at: 1800 },
            { target: 'im-b', do: 'show', at: 2400 },
          ],
          duration: 6200,
        },
      },
    },

    /* 8 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Import is a lookup, then a run',
      body: [
        '`import greet` asks one question — *is it in `sys.modules`?* — and only on a miss searches `sys.path`, runs the file once, and caches the result. Either way, you end with a name bound to a module object.',
      ],
      blocks: [
        { type: 'checklist', items: ['A module is a file; its names live in the module’s namespace', '`sys.modules` caches modules: top-level code runs once', '`sys.path` is searched in order; the first match wins', '`import x` binds the module, `from x import y` binds one object', 'Don’t name your files `random.py`, `json.py`, `math.py`…'] },
      ],
      scene: {
        items: [
          imMain({ highlight: 0 }),
          imMods(MODS_G),
          ...folders(),
          ...projectFiles(),
          imMod(GREET_NS),
          { id: 'im-n-greet', type: 'tag', at: [11.4, -9.4], name: 'greet', to: { id: 'im-mod', row: 0 }, color: 'sky' },
          { id: 'im-q', type: 'chip', at: [9.4, -8.6, 0.6], text: 'module', color: 'accent', size: 'sm', upright: true },
        ],
        links: [{ id: 'im-l-reg', from: { id: 'im-mods', row: 3 }, to: 'im-mod', kind: 'dashed', arrow: true }],
        timeline: {
          tracks: [
            { target: 'im-q', do: 'move', path: [[6.4, -5.8, 0.6], inDir(0, FX, HOP), [9.4, -8.6, 0.6]], at: 300, dur: 3000 },
            { target: 'im-q', do: 'steps', prop: 'text', values: ["'greet' ?", 'greet.py', 'module'], at: 300, dur: 3600 },
            { target: 'im-mod', do: 'pulse', at: 3400 },
            { target: 'im-n-greet', do: 'pulse', at: 3900 },
          ],
          duration: 5600,
        },
      },
    },
  ],
};

/* ═════════════════════════ 2 · Randomness ═════════════════════════ */

const ROLLS = ['6', '1', '1', '6', '3']; // random.seed(42); [random.randint(1, 6) for _ in range(5)]
const RN_OUT_AT = [5.6, 1.4];
const rnMachine = (extra = {}) => ({ id: 'rn-m', type: 'machine', at: [0, 0], w: 3, d: 3, label: 'random', chipLabel: 'PRNG', busy: true, ...extra });
const rnOut = (values, extra = {}) => ({ id: 'rn-out', type: 'cells', at: RN_OUT_AT, values, cellW: 0.9, color: 'mint', label: 'rolls', ...extra });
const cellPt = (at, n, k, z = 0.5) => [at[0] + (k - (n - 1) / 2), at[1], z];
// A die value leaving the machine and landing in cell k of a row.
const fly = (prefix, k, text, at, row = RN_OUT_AT, n = 5) => [
  { target: `${prefix}${k}`, do: 'show', at },
  { target: `${prefix}${k}`, do: 'move', path: [[0, 0, 1.2], [2.6, 0.6, 1.4], cellPt(row, n, k)], at, dur: 650 },
  { target: `${prefix}${k}`, do: 'hide', at: at + 700, dur: 150 },
];
const flyChip = (prefix, k, text) => ({ id: `${prefix}${k}`, type: 'chip', at: [0, 0, 1.2], text, color: 'mint', size: 'sm', opacity: 0, dim: false });
const RT = 750; // ms per roll
const STATES = ['s₀', 's₁', 's₂', 's₃', 's₄', 's₅'];

const randomness = {
  id: 'randomness',
  title: 'Randomness',
  summary:
    'Dice rolls, shuffled decks and lottery draws with the random module — and the surprising truth underneath: the numbers come from a deterministic machine you can rewind with a seed.',
  minutes: 8,
  learn: [
    '`randint`, `choice`, `shuffle` and `sample`',
    'Random numbers come from a machine with hidden state',
    'A seed sets that state, so the sequence repeats',
    'Use `secrets`, not `random`, for passwords',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'randint',
      kind: 'concept',
      title: 'Ask the random module for a number',
      learn: 0,
      body: [
        '`random.randint(a, b)` returns a whole number from `a` to `b`, **both ends included**. Each call gives a new value, and each run of the program gives a different sequence.',
        'Here five calls simulate five rolls of a die.',
      ],
      blocks: [
        { type: 'code', title: 'dice.py', code: 'import random\n\nfor i in range(5):\n    print(random.randint(1, 6))' },
        { type: 'terminal', title: 'one possible run', lines: ['$ python3 dice.py', '6', '1', '1', '6', '3'] },
      ],
      scene: {
        items: [
          { id: 'rn-code', type: 'code', at: [-0.4, -4.4], title: 'dice.py', lines: ['import random', '', 'for i in range(5):', '    print(random.randint(1, 6))'], w: 4.8, highlight: 4 },
          rnMachine(),
          rnOut(ROLLS),
          ...ROLLS.map((v, k) => flyChip('rn-d', k, v)),
        ],
        links: [{ id: 'rn-l-call', from: { id: 'rn-code', line: 4 }, to: 'rn-m', kind: 'dashed', route: 'yx' }],
        focus: ['rn-m', 'rn-out'],
        timeline: {
          tracks: [
            { target: 'rn-out', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3, 4, 5], at: 0, dur: RT * 6 },
            ...ROLLS.flatMap((v, k) => fly('rn-d', k, v, RT * k + 50)),
          ],
          duration: RT * 6 + 1600,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'choice',
      kind: 'example',
      title: 'Picking from a sequence',
      body: [
        '`random.choice(seq)` picks **one** element. `random.sample(seq, k)` picks **k** elements, never the same position twice, and returns them in a **new list**; the original is untouched.',
        'Both pick by position: under the hood the machine draws a random index.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell (one possible run)', lines: [">>> import random", ">>> random.choice(['rock', 'paper', 'scissors'])", "'scissors'", '>>> numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]', '>>> random.sample(numbers, 3)', '[1, 2, 9]'] },
        { type: 'callout', tone: 'tip', text: '`sample` never repeats an element, so it is the right tool for lottery numbers. Calling `randint` seven times might give the same number twice.' },
      ],
      scene: {
        items: [
          rnMachine({ at: [0, 0] }),
          { id: 'rn-nums', type: 'cells', at: [6, -1.6], values: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], cellW: 0.7, color: 'mint', label: 'numbers', highlight: [0, 1, 8] },
          { id: 'rn-pick', type: 'cells', at: [7, 2.6], values: ['1', '2', '9'], cellW: 0.9, color: 'accent', indices: false, label: 'sample → new list' },
          { id: 'rn-n-nums', type: 'tag', at: [2.4, -4.4], name: 'numbers', to: { id: 'rn-nums', cell: 0 }, color: 'sky' },
        ],
        links: [
          { id: 'rn-l-pick', from: 'rn-m', to: { id: 'rn-nums', cell: 0 }, kind: 'dashed' },
        ],
        focus: ['rn-nums', 'rn-pick'],
        timeline: {
          tracks: [
            { target: 'rn-nums', do: 'steps', prop: 'highlight', values: [-1, [0], [0, 1], [0, 1, 8]], at: 0, dur: 3200 },
            { target: 'rn-l-pick', do: 'steps', prop: 'to', values: [{ id: 'rn-nums', cell: 4 }, { id: 'rn-nums', cell: 0 }, { id: 'rn-nums', cell: 1 }, { id: 'rn-nums', cell: 8 }], at: 0, dur: 3200 },
            { target: 'rn-pick', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3], at: 0, dur: 3200 },
            { target: 'rn-pick', do: 'pulse', at: 3600 },
          ],
          duration: 5200,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'shuffle',
      kind: 'example',
      title: 'shuffle changes the list in place',
      body: [
        '`random.shuffle(cards)` reorders the **same list object**: no copy is made, and the name `cards` still points where it did.',
        'Like other in-place methods, it returns `None`. Writing `cards = random.shuffle(cards)` would throw your list away.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell (one possible run)', lines: [">>> cards = ['A', 'K', 'Q', 'J', '10']", '>>> result = random.shuffle(cards)', '>>> cards', "['J', '10', 'A', 'Q', 'K']", '>>> print(result)', 'None'] },
      ],
      scene: {
        items: [
          rnMachine(),
          { id: 'rn-cards', type: 'cells', at: [6, -1.6], values: ['J', '10', 'A', 'Q', 'K'], cellW: 0.9, color: 'butter', label: 'the same list object' },
          { id: 'rn-n-cards', type: 'tag', at: [3.4, -3.4], name: 'cards', to: 'rn-cards', color: 'sky' },
          { id: 'rn-none', type: 'box', at: [6.6, 2.4], w: 1.2, d: 1.2, h: 0.6, color: 'gray', label: 'None', labelSize: 13 },
          { id: 'rn-n-res', type: 'tag', at: [4.2, 3.6], name: 'result', to: 'rn-none', color: 'sky' },
        ],
        links: [{ id: 'rn-l-pick', from: 'rn-m', to: 'rn-cards', kind: 'dashed', label: 'swaps' }],
        focus: ['rn-cards', 'rn-n-cards', 'rn-none'],
        timeline: {
          tracks: [
            { target: 'rn-cards', do: 'steps', prop: 'values', values: [['A', 'K', 'Q', 'J', '10'], ['A', '10', 'Q', 'J', 'K'], ['A', '10', 'Q', 'J', 'K'], ['J', '10', 'Q', 'A', 'K'], ['J', '10', 'A', 'Q', 'K']], at: 0, dur: 3600 },
            { target: 'rn-cards', do: 'steps', prop: 'highlight', values: [-1, [1, 4], [2, 2], [0, 3], [2, 3]], at: 0, dur: 3600 },
            { target: 'rn-n-cards', do: 'pulse', at: 3800 },
            { target: 'rn-none', do: 'show', at: 3800 },
            { target: 'rn-n-res', do: 'show', at: 4100 },
          ],
          duration: 5800,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'State',
      kind: 'how',
      title: 'Random numbers come from a machine',
      learn: 1,
      body: [
        'A computer cannot roll dice. `random` uses a **pseudo-random number generator** (PRNG): a deterministic machine with a hidden **internal state**.',
        'Each call **advances** the state by a fixed formula and derives the output from it. The numbers look random, but given the same state the machine always produces the same next value.',
      ],
      blocks: [
        { type: 'callout', tone: 'info', text: 'CPython’s generator is the **Mersenne Twister**. Its state is 624 32-bit numbers; `random.getstate()` returns it.' },
      ],
      scene: {
        items: [
          rnMachine(),
          { id: 'rn-states', type: 'cells', at: [5.2, -3], values: STATES, cellW: 0.9, color: 'lilac', label: 'hidden state: one step per call', indices: false, highlight: 5 },
          rnOut(ROLLS),
          ...ROLLS.map((v, k) => flyChip('rn-d', k, v)),
        ],
        links: [{ id: 'rn-l-state', from: 'rn-states', to: 'rn-m', kind: 'dashed', route: 'yx' }],
        focus: ['rn-states', 'rn-m'],
        timeline: {
          tracks: [
            { target: 'rn-states', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, 5], at: 0, dur: RT * 6 },
            { target: 'rn-out', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3, 4, 5], at: 0, dur: RT * 6 },
            ...ROLLS.flatMap((v, k) => fly('rn-d', k, v, RT * k + 50)),
          ],
          duration: RT * 6 + 1600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Seed',
      kind: 'how',
      title: 'A seed sets the starting state',
      learn: 2,
      body: [
        '`random.seed(42)` puts the machine into a **known starting state**. From there, the sequence is fixed: seed it with 42 again and you get **exactly the same numbers**.',
        'Without a seed, Python seeds itself once, at import, from the operating system’s randomness — so each run differs.',
      ],
      blocks: [
        { type: 'code', title: 'seeded.py', code: 'import random\n\nrandom.seed(42)\nprint([random.randint(1, 6) for i in range(5)])\nrandom.seed(42)\nprint([random.randint(1, 6) for i in range(5)])' },
        { type: 'terminal', lines: ['$ python3 seeded.py', '[6, 1, 1, 6, 3]', '[6, 1, 1, 6, 3]'] },
        { type: 'callout', tone: 'tip', text: 'Seeds make tests and simulations **reproducible**: the same input, the same "random" run.' },
      ],
      scene: {
        items: [
          rnMachine(),
          { id: 'rn-states', type: 'cells', at: [5.2, -3], values: STATES, cellW: 0.9, color: 'lilac', label: 'hidden state', indices: false, highlight: 5 },
          rnOut(ROLLS, { label: 'run 1 · seed(42)', indices: false }),
          { id: 'rn-out2', type: 'cells', at: [5.6, 3.6], values: ROLLS, cellW: 0.9, color: 'mint', label: 'run 2 · seed(42)', indices: false },
          { id: 'rn-seed', type: 'chip', at: [-3, 1.6, 0.02], text: 'seed(42)', color: 'accent', size: 'md', upright: true },
        ],
        focus: ['rn-out', 'rn-out2', 'rn-seed'],
        timeline: {
          tracks: [
            { target: 'rn-seed', do: 'pulse', at: 100 },
            { target: 'rn-states', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5], at: 0, dur: 600 * 12 },
            { target: 'rn-out', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3, 4, 5], at: 0, dur: 600 * 6 },
            { target: 'rn-seed', do: 'pulse', at: 600 * 6 },
            { target: 'rn-out2', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3, 4, 5], at: 600 * 6, dur: 600 * 6 },
            { target: 'rn-out2', do: 'pulse', at: 600 * 12 },
            { target: 'rn-out', do: 'pulse', at: 600 * 12 },
          ],
          duration: 600 * 12 + 1400,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Secrets',
      kind: 'tradeoff',
      title: 'Predictable is fine for games, not keys',
      learn: 3,
      body: [
        'Because the generator is deterministic, someone who sees enough of its output can **reconstruct its state** and predict every future value.',
        'For games, simulations and sampling that is harmless. For passwords, tokens and anything secret, use the `secrets` module, which draws from the operating system’s cryptographic source.',
      ],
      blocks: [
        { type: 'compare', left: { title: 'random', items: ['fast, reproducible with a seed', 'games, simulations, shuffling', 'predictable to an attacker'] }, right: { title: 'secrets', items: ['cannot be seeded or replayed', 'passwords, tokens, reset links', '`secrets.token_hex(8)`, `secrets.choice(…)`'] } },
      ],
      scene: {
        items: [
          rnMachine({ at: [0, 0], w: 2.8, d: 2.8 }),
          { id: 'rn-sec', type: 'machine', at: [7.6, -1.6], w: 2.8, d: 2.8, label: 'secrets', chipLabel: 'OS', chipColor: 'dark', busy: true },
          { id: 'rn-pred', type: 'chip', at: [0, 3.6, 0.02], text: 'next: predictable', color: 'rose', size: 'sm', upright: true },
          { id: 'rn-tok', type: 'chip', at: [7.6, 2, 0.02], text: "'bcd285ef0e3d7b4f'", color: 'butter', size: 'sm', upright: true, title: 'secrets.token_hex(8)' },
        ],
        focus: ['rn-sec', 'rn-tok', 'rn-pred'],
        timeline: {
          tracks: [
            { target: 'rn-pred', do: 'show', at: 600 },
            { target: 'rn-pred', do: 'blink', at: 1200, times: 2, dur: 800 },
            { target: 'rn-tok', do: 'show', at: 2400 },
            { target: 'rn-tok', do: 'steps', prop: 'text', values: ["'9f04c2e1b7a85d36'", "'51ea0d9c3b2f7e84'", "'bcd285ef0e3d7b4f'"], at: 2400, dur: 2400 },
          ],
          duration: 6200,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Random, but reproducible',
      body: [
        'The `random` module gives you dice, choices, shuffles and samples from one deterministic machine. Control its starting state with `seed`, and reach for `secrets` when the numbers must stay unguessable.',
      ],
      blocks: [
        { type: 'table', head: ['Call', 'Gives'], rows: [['`randint(a, b)`', 'an int, `a` ≤ n ≤ `b`'], ['`choice(seq)`', 'one element'], ['`sample(seq, k)`', 'a new list of k distinct elements'], ['`shuffle(lst)`', 'reorders `lst` in place, returns `None`'], ['`seed(n)`', 'resets the state: same sequence again']] },
      ],
      scene: {
        items: [
          { id: 'rn-seed', type: 'chip', at: [-3, 1.6, 0.02], text: 'seed(42)', color: 'accent', size: 'md', upright: true },
          rnMachine(),
          { id: 'rn-states', type: 'cells', at: [5.2, -3], values: STATES, cellW: 0.9, color: 'lilac', label: 'hidden state', indices: false, highlight: 5 },
          rnOut(ROLLS),
          ...ROLLS.map((v, k) => flyChip('rn-d', k, v)),
        ],
        timeline: {
          tracks: [
            { target: 'rn-seed', do: 'pulse', at: 100 },
            { target: 'rn-states', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 4, 5], at: 300, dur: RT * 6 },
            { target: 'rn-out', do: 'steps', prop: 'reveal', values: [0, 1, 2, 3, 4, 5], at: 300, dur: RT * 6 },
            ...ROLLS.flatMap((v, k) => fly('rn-d', k, v, 300 + RT * k + 50)),
          ],
          duration: RT * 6 + 2000,
        },
      },
    },
  ],
};

/* ═════════════════════════ 3 · Dates and Times ═════════════════════════ */

const DT_ROWS = [['year', '2026'], ['month', '12'], ['day', '24'], ['hour', '18'], ['minute', '30'], ['second', '0']];
const DT_CODE = ['from datetime import datetime', '', 'eve = datetime(2026, 12, 24, 18, 30)', 'print(eve.year, eve.month, eve.day)'];
const dtObj = (extra = {}) => ({ id: 'dt-eve', type: 'table', at: [5.2, -4.2], title: 'datetime object', color: 'peach', rows: DT_ROWS, w: 3.2, ...extra });
const DAYS = (n) => Array.from({ length: n }, (_, i) => String(21 + i));
const dtDays = (n, extra = {}) => ({ id: 'dt-days', type: 'cells', at: [4.4, 1.6], values: DAYS(n), cellW: 0.72, color: 'paper', indices: false, label: 'December 2026', ...extra });
// A name tag standing straight below (in front of) its day cell.
const dayX = (k, n) => 4.4 + (k - (n - 1) / 2) * 0.82;
const dtTag = (id, name, cell, n, extra = {}) => ({ id, type: 'tag', at: [dayX(cell, n) + 3.2, 4.8], name, to: { id: 'dt-days', cell }, color: 'sky', ...extra });
const FMT = ['%d', '.', '%m', '.', '%Y', ' ', '%H', ':', '%M'];
const FMT_OUT = ['24', '.', '12', '.', '2026', ' ', '18', ':', '30'];
const FMT_ROW = [2, -1, 1, -1, 0, -1, 3, -1, 4]; // which field each piece reads
const FT = 520;

const datesAndTimes = {
  id: 'dates-and-times',
  title: 'Dates and Times',
  summary:
    'The datetime module turns moments in time into objects: compare them, subtract them to get a timedelta, add a timedelta to move forward, and convert to and from text with format codes.',
  minutes: 8,
  learn: [
    'A `datetime` object bundles date and time fields',
    'Comparing and subtracting moments gives a `timedelta`',
    'Adding a `timedelta` moves a moment',
    'Text ↔ object with `strftime` and `strptime`',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'datetime',
      kind: 'concept',
      title: 'A datetime is one object, many fields',
      learn: 0,
      body: [
        'The `datetime` module defines a class with the same name. Calling it builds an **object** that holds one moment: year, month, day, hour, minute, second.',
        'Read each part as an **attribute**: `eve.year`, `eve.month`. `datetime.now()` builds one for the current moment.',
      ],
      blocks: [
        { type: 'code', title: 'eve.py', code: DT_CODE.join('\n') },
        { type: 'output', text: '2026 12 24' },
      ],
      scene: {
        items: [
          { id: 'dt-code', type: 'code', at: [-0.4, -2.4], title: 'eve.py', lines: DT_CODE, w: 5.8, highlight: 4 },
          dtObj({ highlight: [0, 1, 2] }),
          { id: 'dt-n-eve', type: 'tag', at: [8.4, -3.2], name: 'eve', to: { id: 'dt-eve', row: 0 }, color: 'sky' },
        ],
        focus: ['dt-eve', 'dt-n-eve'],
        timeline: {
          tracks: [
            { target: 'dt-code', do: 'steps', prop: 'highlight', values: [3, 4], at: 0, dur: 4000 },
            { target: 'dt-eve', do: 'tween', prop: 'reveal', from: 0, to: 6, at: 200, dur: 1600, ease: 'linear' },
            { target: 'dt-n-eve', do: 'show', at: 1700 },
            { target: 'dt-eve', do: 'steps', prop: 'highlight', values: [-1, 0, [0, 1], [0, 1, 2]], at: 2000, dur: 2400 },
          ],
          duration: 5600,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Compare',
      kind: 'example',
      title: 'Later moments compare as greater',
      body: [
        'Two datetimes compare like numbers on a time line: the **later** one is greater. `<`, `>`, `==` all work.',
        'Here `now` is the morning of the 21st and `eve` is the evening of the 24th.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> now = datetime(2026, 12, 21, 9, 0)', '>>> eve > now', 'True'] },
      ],
      scene: {
        items: [
          dtDays(5),
          dtTag('dt-n-now', 'now', 0, 5),
          dtTag('dt-n-eve', 'eve', 3, 5),
          { id: 'dt-cmp', type: 'chip', at: [9.4, -0.6, 0.02], text: 'eve > now  →  True', color: 'mint', size: 'md', upright: true },
        ],
        focus: ['dt-days', 'dt-cmp'],
        timeline: {
          tracks: [
            { target: 'dt-days', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 0, dur: 1000, ease: 'linear' },
            { target: 'dt-n-now', do: 'show', at: 1000 },
            { target: 'dt-n-eve', do: 'show', at: 1600 },
            { target: 'dt-days', do: 'steps', prop: 'highlight', values: [[0], [0, 3]], at: 1000, dur: 1300 },
            { target: 'dt-cmp', do: 'show', at: 2800 },
          ],
          duration: 4800,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Difference',
      kind: 'how',
      title: 'Subtracting gives a timedelta',
      learn: 1,
      body: [
        '`eve - now` is not a datetime. It is a `timedelta`: a new object that stores a **duration** in days, seconds and microseconds.',
        'Printed, it reads `3 days, 9:30:00`. Ask for `.days`, or `.total_seconds()` to get the whole span in one number.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> gap = eve - now', '>>> print(gap)', '3 days, 9:30:00', '>>> gap.days, gap.total_seconds()', '(3, 293400.0)'] },
      ],
      scene: {
        items: [
          dtDays(5, { span: { from: 0, to: 4, label: 'eve − now' } }),
          dtTag('dt-n-now', 'now', 0, 5),
          dtTag('dt-n-eve', 'eve', 3, 5),
          { id: 'dt-gap', type: 'table', at: [9.8, -2.4], title: 'timedelta object', color: 'mint', rows: [['days', '3'], ['seconds', '34200'], ['microseconds', '0']], w: 3.6 },
          { id: 'dt-n-gap', type: 'tag', at: [10.6, 0.8], name: 'gap', to: { id: 'dt-gap', row: 0, side: 'left' }, color: 'sky' },
        ],
        focus: ['dt-gap', 'dt-days'],
        timeline: {
          tracks: [
            { target: 'dt-days', do: 'tween', prop: 'span', from: { from: 0, to: 0, label: 'eve − now' }, to: { from: 0, to: 4, label: 'eve − now' }, at: 200, dur: 1400 },
            { target: 'dt-gap', do: 'show', at: 1800 },
            { target: 'dt-gap', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 1900, dur: 900, ease: 'linear' },
            { target: 'dt-n-gap', do: 'show', at: 2900 },
            { target: 'dt-gap', do: 'steps', prop: 'highlight', values: [0, 1, -1], at: 3300, dur: 1800 },
          ],
          duration: 6000,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Add',
      kind: 'example',
      title: 'Adding a timedelta moves a moment',
      learn: 2,
      body: [
        'The other direction: **datetime + timedelta → datetime**. `timedelta(days=10)` is ten days; add it to `now` and you get a new moment, ten days later, same time of day.',
        'Month and year boundaries are handled for you: adding 10 days to the 25th lands on the 4th of the next month.',
      ],
      blocks: [
        { type: 'code', title: 'deadline.py', code: 'from datetime import datetime, timedelta\n\nnow = datetime(2026, 12, 21, 9, 0)\ndue = now + timedelta(days=10)\nprint(due)' },
        { type: 'output', text: '2026-12-31 09:00:00' },
      ],
      scene: {
        items: [
          dtDays(11, { span: { from: 0, to: 10, label: '+10 days', level: 1 }, highlight: [0, 10] }),
          dtTag('dt-n-now', 'now', 0, 11),
          dtTag('dt-n-due', 'due', 10, 11),
        ],
        focus: ['dt-days', 'dt-n-due'],
        timeline: {
          tracks: [
            { target: 'dt-days', do: 'tween', prop: 'span', from: { from: 0, to: 0, label: '+10 days', level: 1 }, to: { from: 0, to: 10, label: '+10 days', level: 1 }, at: 300, dur: 2200, ease: 'linear' },
            { target: 'dt-n-due', do: 'show', at: 300 },
            { target: 'dt-n-due', do: 'steps', prop: 'to', values: Array.from({ length: 11 }, (_, c) => ({ id: 'dt-days', cell: c })), at: 300, dur: 2400 },
            { target: 'dt-days', do: 'steps', prop: 'highlight', values: [[0], [0, 10]], at: 300, dur: 4400 },
            { target: 'dt-n-due', do: 'pulse', at: 2900 },
          ],
          duration: 4800,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'strftime',
      kind: 'how',
      title: 'strftime: from object to text',
      learn: 3,
      body: [
        '`eve.strftime(format)` builds a **string**. The format is a template: each **code** such as `%d` or `%Y` is replaced by a field of the object; everything else is copied as is.',
        'So the same moment can be written the Finnish way, the American way, or any way you need.',
      ],
      blocks: [
        { type: 'table', head: ['Code', 'Means', 'For eve'], rows: [['`%d`', 'day, 2 digits', '`24`'], ['`%m`', 'month, 2 digits', '`12`'], ['`%Y`', 'year', '`2026`'], ['`%H:%M`', 'hour:minute', '`18:30`'], ['`%A`', 'weekday name', '`Thursday`']] },
        { type: 'terminal', title: 'Python shell', lines: ['>>> eve.strftime("%d.%m.%Y %H:%M")', "'24.12.2026 18:30'"] },
      ],
      scene: {
        items: [
          dtObj({ at: [0.4, -3.6], highlight: 4 }),
          { id: 'dt-fmt', type: 'cells', at: [5.2, 0], values: FMT, cellW: 0.86, color: 'butter', indices: false, label: 'format', highlight: 8 },
          { id: 'dt-out', type: 'cells', at: [5.2, 2.4], values: FMT_OUT, cellW: 0.86, color: 'accent', indices: false, label: 'result: str' },
        ],
        links: [{ id: 'dt-l-row', from: { id: 'dt-eve', row: 4 }, to: { id: 'dt-fmt', cell: 8 }, kind: 'flow', arrow: true }],
        focus: ['dt-fmt', 'dt-out', 'dt-eve'],
        timeline: {
          tracks: [
            { target: 'dt-fmt', do: 'steps', prop: 'highlight', values: FMT.map((_, i) => i), at: 0, dur: FT * 9 },
            { target: 'dt-out', do: 'steps', prop: 'reveal', values: FMT.map((_, i) => i + 1), at: 0, dur: FT * 9 },
            { target: 'dt-eve', do: 'steps', prop: 'highlight', values: FMT_ROW, at: 0, dur: FT * 9 },
            { target: 'dt-l-row', do: 'steps', prop: 'from', values: FMT_ROW.map((r) => ({ id: 'dt-eve', row: Math.max(r, 0) })), at: 0, dur: FT * 9 },
            { target: 'dt-l-row', do: 'steps', prop: 'to', values: FMT.map((_, i) => ({ id: 'dt-fmt', cell: i })), at: 0, dur: FT * 9 },
            { target: 'dt-out', do: 'pulse', at: FT * 9 + 100 },
          ],
          duration: FT * 9 + 1500,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'strptime',
      kind: 'how',
      title: 'strptime: from text back to an object',
      body: [
        '`datetime.strptime(text, format)` runs the template **backwards**: it reads the text, matches it piece by piece against the format, and builds a datetime. Fields the text does not mention get defaults (time 00:00).',
        'If the text does not fit the format, you get a `ValueError` — handy for checking user input.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> datetime.strptime("24.12.2026", "%d.%m.%Y")', 'datetime.datetime(2026, 12, 24, 0, 0)', '>>> datetime.strptime("2026-12-24", "%d.%m.%Y")', 'ValueError: time data \'2026-12-24\' does not match format \'%d.%m.%Y\''] },
      ],
      scene: {
        items: [
          { id: 'dt-out', type: 'cells', at: [3, 0.4], values: ['24', '.', '12', '.', '2026'], cellW: 0.7, color: 'butter', indices: false, label: 'text' },
          { id: 'dt-fmt', type: 'cells', at: [3, 2.8], values: ['%d', '.', '%m', '.', '%Y'], cellW: 0.7, color: 'butter', indices: false, label: 'format' },
          dtObj({ at: [9.6, -2.8], rows: [['year', '2026'], ['month', '12'], ['day', '24'], ['hour', '0'], ['minute', '0']], highlight: -1 }),
        ],
        links: [{ id: 'dt-l-parse', from: 'dt-out', to: 'dt-eve', kind: 'flow', arrow: true, label: 'parse' }],
        focus: ['dt-eve', 'dt-out', 'dt-fmt'],
        timeline: {
          tracks: [
            { target: 'dt-out', do: 'steps', prop: 'highlight', values: [0, 2, 4, -1], at: 0, dur: 3200 },
            { target: 'dt-fmt', do: 'steps', prop: 'highlight', values: [0, 2, 4, -1], at: 0, dur: 3200 },
            { target: 'dt-eve', do: 'steps', prop: 'rows', values: [[['day', '24']], [['month', '12'], ['day', '24']], [['year', '2026'], ['month', '12'], ['day', '24']], [['year', '2026'], ['month', '12'], ['day', '24'], ['hour', '0'], ['minute', '0']]], at: 0, dur: 3200 },
            { target: 'dt-eve', do: 'steps', prop: 'highlight', values: [0, 0, 0, [3, 4]], at: 0, dur: 3200 },
            { target: 'dt-eve', do: 'pulse', at: 3400 },
          ],
          duration: 5000,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Moments and durations',
      body: [
        'Two kinds of object do all the work: a **datetime** is a point on the time line, a **timedelta** is a distance along it. Text only appears at the edges, through `strftime` and `strptime`.',
      ],
      blocks: [
        { type: 'table', head: ['Expression', 'Result'], rows: [['`datetime − datetime`', '`timedelta`'], ['`datetime + timedelta`', '`datetime`'], ['`datetime < datetime`', '`bool`'], ['`d.strftime(fmt)`', '`str`'], ['`datetime.strptime(s, fmt)`', '`datetime`']] },
      ],
      scene: {
        items: [
          dtDays(11, { span: [{ from: 0, to: 4, label: 'eve − now' }, { from: 0, to: 10, label: '+10 days', level: 2 }] }),
          dtTag('dt-n-now', 'now', 0, 11),
          dtTag('dt-n-eve', 'eve', 3, 11),
          dtTag('dt-n-due', 'due', 10, 11),
        ],
        timeline: {
          tracks: [
            { target: 'dt-n-now', do: 'pulse', at: 300 },
            { target: 'dt-n-eve', do: 'pulse', at: 1000 },
            { target: 'dt-n-due', do: 'pulse', at: 1700 },
            { target: 'dt-days', do: 'steps', prop: 'highlight', values: [[0], [0, 3], [0, 3, 10]], at: 300, dur: 2100 },
          ],
          duration: 5400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 4 · Working with JSON ═════════════════════════ */

const JS_TEXT = ['{', '  "name": "Ada",', '  "langs": ["Python", "C"],', '  "age": 36', '}'];
const JS_TREE = {
  id: 'root', label: 'dict', color: 'peach',
  children: [
    { id: 'name', label: "'name': 'Ada'", color: 'butter' },
    { id: 'langs', label: "'langs': list", color: 'peach', children: [{ id: 'l0', label: "[0] 'Python'", color: 'butter' }, { id: 'l1', label: "[1] 'C'", color: 'butter' }] },
    { id: 'age', label: "'age': 36", color: 'mint' },
  ],
};
const jsText = (extra = {}) => ({ id: 'js-text', type: 'code', at: [-0.6, -3], title: 'ada.json', lines: JS_TEXT, w: 4.6, lineNumbers: false, ...extra });
const jsTree = (extra = {}) => ({ id: 'js-tree', type: 'tree', at: [9.4, -1.4], root: JS_TREE, title: 'Python objects', gapX: 1.0, ...extra });
const PEOPLE = [['Ada', '1815'], ['Alan', '1912'], ['Grace', '1906']];
const PT = 1300;

const jsonData = {
  id: 'json-data',
  title: 'Working with JSON',
  summary:
    'JSON is the text format the web uses to send data. The json module turns that text into ordinary dicts and lists — and back again — so you can reach into it with keys and indexes.',
  minutes: 8,
  learn: [
    'JSON is text that describes nested data',
    '`json.loads` and `json.load` build dicts and lists',
    'Reaching into nested data one hop at a time',
    '`json.dumps` turns objects back into text',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'JSON',
      kind: 'concept',
      title: 'JSON is text that describes data',
      learn: 0,
      body: [
        '**JSON** (JavaScript Object Notation) is a plain-text format for structured data. Web APIs send it, programs save settings in it.',
        'It has only a few building blocks, and each one matches a Python type: **objects** `{…}` become dicts, **arrays** `[…]` become lists.',
      ],
      blocks: [
        { type: 'table', head: ['JSON', 'Python'], rows: [['`{"k": v}` object', '`dict`'], ['`[a, b]` array', '`list`'], ['`"text"` string', '`str`'], ['`36`, `3.5` number', '`int`, `float`'], ['`true` / `false`', '`True` / `False`'], ['`null`', '`None`']] },
      ],
      scene: {
        items: [
          jsText({ highlight: 0 }),
          { id: 'js-map', type: 'table', at: [6.2, -3], title: 'JSON → Python', color: 'gray', rows: [['object {…}', 'dict'], ['array […]', 'list'], ['"string"', 'str'], ['number', 'int / float'], ['true / false', 'True / False'], ['null', 'None']], w: 4.4 },
        ],
        focus: ['js-text', 'js-map'],
        timeline: {
          tracks: [
            { target: 'js-map', do: 'tween', prop: 'reveal', from: 0, to: 6, at: 200, dur: 1800, ease: 'linear' },
            { target: 'js-text', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4, 0], at: 2200, dur: 3200 },
            { target: 'js-map', do: 'steps', prop: 'highlight', values: [0, 2, 1, 3, -1], at: 2200, dur: 3200 },
          ],
          duration: 6400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'loads',
      kind: 'how',
      title: 'json.loads builds the objects',
      learn: 1,
      body: [
        '`json.loads(text)` — *load from string* — parses the text and builds **real Python objects**: a dict whose `"langs"` key refers to a list of two strings.',
        'After that, the JSON text is no longer involved. `data` is an ordinary dict; nothing about it remembers it came from JSON.',
      ],
      blocks: [
        { type: 'code', title: 'load.py', code: 'import json\n\ntext = \'{"name": "Ada", "langs": ["Python", "C"], "age": 36}\'\ndata = json.loads(text)\nprint(type(data), data["age"])' },
        { type: 'output', text: "<class 'dict'> 36" },
      ],
      scene: {
        items: [
          jsText({ highlight: 0 }),
          { id: 'js-m', type: 'machine', at: [3.4, 2.4], w: 2.6, d: 2.6, label: 'json', chipLabel: 'loads', busy: true },
          jsTree(),
          { id: 'js-n-data', type: 'tag', at: [5.4, -1.4], lift: 34, name: 'data', to: { id: 'js-tree', node: 'root' }, color: 'sky' },
        ],
        links: [
          { id: 'js-l-in', from: 'js-text', to: 'js-m', kind: 'flow', route: 'yx', arrow: true },
          { id: 'js-l-out', from: 'js-m', to: 'js-tree', kind: 'pipe', arrow: true },
        ],
        focus: ['js-tree', 'js-m'],
        timeline: {
          tracks: [
            { target: 'js-text', do: 'steps', prop: 'highlight', values: [1, 2, 3, 4, 5], at: 0, dur: 2000 },
            { target: 'js-tree', do: 'tween', prop: 'reveal', from: 0, to: 6, at: 600, dur: 2400, ease: 'linear' },
            { target: 'js-n-data', do: 'show', at: 3200 },
          ],
          duration: 5200,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Nested',
      kind: 'example',
      title: 'Reach in one hop at a time',
      learn: 2,
      body: [
        'Nested data is read **left to right**, one subscript per level. `data["langs"]` gives the list; `[0]` on that list gives its first string.',
        'If you are unsure what a level holds, print it or its `type()` before going deeper.',
      ],
      blocks: [
        { type: 'sequence', items: ['`data` → the dict', '`data["langs"]` → the list `["Python", "C"]`', '`data["langs"][0]` → `\'Python\'`'] },
      ],
      scene: {
        items: [
          jsTree({ highlight: ['root', 'langs', 'l0'] }),
          { id: 'js-n-data', type: 'tag', at: [5.4, -1.4], lift: 34, name: 'data', to: { id: 'js-tree', node: 'root' }, color: 'sky' },
          { id: 'js-expr', type: 'bubble', at: [9.4, -1.4, 0.6], to: { id: 'js-tree', node: 'l0' }, text: 'data["langs"][0]  →  \'Python\'', tone: 'accent', offset: [-150, 70], size: 14 },
        ],
        focus: ['js-tree', 'js-expr'],
        timeline: {
          tracks: [
            { target: 'js-tree', do: 'steps', prop: 'highlight', values: [['root'], ['root', 'langs'], ['root', 'langs', 'l0']], at: 0, dur: 3600 },
            { target: 'js-expr', do: 'steps', prop: 'to', values: ['root', 'langs', 'l0'].map((node) => ({ id: 'js-tree', node })), at: 0, dur: 3600 },
            { target: 'js-expr', do: 'steps', prop: 'text', values: ['data', 'data["langs"]', 'data["langs"][0]  →  \'Python\''], at: 0, dur: 3600 },
          ],
          duration: 5200,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Records',
      kind: 'example',
      title: 'A JSON file of records',
      body: [
        'A common shape: a file holding a **list of objects**, one per record. `json.load(f)` — no *s* — reads straight from an open file.',
        'You get a list of dicts, and a plain `for` loop visits each record.',
      ],
      blocks: [
        { type: 'code', title: 'people.py', runnable: false, code: 'import json\n\nwith open("people.json") as f:\n    people = json.load(f)\n\nfor person in people:\n    print(person["name"], person["born"])' },
        { type: 'terminal', lines: ['$ python3 people.py', 'Ada 1815', 'Alan 1912', 'Grace 1906'] },
      ],
      scene: {
        items: [
          { id: 'js-file', type: 'file', at: [-1.2, 1.4], name: 'people.json', text: ['[', '{"name": "Ada", …},', '{"name": "Alan", …},', '{"name": "Grace", …}', ']'] },
          { id: 'js-list', type: 'cells', at: [4, 1.4], values: ['dict', 'dict', 'dict'], cellW: 1.2, color: 'peach', label: 'people (list)', highlight: 2 },
          { id: 'js-n-p', type: 'tag', at: [4, -1.2], name: 'person', to: { id: 'js-list', cell: 2 }, color: 'sky' },
          { id: 'js-rec', type: 'table', at: [7.4, -3.4], title: 'person', color: 'peach', rows: [['"name"', "'Grace'"], ['"born"', '1906']], w: 3.2 },
          { id: 'js-term', type: 'screen', at: [10.8, 1.8], w: 3.6, rows: 4, lines: PEOPLE.map((p) => p.join(' ')) },
        ],
        links: [
          { id: 'js-l-load', from: 'js-file', to: 'js-list', kind: 'flow', arrow: true, label: 'json.load' },
          { id: 'js-l-rec', from: { id: 'js-list', cell: 2 }, to: 'js-rec', kind: 'dashed' },
        ],
        focus: ['js-list', 'js-rec', 'js-term'],
        timeline: {
          tracks: [
            { target: 'js-list', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 0, dur: 900, ease: 'linear' },
            { target: 'js-n-p', do: 'show', at: 1000 },
            { target: 'js-n-p', do: 'steps', prop: 'to', values: [0, 1, 2].map((c) => ({ id: 'js-list', cell: c })), at: 1000, dur: PT * 3 },
            { target: 'js-l-rec', do: 'steps', prop: 'from', values: [0, 1, 2].map((c) => ({ id: 'js-list', cell: c })), at: 1000, dur: PT * 3 },
            { target: 'js-list', do: 'steps', prop: 'highlight', values: [0, 1, 2], at: 1000, dur: PT * 3 },
            { target: 'js-rec', do: 'steps', prop: 'rows', values: PEOPLE.map(([n, y]) => [['"name"', `'${n}'`], ['"born"', y]]), at: 1000, dur: PT * 3 },
            { target: 'js-term', do: 'steps', prop: 'lines', values: [[], ...PEOPLE.map((_, i) => PEOPLE.slice(0, i + 1).map((p) => p.join(' ')))], at: 700, dur: PT * 4 },
          ],
          duration: 1000 + PT * 3 + 1400,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'dumps',
      kind: 'how',
      title: 'json.dumps writes text back',
      learn: 3,
      body: [
        '`json.dumps(obj)` — *dump to string* — goes the other way: it walks your dicts and lists and writes JSON text. `True` becomes `true`, `None` becomes `null`.',
        'JSON has no tuples, so a tuple comes out as an **array**; load it again and you get a list. `json.dump(obj, f, indent=2)` writes readable text straight into a file.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: [">>> json.dumps({'ok': True, 'missing': None, 'pair': (1, 2)})", '\'{"ok": true, "missing": null, "pair": [1, 2]}\''] },
      ],
      scene: {
        items: [
          { id: 'js-py', type: 'table', at: [-0.4, -3], title: 'dict', color: 'peach', rows: [["'ok'", 'True'], ["'missing'", 'None'], ["'pair'", '(1, 2)']], w: 3.6 },
          { id: 'js-m', type: 'machine', at: [3.4, 2.4], w: 2.6, d: 2.6, label: 'json', chipLabel: 'dumps', busy: true },
          { id: 'js-text', type: 'code', at: [8.8, -1.6], title: 'JSON text (a str)', lines: ['{', '  "ok": true,', '  "missing": null,', '  "pair": [1, 2]', '}'], w: 4.2, lineNumbers: false },
        ],
        links: [
          { id: 'js-l-in', from: 'js-py', to: 'js-m', kind: 'flow', route: 'yx', arrow: true },
          { id: 'js-l-out', from: 'js-m', to: 'js-text', kind: 'pipe', arrow: true },
        ],
        focus: ['js-py', 'js-text'],
        timeline: {
          tracks: [
            { target: 'js-py', do: 'steps', prop: 'highlight', values: [0, 1, 2, -1], at: 600, dur: 3200 },
            { target: 'js-text', do: 'steps', prop: 'reveal', values: [1, 2, 3, 4, 5], at: 0, dur: 4000 },
            { target: 'js-text', do: 'steps', prop: 'highlight', values: [0, 2, 3, 4, 0], at: 0, dur: 4000 },
          ],
          duration: 5600,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Strict',
      kind: 'problem',
      title: 'JSON is stricter than Python',
      body: [
        'JSON looks like Python but is not. Strings and keys need **double quotes**, and a **trailing comma** is an error. So is `True` or `None` — JSON spells them `true` and `null`.',
        'Bad text makes `json.loads` raise `json.JSONDecodeError`, which tells you the line and column where it gave up.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: [">>> json.loads(\"{'name': 'Ada'}\")", 'json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)'] },
        { type: 'callout', tone: 'tip', text: '`JSONDecodeError` is a subclass of `ValueError`, so `except ValueError:` catches it too.' },
      ],
      scene: {
        items: [
          { id: 'js-text', type: 'code', at: [-0.6, -3], title: 'bad.json', lines: ["{'name': 'Ada'}"], w: 4.4, lineNumbers: false, marks: { 1: 'error' } },
          { id: 'js-m', type: 'machine', at: [3.4, 2.4], w: 2.6, d: 2.6, label: 'json', chipLabel: 'loads', busy: true },
          { id: 'js-err', type: 'chip', at: [8.4, 2.4, 0.02], text: 'JSONDecodeError', color: 'rose', size: 'md', upright: true },
          { id: 'js-hint', type: 'bubble', at: [-0.6, -3, 1.4], text: 'single quotes: not JSON', offset: [-40, -70], size: 13 },
        ],
        links: [
          { id: 'js-l-in', from: 'js-text', to: 'js-m', kind: 'flow', route: 'yx', arrow: true },
          { id: 'js-l-out', from: 'js-m', to: 'js-err', kind: 'line', arrow: true, color: 'rose' },
        ],
        focus: ['js-err', 'js-text'],
        timeline: {
          tracks: [
            { target: 'js-m', do: 'pulse', at: 600 },
            { target: 'js-err', do: 'show', at: 1500 },
            { target: 'js-err', do: 'pulse', at: 1800 },
            { target: 'js-hint', do: 'show', at: 2600 },
          ],
          duration: 5000,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Text at the edges, objects inside',
      body: [
        'Read JSON as early as possible and write it as late as possible. In between, your program works with plain dicts and lists, using everything you already know about them.',
      ],
      blocks: [
        { type: 'table', head: ['Function', 'Direction'], rows: [['`json.loads(s)`', 'str → objects'], ['`json.load(f)`', 'file → objects'], ['`json.dumps(obj)`', 'objects → str'], ['`json.dump(obj, f)`', 'objects → file']] },
      ],
      scene: {
        items: [
          jsText({ highlight: 0 }),
          { id: 'js-m', type: 'machine', at: [3.4, 2.4], w: 2.6, d: 2.6, label: 'json', chipLabel: '⇄', busy: true },
          jsTree(),
          { id: 'js-n-data', type: 'tag', at: [5.4, -1.4], lift: 34, name: 'data', to: { id: 'js-tree', node: 'root' }, color: 'sky' },
        ],
        links: [
          { id: 'js-l-in', from: 'js-text', to: 'js-m', kind: 'flow', route: 'yx' },
          { id: 'js-l-out', from: 'js-m', to: 'js-tree', kind: 'pipe' },
        ],
        timeline: {
          tracks: [
            { target: 'js-tree', do: 'steps', prop: 'highlight', values: [[], ['root'], ['name', 'langs', 'age'], ['l0', 'l1'], []], at: 300, dur: 4000 },
            { target: 'js-text', do: 'steps', prop: 'highlight', values: [0, 1, 2, 3, 0], at: 300, dur: 4000 },
          ],
          duration: 5600,
        },
      },
    },
  ],
};

/* ═════════════════════════ 5 · Writing Your Own Modules ═════════════════════════ */

const WORDS_SRC = ['def first_word(text: str) -> str:', '    return text.split()[0]', '', 'def last_word(text: str) -> str:', '    return text.split()[-1]', '', 'print(first_word("hello world"))'];
const WORDS_GUARD = [...WORDS_SRC.slice(0, 6), 'if __name__ == "__main__":', '    print(first_word("hello world"))'];
const WM_MAIN = ['import words', '', 'print(words.last_word("modules are files"))'];
const WORDS_NS = [['__name__', "'words'"], ['first_word', '→ function'], ['last_word', '→ function']];
const wmWords = (lines, extra = {}) => ({ id: 'wm-words', type: 'code', at: [0, -3], title: 'words.py', lines, w: 5.4, ...extra });
const wmMain = (extra = {}) => ({ id: 'wm-main', type: 'code', at: [6.4, -9.4], title: 'main.py', lines: WM_MAIN, w: 6.4, ...extra });
const wmMod = (rows, extra = {}) => ({ id: 'wm-mod', type: 'table', at: [8.2, -3.4], title: 'module words', color: 'lilac', rows, w: 3.8, ...extra });
const wmTerm = (lines, extra = {}) => ({ id: 'wm-term', type: 'screen', at: [3.4, 1.4], w: 4.4, rows: 3, lines, ...extra });

const writingModules = {
  id: 'writing-modules',
  title: 'Writing Your Own Modules',
  summary:
    'Any .py file you write can be imported. Type hints make its functions easy to use correctly, and the __name__ check lets one file be both a reusable module and a runnable program.',
  minutes: 8,
  learn: [
    'Any `.py` file can be imported as a module',
    'Type hints describe what a function expects',
    '`__name__` tells a file how it was started',
    'Guarding test code with `if __name__ == "__main__":`',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'Your file',
      kind: 'concept',
      title: 'Your own file is a module too',
      learn: 0,
      body: [
        'Save some functions in `words.py`. Any other file **in the same folder** can now `import words` — the same machinery as for `math`: search `sys.path`, run the file once, bind a module object.',
        'The module name is the file name **without** `.py`. Its functions are reached with a dot.',
      ],
      blocks: [
        { type: 'code', title: 'main.py', runnable: false, code: WM_MAIN.join('\n') },
        { type: 'output', text: 'files' },
      ],
      scene: {
        items: [
          wmWords(WORDS_SRC.slice(0, 5), { highlight: 4 }),
          wmMain({ highlight: 3 }),
          wmMod(WORDS_NS, { highlight: 'last_word' }),
          { id: 'wm-n-words', type: 'tag', at: [11.4, -5.6], name: 'words', note: 'in main.py', to: { id: 'wm-mod', row: 0 }, color: 'sky' },
          wmTerm(['$ python3 main.py', 'files']),
        ],
        links: [{ id: 'wm-l-run', from: 'wm-words', to: 'wm-mod', kind: 'flow', arrow: true, label: 'runs into' }],
        focus: ['wm-mod', 'wm-words', 'wm-main'],
        timeline: {
          tracks: [
            { target: 'wm-main', do: 'steps', prop: 'highlight', values: [1, 1, 3], at: 0, dur: 4200 },
            { target: 'wm-words', do: 'steps', prop: 'highlight', values: [1, 4, 5], at: 0, dur: 3000 },
            { target: 'wm-mod', do: 'steps', prop: 'rows', values: [WORDS_NS.slice(0, 1), WORDS_NS.slice(0, 2), WORDS_NS], at: 0, dur: 3000 },
            { target: 'wm-n-words', do: 'show', at: 2600 },
            { target: 'wm-mod', do: 'steps', prop: 'highlight', values: [-1, 'last_word'], at: 2800, dur: 1600 },
            { target: 'wm-term', do: 'steps', prop: 'lines', values: [['$ python3 main.py'], ['$ python3 main.py', 'files']], at: 0, dur: 4600 },
          ],
          duration: 6000,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'Type hints',
      kind: 'how',
      title: 'Type hints describe the interface',
      learn: 1,
      body: [
        '`text: str` and `-> str` are **type hints**: they say this function takes a string and returns a string. Anyone importing your module sees that at a glance, and editors use it to warn early.',
        'Python stores the hints on the function, in `__annotations__`, but does **not check them** at run time. Pass an int and the call still starts — then fails inside.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> words.first_word.__annotations__', "{'text': <class 'str'>, 'return': <class 'str'>}", '>>> words.first_word(5)', "AttributeError: 'int' object has no attribute 'split'"] },
        { type: 'callout', tone: 'tip', text: 'A **type checker** such as mypy reads the hints *before* running and reports `first_word(5)` as a bug.' },
      ],
      scene: {
        items: [
          wmWords(WORDS_SRC.slice(0, 5), { highlight: 1 }),
          { id: 'wm-fn', type: 'box', at: [7, 0.4], w: 2, d: 1.6, h: 0.9, color: 'lilac', label: 'first_word', sub: 'function', labelSize: 12 },
          { id: 'wm-ann', type: 'table', at: [8.6, -4.4], title: '__annotations__', color: 'lilac', rows: [['text', 'str'], ['return', 'str']], w: 3.2 },
          { id: 'wm-in', type: 'chip', at: [7, 0.4, 1.2], text: '5', color: 'mint', size: 'sm', upright: true },
          { id: 'wm-res', type: 'chip', at: [10.6, 2.2, 0.02], text: 'AttributeError', color: 'rose', size: 'md', upright: true },
        ],
        links: [{ id: 'wm-l-ann', from: 'wm-fn', to: 'wm-ann', kind: 'dashed', label: 'stored, not enforced' }],
        focus: ['wm-fn', 'wm-ann', 'wm-res'],
        timeline: {
          tracks: [
            { target: 'wm-ann', do: 'steps', prop: 'highlight', values: [0, 1, -1], at: 0, dur: 2400 },
            { target: 'wm-in', do: 'steps', prop: 'text', values: ['"hello world"', '5'], at: 0, dur: 5000 },
            { target: 'wm-in', do: 'steps', prop: 'color', values: ['butter', 'mint'], at: 0, dur: 5000 },
            { target: 'wm-in', do: 'move', path: [[4, 3.6, 0.6], [7, 0.4, 1.2]], at: 300, dur: 1000 },
            { target: 'wm-in', do: 'move', path: [[4, 3.6, 0.6], [7, 0.4, 1.2]], at: 2800, dur: 1000 },
            { target: 'wm-res', do: 'steps', prop: 'text', values: ["'hello'", 'AttributeError'], at: 0, dur: 5000 },
            { target: 'wm-res', do: 'steps', prop: 'color', values: ['butter', 'rose'], at: 0, dur: 5000 },
            { target: 'wm-res', do: 'show', at: 1400 },
            { target: 'wm-res', do: 'pulse', at: 3900 },
          ],
          duration: 6200,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'Side effect',
      kind: 'problem',
      title: 'Test code runs on import, too',
      body: [
        'While writing `words.py` you added a quick test at the bottom: `print(first_word("hello world"))`. Running the file shows `hello` — good.',
        'But importing **runs the whole file**. Now every program that does `import words` prints a stray `hello` before its own output.',
      ],
      blocks: [
        { type: 'terminal', lines: ['$ python3 main.py', 'hello', 'files'] },
      ],
      scene: {
        items: [
          wmWords(WORDS_SRC, { highlight: 7, marks: { 7: 'error' } }),
          wmMain({ highlight: 1 }),
          wmMod(WORDS_NS),
          wmTerm(['$ python3 main.py', 'hello', 'files'], { highlight: [2] }),
        ],
        focus: ['wm-words', 'wm-term'],
        timeline: {
          tracks: [
            { target: 'wm-main', do: 'steps', prop: 'highlight', values: [1, 1, 1, 3], at: 0, dur: 4400 },
            { target: 'wm-words', do: 'steps', prop: 'highlight', values: [1, 4, 7, 0], at: 0, dur: 4400 },
            { target: 'wm-term', do: 'steps', prop: 'lines', values: [['$ python3 main.py'], ['$ python3 main.py'], ['$ python3 main.py', 'hello'], ['$ python3 main.py', 'hello', 'files']], at: 0, dur: 4400 },
            { target: 'wm-term', do: 'pulse', at: 2300 },
          ],
          duration: 5800,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: '__name__',
      kind: 'how',
      title: '__name__ tells how the file started',
      learn: 2,
      body: [
        'Every module gets a variable `__name__` before its code runs. When a file is **imported**, it holds the module name: `\'words\'`.',
        'When you **run** the file directly, Python names it `\'__main__\'` instead — the main program. The same file, two different values.',
      ],
      blocks: [
        { type: 'compare', left: { title: '$ python3 words.py', items: ["`__name__ == '__main__'`", 'the file is the program'] }, right: { title: '$ python3 main.py', items: ["inside words: `__name__ == 'words'`", 'the file is a library'] } },
      ],
      scene: {
        items: [
          wmWords(WORDS_SRC.slice(0, 5)),
          { id: 'wm-term', type: 'screen', at: [3.4, 1.4], w: 4.4, rows: 2, lines: ['$ python3 main.py'] },
          wmMod([['__name__', "'words'"], ['first_word', '→ function'], ['last_word', '→ function']], { highlight: 0 }),
          { id: 'wm-name', type: 'chip', at: [9.6, 0.2, 0.02], text: "imported → 'words'", color: 'accent', size: 'md', upright: true },
        ],
        focus: ['wm-mod', 'wm-name', 'wm-term'],
        timeline: {
          tracks: [
            { target: 'wm-term', do: 'steps', prop: 'lines', values: [['$ python3 words.py'], ['$ python3 main.py']], at: 0, dur: 6400 },
            { target: 'wm-mod', do: 'steps', prop: 'title', values: ['module __main__', 'module words'], at: 0, dur: 6400 },
            { target: 'wm-mod', do: 'steps', prop: 'rows', values: [[['__name__', "'__main__'"], ['first_word', '→ function'], ['last_word', '→ function']], [['__name__', "'words'"], ['first_word', '→ function'], ['last_word', '→ function']]], at: 0, dur: 6400 },
            { target: 'wm-name', do: 'steps', prop: 'text', values: ["run → '__main__'", "imported → 'words'"], at: 0, dur: 6400 },
            { target: 'wm-mod', do: 'pulse', at: 400 },
            { target: 'wm-mod', do: 'pulse', at: 3600 },
          ],
          duration: 6800,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'Main guard',
      kind: 'example',
      title: 'The main guard: run tests only as a program',
      learn: 3,
      body: [
        'Put the test code under `if __name__ == "__main__":`. Run `words.py` directly and the condition is true: the tests run. Import it and the condition is false: the block is skipped.',
        'One file, two roles — a program for you while developing, a clean library for everyone who imports it.',
      ],
      blocks: [
        { type: 'code', title: 'words.py (end)', runnable: false, code: 'if __name__ == "__main__":\n    print(first_word("hello world"))' },
        { type: 'terminal', lines: ['$ python3 words.py', 'hello', '$ python3 main.py', 'files'] },
      ],
      scene: {
        items: [
          wmWords(WORDS_GUARD, { highlight: 7 }),
          { id: 'wm-gate', type: 'diamond', at: [6.4, 0.6], text: '__name__ == "__main__"', yes: 'True', no: 'False', state: false, w: 3.6, title: 'if' },
          { id: 'wm-test', type: 'box', at: [10.6, 0.6], w: 1.8, d: 1.4, h: 0.6, color: 'mint', label: 'run tests', labelSize: 12 },
          { id: 'wm-skip', type: 'box', at: [6.4, 4.4], w: 1.8, d: 1.4, h: 0.6, color: 'gray', label: 'skip', labelSize: 12 },
          { id: 'wm-term', type: 'screen', at: [12.4, -3.4], w: 3.8, rows: 3, lines: ['$ python3 main.py', 'files'] },
        ],
        links: [
          { id: 'wm-l-yes', from: { id: 'wm-gate', side: 'right' }, to: 'wm-test', kind: 'flow', arrow: true },
          { id: 'wm-l-no', from: { id: 'wm-gate', side: 'left' }, to: 'wm-skip', kind: 'flow', arrow: true, route: 'yx' },
        ],
        focus: ['wm-gate', 'wm-term'],
        timeline: {
          tracks: [
            { target: 'wm-gate', do: 'steps', prop: 'state', values: [true, false], at: 0, dur: 6400 },
            { target: 'wm-term', do: 'steps', prop: 'lines', values: [['$ python3 words.py', 'hello'], ['$ python3 main.py', 'files']], at: 0, dur: 6400 },
            { target: 'wm-words', do: 'steps', prop: 'highlight', values: [7, 8, 7], at: 0, dur: 4800 },
            { target: 'wm-test', do: 'pulse', at: 1200 },
            { target: 'wm-skip', do: 'pulse', at: 4400 },
          ],
          duration: 6800,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'A module and a program in one file',
      body: [
        'Your files become modules the moment another file imports them. Give their functions clear names and type hints, and keep test code behind the main guard so importing stays silent.',
      ],
      blocks: [
        { type: 'checklist', items: ['`import words` finds `words.py` next to your script', 'Hints like `text: str -> str` document, they do not enforce', "`__name__` is `'__main__'` when run, the module name when imported", 'Test code goes under `if __name__ == "__main__":`'] },
      ],
      scene: {
        items: [
          wmWords(WORDS_GUARD, { highlight: 0 }),
          wmMain({ highlight: 1 }),
          wmMod(WORDS_NS, { highlight: 0 }),
          { id: 'wm-n-words', type: 'tag', at: [11.4, -5.6], name: 'words', note: 'in main.py', to: { id: 'wm-mod', row: 0 }, color: 'sky' },
          wmTerm(['$ python3 main.py', 'files']),
        ],
        links: [{ id: 'wm-l-run', from: 'wm-words', to: 'wm-mod', kind: 'flow', arrow: true, label: 'runs into' }],
        timeline: {
          tracks: [
            { target: 'wm-words', do: 'steps', prop: 'highlight', values: [1, 4, 7, 0], at: 300, dur: 3600 },
            { target: 'wm-mod', do: 'pulse', at: 3000 },
            { target: 'wm-term', do: 'pulse', at: 4000 },
          ],
          duration: 5400,
        },
      },
    },
  ],
};

/* ═════════════════════════ 6 · Handy Python Features ═════════════════════════ */

const TRAP_SRC = ['def add_item(item, box=[]):', '    box.append(item)', '    return box', '', 'a = add_item("x")', 'b = add_item("y")', 'print(a, b, a is b)'];
const FIX_SRC = ['def add_item(item, box=None):', '    if box is None:', '        box = []', '    box.append(item)', '    return box'];
const FELSE_SRC = ['for n in [3, 5, 7]:', '    if n % 2 == 0:', '        print("found", n)', '        break', 'else:', '    print("no even number")'];
const mfCode = (id, title, lines, extra = {}) => ({ id, type: 'code', at: [0, -3], title, lines, w: 5, ...extra });
const mfFn = (label, extra = {}) => ({ id: 'mf-fn', type: 'box', at: [6.6, -2.6], w: 2, d: 1.6, h: 0.9, color: 'lilac', label, sub: 'function', labelSize: 12, ...extra });
const EMPTY = { v: '', empty: true };
const TT = 1000;

const moreFeatures = {
  id: 'more-features',
  title: 'Handy Python Features',
  summary:
    'A toolbox of small features: one-line conditionals, pass, loops with else, default parameters (and the trap hiding in mutable defaults), and functions that accept any number of arguments.',
  minutes: 10,
  learn: [
    'Conditional expressions and `pass`',
    'A loop’s `else` runs when no `break` happened',
    'Defaults are evaluated once: the mutable-default trap',
    'Any number of arguments: `*args` and `**kwargs`',
  ],
  steps: [
    /* 1 ─────────────────────────────── */
    {
      short: 'x if c else y',
      kind: 'concept',
      title: 'A conditional expression picks a value',
      learn: 0,
      body: [
        '`A if condition else B` is an **expression**: it evaluates the condition, then evaluates and returns **only one** of `A` or `B`. Use it where a full `if` statement would only choose a value.',
        'It reads like English: *"even" if x is divisible by two, else "odd"*.',
      ],
      blocks: [
        { type: 'code', title: 'parity.py', code: 'x = 7\nlabel = "even" if x % 2 == 0 else "odd"\nprint(label)' },
        { type: 'output', text: 'odd' },
      ],
      scene: {
        items: [
          { id: 'mf-x', type: 'chip', at: [3.2, -2.4, 0.02], text: 'x = 7', color: 'mint', size: 'md', upright: true },
          { id: 'mf-gate', type: 'diamond', at: [5.4, 0.6], text: 'x % 2 == 0', yes: 'True', no: 'False', state: false },
          { id: 'mf-even', type: 'chip', at: [9.4, 0.6, 0.02], text: '"even"', color: 'butter', size: 'md', upright: true },
          { id: 'mf-odd', type: 'chip', at: [5.4, 4.2, 0.02], text: '"odd"', color: 'butter', size: 'md', upright: true },
          { id: 'mf-n-label', type: 'tag', at: [2.6, 4.6], name: 'label', to: 'mf-odd', color: 'sky' },
        ],
        links: [
          { id: 'mf-l-yes', from: { id: 'mf-gate', side: 'right' }, to: 'mf-even', kind: 'flow', arrow: true },
          { id: 'mf-l-no', from: { id: 'mf-gate', side: 'left' }, to: 'mf-odd', kind: 'flow', arrow: true, route: 'yx' },
        ],
        focus: ['mf-gate', 'mf-n-label'],
        timeline: {
          tracks: [
            { target: 'mf-x', do: 'steps', prop: 'text', values: ['x = 8', 'x = 7'], at: 0, dur: 6000 },
            { target: 'mf-gate', do: 'steps', prop: 'state', values: [true, false], at: 0, dur: 6000 },
            { target: 'mf-n-label', do: 'steps', prop: 'to', values: ['mf-even', 'mf-odd'], at: 0, dur: 6000 },
            { target: 'mf-even', do: 'pulse', at: 900 },
            { target: 'mf-odd', do: 'pulse', at: 3900 },
          ],
          duration: 6400,
        },
      },
    },

    /* 2 ─────────────────────────────── */
    {
      short: 'pass',
      kind: 'concept',
      title: 'pass: a block that does nothing',
      body: [
        'Python needs at least one statement in every block. `pass` is that statement when you have nothing to say yet: a placeholder that does nothing at all.',
        '`def todo(): pass` still creates a real function. Calling it pushes a frame, runs nothing, and returns `None`.',
      ],
      blocks: [
        { type: 'code', title: 'todo.py', code: 'def todo():\n    pass  # write this later\n\nprint(todo())' },
        { type: 'output', text: 'None' },
      ],
      scene: {
        items: [
          mfCode('mf-code', 'todo.py', ['def todo():', '    pass  # write this later', '', 'print(todo())'], { highlight: 4 }),
          mfFn('todo'),
          { id: 'mf-calls', type: 'stack', at: [6.4, 1.6], w: 3, d: 1.5, layerH: 0.55, title: 'call stack', layers: [{ label: '<module>', color: 'sand' }], minLayers: 2, mono: true, labelSize: 13 },
          { id: 'mf-ret', type: 'chip', at: [10, 1.6, 0.02], text: 'None', color: 'gray', size: 'md', upright: true, title: 'returned' },
        ],
        focus: ['mf-fn', 'mf-calls', 'mf-ret', 'mf-code'],
        timeline: {
          tracks: [
            { target: 'mf-code', do: 'steps', prop: 'highlight', values: [1, 4, 2, 4], at: 0, dur: 4000 },
            { target: 'mf-fn', do: 'show', at: 300 },
            { target: 'mf-calls', do: 'steps', prop: 'layers', values: [[{ label: '<module>', color: 'sand' }], [{ label: '<module>', color: 'sand' }], [{ label: '<module>', color: 'sand' }, { label: 'todo()', color: 'lilac' }], [{ label: '<module>', color: 'sand' }]], at: 0, dur: 4000 },
            { target: 'mf-ret', do: 'show', at: 3000 },
            { target: 'mf-ret', do: 'pulse', at: 3300 },
          ],
          duration: 5400,
        },
      },
    },

    /* 3 ─────────────────────────────── */
    {
      short: 'for…else',
      kind: 'how',
      title: 'A loop’s else runs if no break happened',
      learn: 1,
      body: [
        'A `for` (or `while`) loop may have an `else` block. It runs once, after the loop **finishes normally** — and is skipped if the loop ended with `break`.',
        'That fits searches exactly: `break` when found; `else` handles *"looked at everything, found nothing"*, without a flag variable.',
      ],
      blocks: [
        { type: 'code', title: 'search.py', code: FELSE_SRC.join('\n') },
        { type: 'output', text: 'no even number' },
      ],
      scene: {
        items: [
          mfCode('mf-code', 'search.py', FELSE_SRC, { highlight: 6 }),
          { id: 'mf-nums', type: 'cells', at: [6.2, 0.6], values: ['3', '5', '7'], cellW: 1.1, color: 'mint', indices: false, highlight: 2 },
          { id: 'mf-n-n', type: 'tag', at: [5, -1.6], name: 'n', to: { id: 'mf-nums', cell: 2 }, color: 'sky' },
          { id: 'mf-gate', type: 'diamond', at: [9.6, 3.2], text: 'n % 2 == 0', yes: 'True', no: 'False', state: false },
          { id: 'mf-term', type: 'screen', at: [12.6, -2.6], w: 3.6, rows: 2, lines: ['no even number'] },
        ],
        links: [{ id: 'mf-l-test', from: 'mf-nums', to: 'mf-gate', kind: 'dashed' }],
        focus: ['mf-nums', 'mf-gate', 'mf-term'],
        timeline: {
          tracks: [
            { target: 'mf-code', do: 'steps', prop: 'highlight', values: [1, 2, 1, 2, 1, 2, 5, 6], at: 0, dur: TT * 6 },
            { target: 'mf-n-n', do: 'steps', prop: 'to', values: [0, 0, 1, 1, 2, 2, 2, 2].map((c) => ({ id: 'mf-nums', cell: c })), at: 0, dur: TT * 6 },
            { target: 'mf-nums', do: 'steps', prop: 'highlight', values: [0, 0, 1, 1, 2, 2, -1, -1], at: 0, dur: TT * 6 },
            { target: 'mf-gate', do: 'steps', prop: 'state', values: [null, false, null, false, null, false, false, false], at: 0, dur: TT * 6 },
            { target: 'mf-term', do: 'steps', prop: 'lines', values: [[], [], [], [], [], [], [], ['no even number']], at: 0, dur: TT * 6 },
            { target: 'mf-term', do: 'pulse', at: TT * 5.4 },
          ],
          duration: TT * 6 + 1400,
        },
      },
    },

    /* 4 ─────────────────────────────── */
    {
      short: 'Defaults',
      kind: 'how',
      title: 'Default values live on the function',
      body: [
        '`def greet(name, greeting="Hello")` makes `greeting` **optional**. Python evaluates `"Hello"` **once**, when `def` runs, and stores it on the function object in `__defaults__`.',
        'Each call that leaves `greeting` out binds it to that stored object; a call that passes a value uses the value instead.',
      ],
      blocks: [
        { type: 'terminal', title: 'Python shell', lines: ['>>> greet("Ada")', "'Hello, Ada!'", '>>> greet("Ada", "Hi")', "'Hi, Ada!'", '>>> greet.__defaults__', "('Hello',)"] },
      ],
      scene: {
        items: [
          mfCode('mf-code', 'greet.py', ['def greet(name, greeting="Hello"):', '    return f"{greeting}, {name}!"', '', 'greet("Ada")', 'greet("Ada", "Hi")'], { highlight: 5, w: 5.6, at: [2, 1.6] }),
          mfFn('greet'),
          { id: 'mf-def', type: 'cells', at: [10.4, -2.6], values: ["'Hello'"], color: 'butter', indices: false, label: '__defaults__' },
          { id: 'mf-loc', type: 'table', at: [9.6, 1.6], title: 'locals of greet()', color: 'peach', rows: [['name', "'Ada'"], ['greeting', "'Hi'"]], w: 3.4 },
        ],
        links: [
          { id: 'mf-l-def', from: 'mf-fn', to: 'mf-def', kind: 'line', color: 'lilac' },
          { id: 'mf-l-use', from: 'mf-def', to: { id: 'mf-loc', row: 1 }, kind: 'flow', arrow: true },
        ],
        focus: ['mf-fn', 'mf-def', 'mf-loc'],
        timeline: {
          tracks: [
            { target: 'mf-code', do: 'steps', prop: 'highlight', values: [1, 4, 5], at: 0, dur: 5400 },
            { target: 'mf-def', do: 'show', at: 600 },
            { target: 'mf-loc', do: 'steps', prop: 'rows', values: [[], [['name', "'Ada'"], ['greeting', "'Hello'"]], [['name', "'Ada'"], ['greeting', "'Hi'"]]], at: 0, dur: 5400 },
            { target: 'mf-loc', do: 'steps', prop: 'highlight', values: [-1, 1, 1], at: 0, dur: 5400 },
            { target: 'mf-l-use', do: 'show', at: 1800 },
            { target: 'mf-l-use', do: 'hide', at: 3600 },
          ],
          duration: 6600,
        },
      },
    },

    /* 5 ─────────────────────────────── */
    {
      short: 'The trap',
      kind: 'problem',
      title: 'A mutable default is shared by every call',
      learn: 2,
      body: [
        'Now the default is a **list**, `box=[]`. That list is created **once**, when `def` runs. Every call without `box` binds the local name to **that same list object**.',
        'The first call appends `"x"`; the second finds `"x"` already there and appends `"y"`. `a` and `b` are two names for one list.',
      ],
      blocks: [
        { type: 'code', title: 'trap.py', code: TRAP_SRC.join('\n'), highlight: 1 },
        { type: 'output', text: "['x', 'y'] ['x', 'y'] True" },
      ],
      scene: {
        items: [
          mfCode('mf-code', 'trap.py', TRAP_SRC, { highlight: 7, at: [2, 1.6] }),
          mfFn('add_item'),
          { id: 'mf-list', type: 'cells', at: [8.6, 1.4], values: ["'x'", "'y'"], cellW: 1.4, fontSize: 16, color: 'peach', label: 'the default list' },
          { id: 'mf-n-box', type: 'tag', at: [11.6, -1.0], name: 'box', note: 'local', to: 'mf-list', color: 'sky', dashed: true },
          { id: 'mf-n-a', type: 'tag', at: [11.2, 4.6], lift: 40, name: 'a', to: { id: 'mf-list', cell: 0 }, color: 'sky' },
          { id: 'mf-n-b', type: 'tag', at: [12.9, 5], lift: 40, name: 'b', to: { id: 'mf-list', cell: 1 }, color: 'sky' },
        ],
        links: [{ id: 'mf-l-def', from: 'mf-fn', to: 'mf-list', kind: 'line', color: 'lilac', label: '__defaults__' }],
        focus: ['mf-fn', 'mf-list', 'mf-n-a', 'mf-n-b'],
        timeline: {
          tracks: [
            { target: 'mf-code', do: 'steps', prop: 'highlight', values: [1, 5, 2, 3, 6, 2, 3, 7], at: 0, dur: TT * 8 },
            { target: 'mf-list', do: 'steps', prop: 'values', values: [[EMPTY], [EMPTY], ["'x'"], ["'x'"], ["'x'"], ["'x'", "'y'"], ["'x'", "'y'"], ["'x'", "'y'"]], at: 0, dur: TT * 8 },
            { target: 'mf-list', do: 'steps', prop: 'highlight', values: [-1, -1, 0, -1, -1, 1, -1, -1], at: 0, dur: TT * 8 },
            { target: 'mf-n-box', do: 'show', at: TT * 1 },
            { target: 'mf-n-box', do: 'hide', at: TT * 3 },
            { target: 'mf-n-a', do: 'show', at: TT * 3 },
            { target: 'mf-n-box', do: 'show', at: TT * 4 },
            { target: 'mf-n-box', do: 'hide', at: TT * 6 },
            { target: 'mf-n-b', do: 'show', at: TT * 6 },
            { target: 'mf-list', do: 'pulse', at: TT * 7 + 100 },
          ],
          duration: TT * 8 + 1200,
        },
      },
    },

    /* 6 ─────────────────────────────── */
    {
      short: 'The fix',
      kind: 'tradeoff',
      title: 'Use None, and build the list inside',
      body: [
        'The standard cure: make the default `None`, which is immutable, and create a **fresh** list inside the function when none was given.',
        'Now `[]` runs on **every call**, so each call gets its own list. The same goes for dicts and sets used as defaults.',
      ],
      blocks: [
        { type: 'code', title: 'fixed.py', code: FIX_SRC.join('\n') + '\n\nprint(add_item("x"), add_item("y"))', highlight: [1, 2, 3] },
        { type: 'output', text: "['x'] ['y']" },
      ],
      scene: {
        items: [
          mfCode('mf-code', 'fixed.py', FIX_SRC, { highlight: 3, at: [2, 1.6] }),
          mfFn('add_item'),
          { id: 'mf-none', type: 'box', at: [10.4, -2.6], w: 1.1, d: 1.1, h: 0.6, color: 'gray', label: 'None', labelSize: 12 },
          { id: 'mf-list', type: 'cells', at: [8.4, 1.6], values: ["'x'"], cellW: 1.4, fontSize: 16, color: 'peach', label: 'call 1' },
          { id: 'mf-list2', type: 'cells', at: [11.4, 0.4], values: ["'y'"], cellW: 1.4, fontSize: 16, color: 'peach', label: 'call 2' },
          { id: 'mf-n-a', type: 'tag', at: [11.6, 4.8], lift: 40, name: 'a', to: { id: 'mf-list', cell: 0 }, color: 'sky' },
          { id: 'mf-n-b', type: 'tag', at: [14.6, 3.6], lift: 40, name: 'b', to: { id: 'mf-list2', cell: 0 }, color: 'sky' },
        ],
        links: [{ id: 'mf-l-def', from: 'mf-fn', to: 'mf-none', kind: 'line', color: 'lilac', label: '__defaults__' }],
        focus: ['mf-fn', 'mf-list', 'mf-list2', 'mf-none'],
        timeline: {
          tracks: [
            { target: 'mf-code', do: 'steps', prop: 'highlight', values: [2, 3, 4, 2, 3, 4], at: 0, dur: TT * 5 },
            { target: 'mf-list', do: 'show', at: TT * 0.8 },
            { target: 'mf-n-a', do: 'show', at: TT * 2 },
            { target: 'mf-list2', do: 'show', at: TT * 3.3 },
            { target: 'mf-n-b', do: 'show', at: TT * 4.5 },
          ],
          duration: TT * 5 + 1400,
        },
      },
    },

    /* 7 ─────────────────────────────── */
    {
      short: '*args',
      kind: 'how',
      title: '*args gathers a tuple, **kwargs a dict',
      learn: 3,
      body: [
        'A parameter written `*args` collects every extra **positional** argument into a **tuple**. A parameter written `**kwargs` collects every extra **keyword** argument into a **dict**.',
        'The names are a convention; the stars do the work. `print` uses the same idea: its signature starts `print(*objects, sep=\' \', …)`, so it takes any number of values.',
      ],
      blocks: [
        { type: 'code', title: 'report.py', code: 'def report(*args, **kwargs):\n    print(args)\n    print(kwargs)\n\nreport(1, 2, 3, sep="-", end="!")' },
        { type: 'terminal', lines: ['$ python3 report.py', '(1, 2, 3)', "{'sep': '-', 'end': '!'}"] },
      ],
      scene: {
        items: [
          { id: 'mf-call', type: 'cells', at: [2.4, 0.4], values: ['1', '2', '3', { v: 'sep="-"', color: 'butter' }, { v: 'end="!"', color: 'butter' }], color: 'mint', indices: false },
          { id: 'mf-call-cap', type: 'caption', at: [0.6, -2.4, 0.6], text: 'report(1, 2, 3, sep="-", end="!")', plate: true, size: 14 },
          { id: 'mf-args', type: 'cells', at: [9.4, 2.8], values: ['1', '2', '3'], cellW: 0.9, color: 'mint', label: 'args: tuple' },
          { id: 'mf-kw', type: 'table', at: [9.6, -3.2], title: 'kwargs: dict', color: 'butter', rows: [["'sep'", "'-'"], ["'end'", "'!'"]], w: 3 },
        ],
        links: [
          { id: 'mf-l-args', from: { id: 'mf-call', cell: 1 }, to: 'mf-args', kind: 'flow', arrow: true, label: '*' },
          { id: 'mf-l-kw', from: { id: 'mf-call', cell: 4 }, to: 'mf-kw', kind: 'flow', arrow: true, label: '**' },
        ],
        focus: ['mf-call', 'mf-args', 'mf-kw'],
        timeline: {
          tracks: [
            { target: 'mf-call', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 0, dur: 1200, ease: 'linear' },
            { target: 'mf-call', do: 'steps', prop: 'highlight', values: [-1, [0, 1, 2], [3, 4], -1], at: 1200, dur: 3600 },
            { target: 'mf-args', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 2100, dur: 700, ease: 'linear' },
            { target: 'mf-kw', do: 'tween', prop: 'reveal', from: 0, to: 2, at: 3000, dur: 700, ease: 'linear' },
          ],
          duration: 6000,
        },
      },
    },

    /* 8 ─────────────────────────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Small features, precise rules',
      body: [
        'Each feature is small, but each has one exact rule worth remembering — especially the one about defaults, which surprises almost everyone once.',
      ],
      blocks: [
        { type: 'table', head: ['Feature', 'Rule'], rows: [['`A if c else B`', 'an expression; evaluates only one branch'], ['`pass`', 'a statement that does nothing'], ['`for … else`', '`else` runs when no `break` happened'], ['`def f(x=[])`', 'default evaluated **once**, at `def`'], ['`*args`, `**kwargs`', 'extra arguments → tuple, dict']] },
      ],
      scene: {
        items: [
          mfCode('mf-code', 'trap.py', TRAP_SRC, { highlight: 1, at: [2, 1.6] }),
          mfFn('add_item'),
          { id: 'mf-list', type: 'cells', at: [8.6, 1.4], values: ["'x'", "'y'"], cellW: 1.4, fontSize: 16, color: 'peach', label: 'created once, at def' },
          { id: 'mf-n-a', type: 'tag', at: [11.2, 4.6], lift: 40, name: 'a', to: { id: 'mf-list', cell: 0 }, color: 'sky' },
          { id: 'mf-n-b', type: 'tag', at: [12.9, 5], lift: 40, name: 'b', to: { id: 'mf-list', cell: 1 }, color: 'sky' },
        ],
        links: [{ id: 'mf-l-def', from: 'mf-fn', to: 'mf-list', kind: 'line', color: 'lilac', label: '__defaults__' }],
        timeline: {
          tracks: [
            { target: 'mf-fn', do: 'pulse', at: 300 },
            { target: 'mf-list', do: 'pulse', at: 1000 },
            { target: 'mf-n-a', do: 'pulse', at: 1700 },
            { target: 'mf-n-b', do: 'pulse', at: 2200 },
          ],
          duration: 4400,
        },
      },
    },
  ],
};

export default {
  id: 'modules-data',
  number: 7,
  title: 'Modules & Data',
  icon: 'package',
  summary: 'Importing modules, the standard library, dates, JSON and CSV.',
  source: 'MOOC.fi part 7',
  lessons: [modulesAndImports, randomness, datesAndTimes, jsonData, writingModules, moreFeatures],
};
