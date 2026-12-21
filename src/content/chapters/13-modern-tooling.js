// Chapter 13 — Modern Python Tooling (new chapter, written per docs/AUTHORING.md and docs/CURRICULUM-PHASE2.md).
// No source text: written from scratch. Every command and its output was run with CPython 3.12,
// pip 25, pytest 9, mypy 2 and ruff 0.17 (paths shortened, version numbers kept generic where they change often).

/* ───────── shared helpers ───────── */

// One `steps` track whose values change every `tick` ms.
const seq = (target, prop, values, at, tick) => ({ target, do: 'steps', prop, values, at, dur: tick * values.length });
// Show a screen's lines one after another, starting with the first `from` lines.
const typeOut = (target, lines, at, tick, from = 1) =>
  seq(target, 'lines', lines.slice(from - 1).map((_, k) => lines.slice(0, from + k)), at, tick);
const EMPTY = { v: '', empty: true };

/* ═════════════════════════ 1. venv-and-pip ═════════════════════════ */

const SYS = [-3.4, 0.4];
const ROOM = [5, 1.2];
const LAYER_H = 0.42;
const LAYER_GAP = 0.08;
const stackTop = (n) => n * (LAYER_H + LAYER_GAP) + 0.2;
// A site-packages "shelf" is drawn as a stack: every installed package is one layer.
const pkgStack = (id, at, layers, title, extra = {}) => ({
  id, type: 'stack', at, w: 3.2, d: 1.6, layerH: LAYER_H, gap: LAYER_GAP, color: 'peach', labelSize: 13, mono: true, title, layers, ...extra,
});
const sysPy = (extra = {}) => ({ id: 'sys-py', type: 'machine', at: SYS, w: 2.6, d: 2.6, label: 'system', chipLabel: 'python3', ...extra });
const sysShelf = (layers = ['pip'], extra = {}) => pkgStack('sys-shelf', [SYS[0] + 1.2, SYS[1] - 3.2], layers, 'system site-packages', { minLayers: 3, ...extra });
const room = (extra = {}) => ({ id: 'room', type: 'zone', at: ROOM, w: 6.6, d: 5.8, color: 'sky', label: '.venv/', ...extra });
const VENV_PY = [ROOM[0] - 1.5, ROOM[1] + 1.1];
const venvPy = (extra = {}) => ({ id: 'venv-py', type: 'machine', at: VENV_PY, w: 2.2, d: 2.2, label: 'venv', chipLabel: 'python', ...extra });
const SHELF_AT = [ROOM[0] + 1.4, ROOM[1] - 1.3];
const shelf = (layers, extra = {}) => pkgStack('shelf', SHELF_AT, layers, 'site-packages', { minLayers: 6, ...extra });
const vTerm = (lines, extra = {}) => ({ id: 'vterm', type: 'screen', at: [1.4, -4.6], w: 6.4, rows: 5, title: 'Terminal', lines, ...extra });
const PKGS = ['requests', 'urllib3', 'idna', 'certifi', 'charset_normalizer'];
const FULL_SHELF = ['pip', ...PKGS];
const PYPI = [12.4, 0.6];
const pypi = (extra = {}) => ({ id: 'pypi', type: 'machine', at: PYPI, w: 2.8, d: 2.8, label: 'PyPI', chipLabel: 'pypi.org', chipColor: 'dark', color: 'sky', ...extra });
// A package chip's trip from the PyPI warehouse onto the top of a shelf that already holds n layers.
const toShelf = (n, at = SHELF_AT) => [[PYPI[0], PYPI[1], 0.9], [(PYPI[0] + at[0]) / 2, at[1], stackTop(n) + 1.4], [at[0], at[1], stackTop(n) + 0.3]];
const PIP_OUT = [
  '(.venv) $ pip install requests',
  'Collecting requests',
  'Collecting urllib3<3,>=1.26 (from requests)',
  '…',
  'Successfully installed certifi-2026.11.20 charset_normalizer-3.5.3 idna-3.22 requests-2.34.2 urllib3-2.8.1',
];
const PIP_SCENE = [...PIP_OUT.slice(0, 4), 'Successfully installed certifi-2026.11.20 …'];

const SYS_PATH = [
  ['0', 'folder of the script'],
  ['1', '…/lib/python312.zip'],
  ['2', '…/lib/python3.12'],
  ['3', '…/lib/python3.12/lib-dynload'],
  ['4', '.venv/lib/python3.12/site-packages'],
];

const venvLesson = {
  id: 'venv-and-pip',
  title: 'Virtual Environments and pip',
  summary:
    'Give every project its own Python environment with python -m venv, install packages from PyPI into it with pip, and record them in a requirements file so anyone can rebuild the same environment.',
  minutes: 9,
  learn: [
    'Why each project needs its own environment',
    'What python -m venv creates and what activate changes',
    'How import searches sys.path and site-packages',
    'Installing with pip and pinning with requirements.txt',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Why isolate',
      kind: 'concept',
      title: 'One shared shelf causes conflicts',
      learn: 0,
      body: [
        'Third-party packages are installed into a folder called **site-packages**. Every Python installation has one, and it can hold only **one version** of each package.',
        'Suppose your blog needs `requests` 2.31 and your scraper needs 2.34. Install both into the system Python and the second install **replaces** the first. One project breaks.',
      ],
      blocks: [
        { type: 'callout', tone: 'warn', text: 'Many systems now refuse outright: `pip install` into the system Python stops with `error: externally-managed-environment`. The operating system relies on that Python for its own tools.' },
      ],
      scene: {
        items: [
          sysPy(),
          sysShelf(['pip', { label: 'requests 2.31', color: 'mint' }]),
          { id: 'proj-a', type: 'box', at: [-7.6, 0.4], w: 2.2, d: 1.6, h: 0.7, color: 'lilac', label: 'blog/', mono: true, title: 'needs 2.31' },
          { id: 'proj-b', type: 'box', at: [0.8, 0.4], w: 2.2, d: 1.6, h: 0.7, color: 'lilac', label: 'scraper/', mono: true, title: 'needs 2.34' },
          { id: 'b-break', type: 'bubble', at: [-7.6, 0.4, 0.7], text: 'ImportError!\nwrong version', tone: 'accent', offset: [-10, -110], size: 13 },
        ],
        links: [
          { id: 'l-pa', from: 'proj-a', to: 'sys-py', kind: 'flow', arrow: true, label: 'uses' },
          { id: 'l-pb', from: 'proj-b', to: 'sys-py', kind: 'flow', arrow: true, label: 'uses' },
        ],
        focus: ['sys-shelf', 'proj-a', 'proj-b'],
        timeline: {
          tracks: [
            { target: 'proj-a', do: 'pulse', at: 400 },
            { target: 'proj-b', do: 'pulse', at: 1600 },
            seq('sys-shelf', 'layers', [['pip', { label: 'requests 2.34', color: 'butter' }]], 2000, 100),
            { target: 'sys-shelf', do: 'pulse', at: 2000 },
            { target: 'proj-a', do: 'set', prop: 'color', value: 'rose', at: 2600 },
            { target: 'b-break', do: 'show', at: 2800 },
          ],
          duration: 5600,
        },
        alt: 'Two projects, blog and scraper, both use the system Python. Its site-packages holds requests 2.31; installing 2.34 for the scraper replaces it and the blog turns red with an error.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Create',
      kind: 'how',
      title: 'python -m venv builds a private room',
      learn: 1,
      body: [
        '`python3 -m venv .venv` creates a **virtual environment**: a folder with its own `python` command and its own, nearly empty **site-packages**. Only pip is in it.',
        'It does not copy the whole interpreter. The small file `pyvenv.cfg` points back to the Python it was made from; only the packages are private.',
      ],
      blocks: [
        { type: 'terminal', lines: ['$ python3 -m venv .venv', '$ ls .venv', 'bin  include  lib  pyvenv.cfg', '$ ls .venv/bin', 'activate  pip  pip3  python  python3  python3.12'] },
      ],
      scene: {
        items: [
          sysPy(),
          sysShelf(['pip', 'requests 2.34']),
          room(),
          venvPy(),
          shelf(['pip']),
          { id: 'cfg', type: 'file', at: [ROOM[0] + 2.6, ROOM[1] + 2.2], name: 'pyvenv.cfg', text: ['home = /usr/…/bin', 'include-system-', '  site-packages', '  = false', 'version = 3.12'] },
          vTerm([], { at: [11, -2.6], w: 5.6, rows: 3 }),
        ],
        links: [{ id: 'l-base', from: 'venv-py', to: 'sys-py', kind: 'dashed', label: 'based on' }],
        focus: ['room', 'venv-py', 'shelf'],
        timeline: {
          tracks: [
            { target: 'vterm', do: 'type', text: '$ python3 -m venv .venv', at: 100, dur: 900 },
            { target: 'vterm', do: 'set', prop: 'typing', value: '', at: 1050 },
            { target: 'vterm', do: 'set', prop: 'lines', value: ['$ python3 -m venv .venv'], at: 1050 },
            { target: 'room', do: 'show', at: 1100 },
            { target: 'venv-py', do: 'show', at: 1500 },
            { target: 'shelf', do: 'show', at: 1900 },
            { target: 'cfg', do: 'show', at: 2300 },
            { target: 'cfg', do: 'pulse', at: 3000 },
          ],
          duration: 5200,
        },
        alt: 'The terminal runs python3 -m venv .venv. A blue room labelled .venv appears beside the system Python, containing its own python machine, a site-packages stack holding only pip, and a pyvenv.cfg file pointing back to the system Python.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'Activate',
      kind: 'how',
      title: 'Activating puts the room first on PATH',
      learn: 1,
      body: [
        'When you type `python`, the shell searches the folders on **PATH** in order and runs the first match. `source .venv/bin/activate` puts `.venv/bin` at the **front** of PATH.',
        'Now `python` and `pip` mean the venv’s copies, and the prompt shows `(.venv)`. Activation is only a convenience: `.venv/bin/python app.py` works without it.',
      ],
      blocks: [
        { type: 'terminal', lines: ['$ source .venv/bin/activate', '(.venv) $ which python', '/home/ada/blog/.venv/bin/python', '(.venv) $ deactivate'] },
        { type: 'callout', tone: 'info', text: 'On Windows the folder is `Scripts` instead of `bin`: run `.venv\\Scripts\\activate`.' },
      ],
      scene: {
        items: [
          sysPy(),
          room(),
          venvPy(),
          shelf(['pip']),
          { id: 'path', type: 'table', at: [-0.6, -4.2], w: 4.2, title: 'PATH', color: 'sky', rows: [['1st', '.venv/bin'], ['2nd', '/usr/local/bin'], ['3rd', '/usr/bin']], highlight: 0 },
          { id: 'q', type: 'bubble', at: [-5.2, -4.2, 1.6], to: { id: 'path', row: 0, side: 'left' }, text: 'python?', offset: [-70, -10], size: 13, tone: 'accent' },
          vTerm(['$ source .venv/bin/activate', '(.venv) $ which python', '/home/ada/blog/.venv/bin/python'], { at: [11.2, -2.6], w: 6, rows: 4 }),
        ],
        links: [{ id: 'l-run', from: { id: 'path', row: 0 }, to: 'venv-py', kind: 'flow', arrow: true, label: 'runs' }],
        focus: ['path', 'venv-py'],
        timeline: {
          tracks: [
            seq('path', 'rows', [[['1st', '/usr/local/bin'], ['2nd', '/usr/bin']], [['1st', '.venv/bin'], ['2nd', '/usr/local/bin'], ['3rd', '/usr/bin']]], 200, 1200),
            typeOut('vterm', ['$ source .venv/bin/activate', '(.venv) $ which python', '/home/ada/blog/.venv/bin/python'], 200, 1200),
            { target: 'venv-py', do: 'pulse', at: 3000 },
          ],
          duration: 5400,
        },
        alt: 'The PATH list gains .venv/bin as its first entry. The question python? is answered by that first row, which leads to the venv python machine; the terminal shows which python printing the .venv path.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'sys.path',
      kind: 'how',
      title: 'import searches the folders on sys.path',
      learn: 2,
      body: [
        '`import requests` walks the list **sys.path** in order and takes the first folder that contains a `requests` module or package. You met this search in [How import Works](#/modules-and-imports/1).',
        'Inside the venv, the last entry is the venv’s own **site-packages**, not the system’s. It holds only pip, so the search falls off the end: `ModuleNotFoundError`.',
      ],
      blocks: [
        { type: 'terminal', lines: ['(.venv) $ python -c "import requests"', 'ModuleNotFoundError: No module named \'requests\''] },
        { type: 'callout', tone: 'tip', text: 'Print the list yourself: `python -c "import sys; print(sys.path)"`. Run it with and without the venv and compare the last entry.' },
      ],
      scene: {
        items: [
          room(),
          venvPy(),
          shelf(['pip']),
          { id: 'syspath', type: 'table', at: [-2.6, -3.4], w: 6, title: 'sys.path', color: 'sky', rows: SYS_PATH, highlight: 4 },
          { id: 'q', type: 'bubble', at: [-7.4, -3.4, 1.2], to: { id: 'syspath', row: 4, side: 'left' }, text: 'requests?', offset: [-80, -14], size: 13, tone: 'accent' },
          vTerm(['(.venv) $ python -c "import requests"', 'ModuleNotFoundError: No module named \'requests\''], { at: [11.6, -2.6], w: 7.6, rows: 3, wrap: true }),
        ],
        links: [{ id: 'l-sp', from: { id: 'syspath', row: 4 }, to: 'shelf', kind: 'dashed', arrow: true, route: 'xy' }],
        focus: ['syspath', 'shelf'],
        timeline: {
          tracks: [
            seq('q', 'to', [0, 1, 2, 3, 4].map((r) => ({ id: 'syspath', row: r, side: 'left' })), 200, 700),
            seq('syspath', 'highlight', [0, 1, 2, 3, 4], 200, 700),
            { target: 'shelf', do: 'pulse', at: 3300 },
            typeOut('vterm', ['(.venv) $ python -c "import requests"', 'ModuleNotFoundError: No module named \'requests\''], 200, 3400),
          ],
          duration: 6000,
        },
        alt: 'A sys.path table with five folders. A bubble asking requests? moves down the rows one by one to the last row, the venv site-packages; that stack holds only pip and the terminal shows ModuleNotFoundError.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'pip install',
      kind: 'example',
      title: 'pip fetches packages from PyPI',
      learn: 3,
      body: [
        '**pip** downloads packages from **PyPI**, the Python Package Index, and unpacks them into the site-packages of the Python that runs it. In an active venv, that is the venv.',
        '`requests` itself needs four other packages. pip reads its declared **dependencies** and installs those too. Now `import requests` succeeds.',
      ],
      blocks: [
        { type: 'terminal', lines: PIP_OUT },
      ],
      scene: {
        items: [
          room(),
          venvPy(),
          shelf(FULL_SHELF),
          pypi(),
          { id: 'pkg', type: 'chip', at: toShelf(1)[0], text: 'requests', color: 'peach', size: 'sm' },
          vTerm(PIP_SCENE, { at: [0.2, -5], w: 7.6, rows: 6 }),
        ],
        links: [{ id: 'l-dl', from: 'pypi', to: 'shelf', kind: 'pipe', label: 'download' }],
        focus: ['pypi', 'shelf'],
        timeline: {
          tracks: [
            typeOut('vterm', PIP_SCENE, 0, 750),
            ...PKGS.flatMap((p, k) => {
              const t = 300 + k * 750;
              return [
                { target: 'pkg', do: 'set', prop: 'text', value: p, at: t },
                { target: 'pkg', do: 'move', path: toShelf(k + 1), at: t, dur: 700 },
              ];
            }),
            { target: 'pkg', do: 'hide', at: 300 + 5 * 750 - 50, dur: 100 },
            seq('shelf', 'layers', PKGS.map((_, k) => FULL_SHELF.slice(0, k + 2)), 1000, 750),
            { target: 'shelf', do: 'pulse', at: 4300 },
          ],
          duration: 6000,
        },
        alt: 'Package chips fly one at a time from the PyPI warehouse into the venv: requests, urllib3, idna, certifi and charset_normalizer, each landing as a new layer on the site-packages stack.',
      },
    },

    /* 6 ─────────── */
    {
      short: 'Freeze',
      kind: 'how',
      title: 'A requirements file rebuilds the room',
      learn: 3,
      body: [
        '`pip freeze > requirements.txt` writes every installed package with its **exact version**. Commit that file, never the `.venv` folder.',
        'A teammate, or a test server, creates a fresh venv and runs `pip install -r requirements.txt`. pip installs exactly those versions, so both rooms hold the **same shelf**.',
      ],
      blocks: [
        { type: 'code', title: 'requirements.txt', code: 'certifi==2026.11.20\ncharset-normalizer==3.5.3\nidna==3.22\nrequests==2.34.2\nurllib3==2.8.1', runnable: false },
        { type: 'callout', tone: 'info', text: 'A venv is **disposable**. If it gets messy, delete the folder and rebuild it from requirements.txt. Add `.venv/` to `.gitignore`.' },
      ],
      scene: {
        items: [
          room({ at: [-0.4, 1.2], w: 5.6 }),
          venvPy({ at: [-1.9, 2.3] }),
          shelf(FULL_SHELF, { at: [1.0, -0.1] }),
          { id: 'req', type: 'file', at: [6.6, -4.4], name: 'requirements.txt', text: ['certifi==2026.11.20', 'charset-normalizer==3.5.3', 'idna==3.22', 'requests==2.34.2', 'urllib3==2.8.1'] },
          { id: 'room2', type: 'zone', at: [11.4, 1.2], w: 5.6, d: 5.8, color: 'mint', label: 'teammate’s .venv/' },
          { id: 'venv-py2', type: 'machine', at: [10, 2.3], w: 2.2, d: 2.2, label: 'venv', chipLabel: 'python' },
          pkgStack('shelf2', [12.8, -0.1], FULL_SHELF, 'site-packages', { minLayers: 6 }),
        ],
        links: [
          { id: 'l-freeze', from: 'shelf', to: 'req', kind: 'flow', arrow: true, label: 'pip freeze' },
          { id: 'l-inst', from: 'req', to: 'shelf2', kind: 'flow', arrow: true, label: 'pip install -r' },
        ],
        focus: ['req', 'shelf', 'shelf2'],
        timeline: {
          tracks: [
            { target: 'shelf', do: 'pulse', at: 300 },
            { target: 'req', do: 'pulse', at: 1000 },
            seq('shelf2', 'layers', [1, 2, 3, 4, 5, 6].map((n) => FULL_SHELF.slice(0, n)), 1600, 450),
            { target: 'shelf2', do: 'pulse', at: 4400 },
          ],
          duration: 6000,
        },
        alt: 'Our venv’s site-packages is frozen into requirements.txt; from that file a teammate’s fresh venv fills its own stack with the same six packages.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'One project, one environment',
      body: [
        'Each project gets a venv: its own `python` and its own site-packages, found through sys.path. pip fills it from PyPI; requirements.txt records it so it can be rebuilt anywhere.',
      ],
      blocks: [
        { type: 'table', head: ['Command', 'Does'], rows: [['`python3 -m venv .venv`', 'create'], ['`python -m pip install x`', 'install x into it'], ['`pip freeze > requirements.txt`', 'record versions'], ['`pip install -r requirements.txt`', 'rebuild']] },
        { type: 'callout', tone: 'tip', text: '**uv** is a much faster modern tool for the same job: `uv venv`, `uv pip install x`. Same ideas, same folders.' },
      ],
      scene: {
        items: [sysPy(), sysShelf(['pip']), room(), venvPy(), shelf(FULL_SHELF), pypi(),
          { id: 'pkg', type: 'chip', at: toShelf(6)[0], text: 'rich', color: 'peach', size: 'sm' }],
        links: [
          { id: 'l-base', from: 'venv-py', to: 'sys-py', kind: 'dashed', label: 'based on' },
          { id: 'l-dl', from: 'pypi', to: 'shelf', kind: 'pipe', label: 'pip install' },
        ],
        timeline: {
          tracks: [
            { target: 'pkg', do: 'move', path: toShelf(6), at: 400, dur: 1200 },
            { target: 'pkg', do: 'hide', at: 1550, dur: 100 },
            seq('shelf', 'layers', [[...FULL_SHELF, 'rich']], 1600, 100),
            { target: 'shelf', do: 'pulse', at: 1700 },
            { target: 'room', do: 'pulse', at: 2700 },
          ],
          duration: 4800,
        },
        alt: 'Recap: the system Python outside, a venv room with its own python and a full site-packages stack, and PyPI feeding one more package into it.',
      },
    },
  ],
};

/* ═════════════════════════ 2. project-structure ═════════════════════════ */

// The project is drawn as nested trays: project root ⊃ src/ ⊃ textstats/ (the package).
const T1 = 0.4; // tray thickness
const PKG_Y = 1.2;
const FILE_X = { init: -2.3, core: -0.3, cli: 1.7, main: 3.7 };
const FILE_Z = 3 * T1;
const projRoot = (extra = {}) => ({ id: 'root', type: 'slab', at: [3.6, 2], w: 14.4, d: 8.4, h: T1, color: 'sand', label: 'textstats-project/', labelSize: 13, ...extra });
const srcTray = (extra = {}) => ({ id: 'src', type: 'slab', at: [0.7, 1.2, T1], w: 9.4, d: 4.8, h: T1, color: 'paper', label: 'src/', labelSize: 13, ...extra });
const pkgTray = (extra = {}) => ({ id: 'pkg', type: 'slab', at: [0.7, 1.2, 2 * T1], w: 8.6, d: 3, h: T1, color: 'sky', label: 'textstats/', labelSize: 13, ...extra });
const pyFile = (key, name, extra = {}) => ({ id: `f-${key}`, type: 'file', at: [FILE_X[key], PKG_Y, FILE_Z], name, label: ' ', ...extra });
// File names are painted as separate labels in near-black: the trays stay light in the dark theme too,
// where the default (light) floor text would vanish.
const trayText = (id, at, text) => ({ id, type: 'label', at: [at[0], at[1] + 0.55, at[2]], text, face: 'top', anchor: 'middle', mono: true, size: 13, color: 'dark', layer: 0 });
const PKG_FILES = [pyFile('init', '__init__.py'), pyFile('core', 'core.py'), pyFile('cli', 'cli.py'), pyFile('main', '__main__.py')];
const FILE_NAMES = PKG_FILES.map((f) => trayText(`${f.id}-n`, f.at, f.name));
const testsTray = (extra = {}) => ({ id: 'tests', type: 'slab', at: [8.6, 4.4, T1], w: 3, d: 2.6, h: T1, color: 'mint', label: 'tests/', labelSize: 13, ...extra });
const testFile = (extra = {}) => ({ id: 'f-test', type: 'file', at: [8.6, 4.4, 2 * T1], name: 'test_core.py', label: ' ', ...extra });
const pyproject = (extra = {}) => ({ id: 'f-toml', type: 'file', at: [10, 1.2, T1], name: 'pyproject.toml', label: ' ', ...extra });
const PROJECT = () => [
  projRoot(), srcTray(), pkgTray(), ...PKG_FILES, ...FILE_NAMES, testsTray(), testFile(), pyproject(),
  trayText('f-test-n', [8.6, 4.4, 2 * T1], 'test_core.py'), trayText('f-toml-n', [10, 1.2, T1], 'pyproject.toml'),
];

const LAYOUT = 'textstats-project/\n├── pyproject.toml\n├── src/\n│   └── textstats/\n│       ├── __init__.py\n│       ├── __main__.py\n│       ├── cli.py\n│       └── core.py\n└── tests/\n    └── test_core.py';
const CORE_CODE = 'def word_count(text: str) -> int:\n    return len(text.split())';
const CLI_CODE = 'import sys\n\nfrom textstats.core import word_count\n\n\ndef main() -> None:\n    text = sys.stdin.read()\n    print(word_count(text), "words")';
const INIT_CODE = '"""Small text statistics."""\nfrom textstats.core import word_count\n\n__all__ = ["word_count"]';
const TOML = '[project]\nname = "textstats"\nversion = "0.1.0"\nrequires-python = ">=3.12"\ndependencies = []\n\n[build-system]\nrequires = ["setuptools>=69"]\nbuild-backend = "setuptools.build_meta"';
const DIRECT_RUN = [
  '$ python src/textstats/cli.py',
  'Traceback (most recent call last):',
  '  File "src/textstats/cli.py", line 3, in <module>',
  '    from textstats.core import word_count',
  "ModuleNotFoundError: No module named 'textstats'",
];

const structureLesson = {
  id: 'project-structure',
  title: 'Structuring a Project',
  summary:
    'Grow from one script to a real project: modules grouped into a package with __init__.py, absolute imports, the src layout, a pyproject.toml, and running code with python -m.',
  minutes: 10,
  learn: [
    'Packages are folders of modules with __init__.py',
    'Absolute imports name the full dotted path',
    'Why python -m works where python file.py fails',
    'pyproject.toml and installing your own project',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Package',
      kind: 'concept',
      title: 'A package is a folder of modules',
      learn: 0,
      body: [
        'One `.py` file is a **module**. When a program outgrows one file, group related modules in a folder with an `__init__.py` file: that folder is a **package**, and its name becomes an import name.',
        'Our project counts words. The package `textstats` lives inside `src/`, the tests live beside it, and `pyproject.toml` describes the whole project.',
      ],
      blocks: [{ type: 'code', title: 'project layout', code: LAYOUT, runnable: false }],
      scene: {
        items: PROJECT(),
        focus: ['pkg', 'f-init', 'f-init-n'],
        timeline: {
          tracks: [
            { target: 'src', do: 'show', at: 200 },
            { target: 'pkg', do: 'show', at: 700 },
            ...['init', 'core', 'cli', 'main'].flatMap((k, i) => [{ target: `f-${k}`, do: 'show', at: 1200 + i * 350 }, { target: `f-${k}-n`, do: 'show', at: 1200 + i * 350 }]),
            { target: 'tests', do: 'show', at: 2800 },
            { target: 'f-test', do: 'show', at: 3100 },
            { target: 'f-test-n', do: 'show', at: 3100 },
            { target: 'f-toml', do: 'show', at: 3500 },
            { target: 'f-toml-n', do: 'show', at: 3500 },
            { target: 'f-init', do: 'pulse', at: 4300 },
          ],
          duration: 6000,
        },
        alt: 'Nested trays build up: the project root, the src folder on it, and the textstats package on that, holding __init__.py, core.py, cli.py and __main__.py. A tests tray with test_core.py and a pyproject.toml file sit beside it.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Imports',
      kind: 'how',
      title: 'Absolute imports spell out the path',
      learn: 1,
      body: [
        'Inside the package, `cli.py` imports from `core.py` with an **absolute import**: `from textstats.core import word_count`. Each dot steps one level down, from the package to the module, then to the name inside it.',
        'The same line works in every file of the project, tests included. That is why style guides prefer absolute imports over relative ones such as `from .core import word_count`.',
      ],
      blocks: [{ type: 'code', title: 'src/textstats/cli.py', code: CLI_CODE, highlight: 3, runnable: false }],
      scene: {
        items: [
          ...PROJECT(),
          { id: 'pcode', type: 'code', at: [-4.2, -4.8], title: 'cli.py', code: CLI_CODE, highlight: 3, fontSize: 12 },
          { id: 'hop', type: 'bubble', at: [0.7, 1.2, 0.75], to: 'f-core', text: 'textstats.core', tone: 'accent', offset: [170, -30], size: 13 },
        ],
        links: [{ id: 'l-imp', from: { id: 'pcode', line: 3 }, to: 'f-core', kind: 'flow', arrow: true }],
        focus: ['pcode', 'pkg', 'f-core', 'f-core-n'],
        timeline: {
          tracks: [
            seq('hop', 'to', ['pkg', 'f-core', 'f-core'], 300, 1200),
            seq('hop', 'text', ['textstats', 'textstats.core', 'textstats.core → word_count'], 300, 1200),
            { target: 'pkg', do: 'pulse', at: 400 },
            { target: 'f-core', do: 'pulse', at: 1600 },
          ],
          duration: 5400,
        },
        alt: 'The line from textstats.core import word_count is highlighted in cli.py. A bubble first points at the textstats package tray, then at core.py inside it, and finally names word_count.',
      },
    },

    /* 3 ─────────── */
    {
      short: '__init__',
      kind: 'how',
      title: 'Importing a package runs __init__.py',
      learn: 0,
      body: [
        '`import textstats` finds the folder, creates a module object for the **package**, and runs `__init__.py` in it. Whatever that file defines becomes an attribute of the package.',
        'Ours re-exports `word_count`, so users can write `from textstats import word_count` without knowing which module holds it. An empty `__init__.py` is fine too.',
      ],
      blocks: [
        { type: 'code', title: 'src/textstats/__init__.py', code: INIT_CODE, highlight: 2, runnable: false },
        { type: 'terminal', lines: ['>>> import textstats', '>>> textstats.word_count("to be or not")', '4'] },
      ],
      scene: {
        items: [
          ...PROJECT(),
          { id: 'modobj', type: 'table', at: [-1.4, -4.4], w: 4.4, title: 'module textstats', color: 'peach', rows: [['__doc__', "'Small text…'"], ['core', '<module>'], ['word_count', '<function>']], reveal: 3 },
        ],
        links: [{ id: 'l-run', from: 'f-init', to: 'modobj', kind: 'flow', arrow: true, label: 'runs' }],
        focus: ['f-init', 'f-init-n', 'f-core', 'f-core-n', 'modobj'],
        timeline: {
          tracks: [
            { target: 'f-init', do: 'pulse', at: 300 },
            { target: 'modobj', do: 'tween', prop: 'reveal', from: 0, to: 1, at: 800, dur: 300 },
            { target: 'f-core', do: 'pulse', at: 1700 },
            { target: 'modobj', do: 'tween', prop: 'reveal', from: 1, to: 3, at: 2300, dur: 900, ease: 'linear' },
            { target: 'modobj', do: 'pulse', at: 3600 },
          ],
          duration: 5400,
        },
        alt: '__init__.py pulses and the module object textstats starts to fill: its docstring, then, after core.py runs, the submodule core and the function word_count.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'By path',
      kind: 'problem',
      title: 'Running a file by its path breaks imports',
      learn: 2,
      body: [
        '`python src/textstats/cli.py` fails on its own import line. When you run a file by path, Python puts **that file’s folder** first on sys.path: here `src/textstats/`.',
        'The search for `textstats` looks *inside* the package folder for another `textstats`, finds none, and stops. The code is fine; the starting point is wrong.',
      ],
      blocks: [{ type: 'terminal', lines: DIRECT_RUN }],
      scene: {
        items: [
          ...PROJECT(),
          { id: 'sp', type: 'table', at: [-1.6, -4.4], w: 4.6, title: 'sys.path', color: 'sky', rows: [['0', 'src/textstats/'], ['1', '…/lib/python3.12'], ['2', '…/site-packages']], highlight: 0 },
          { id: 'b-none', type: 'bubble', at: [0.7, 1.2, 0.75], to: 'pkg', text: 'a textstats/ folder in here? no\nModuleNotFoundError', tone: 'accent', offset: [-150, 80], size: 13 },
        ],
        links: [{ id: 'l-sp0', from: { id: 'sp', row: 0 }, to: 'pkg', kind: 'dashed', arrow: true }],
        focus: ['sp', 'pkg'],
        timeline: {
          tracks: [
            { target: 'pkg', do: 'pulse', at: 600 },
            { target: 'b-none', do: 'show', at: 1300 },
            { target: 'pkg', do: 'blink', at: 1300, dur: 900, times: 2 },
          ],
          duration: 5600,
        },
        alt: 'sys.path starts with src/textstats/, the folder of the script. The search for a textstats package inside that folder fails with ModuleNotFoundError.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'python -m',
      kind: 'how',
      title: 'python -m runs a module by its name',
      learn: 2,
      body: [
        '`python -m textstats.cli` names the module, not the file. Python puts the **current folder** first on sys.path and imports the module the normal way, so the package and all its imports resolve.',
        '`python -m textstats` runs the package’s `__main__.py`: the standard entry point of a runnable package.',
      ],
      blocks: [
        { type: 'terminal', lines: ['$ cd src', '$ echo "to be or not" | python -m textstats', '4 words'] },
        { type: 'code', title: 'src/textstats/__main__.py', code: 'from textstats.cli import main\n\nmain()', runnable: false },
      ],
      scene: {
        items: [
          ...PROJECT(),
          { id: 'sp', type: 'table', at: [-1.6, -4.4], w: 4.6, title: 'sys.path', color: 'sky', rows: [['0', 'src/  (current folder)'], ['1', '…/lib/python3.12'], ['2', '…/site-packages']], highlight: 0 },
          { id: 'b-out', type: 'bubble', at: [FILE_X.cli, PKG_Y, FILE_Z + 1.8], to: 'f-cli', text: 'prints: 4 words', tone: 'dark', offset: [150, 30], size: 13 },
        ],
        links: [
          { id: 'l-sp0', from: { id: 'sp', row: 0 }, to: 'src', kind: 'dashed', arrow: true },
          { id: 'l-main', from: 'f-main', to: 'f-cli', kind: 'flow', arrow: true, z: 1.6, label: 'main()' },
        ],
        focus: ['src', 'pkg', 'f-main', 'f-main-n'],
        timeline: {
          tracks: [
            { target: 'src', do: 'pulse', at: 400 },
            { target: 'pkg', do: 'pulse', at: 1200 },
            { target: 'f-main', do: 'pulse', at: 2000 },
            { target: 'f-cli', do: 'pulse', at: 2700 },
            { target: 'b-out', do: 'show', at: 3300 },
          ],
          duration: 5400,
        },
        alt: 'sys.path now starts with the src folder, which contains the textstats package. __main__.py runs and calls main() in cli.py, which prints 4 words.',
      },
    },

    /* 6 ─────────── */
    {
      short: 'pyproject',
      kind: 'concept',
      title: 'pyproject.toml describes the project',
      learn: 3,
      body: [
        '**pyproject.toml** is the standard project file. The `[project]` table gives the name, version, the Python versions you support and the packages you depend on.',
        'The `[build-system]` table names the tool that turns your folder into an installable package. Tools such as pytest, mypy and ruff read their settings from this file as well.',
      ],
      blocks: [{ type: 'code', title: 'pyproject.toml', code: TOML, highlight: [2, 3, 4, 5], runnable: false }],
      scene: {
        items: [
          ...PROJECT(),
          { id: 'meta', type: 'table', at: [4.4, -4.6], w: 5.4, title: '[project]', color: 'butter', rows: [['name', '"textstats"'], ['version', '"0.1.0"'], ['requires-python', '">=3.12"'], ['dependencies', '[]']], reveal: 4 },
        ],
        links: [{ id: 'l-meta', from: 'f-toml', to: 'meta', kind: 'flow', arrow: true }],
        focus: ['f-toml', 'f-toml-n', 'meta'],
        timeline: {
          tracks: [
            { target: 'f-toml', do: 'pulse', at: 300 },
            { target: 'meta', do: 'tween', prop: 'reveal', from: 0, to: 4, at: 800, dur: 2400, ease: 'linear' },
            { target: 'meta', do: 'pulse', at: 3600 },
          ],
          duration: 5400,
        },
        alt: 'The pyproject.toml file pulses and its [project] table fills row by row: name, version, requires-python and dependencies.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'pip install -e',
      kind: 'how',
      title: 'Install your own project into the venv',
      learn: 3,
      body: [
        '`pip install -e .` installs the project in **editable** mode. Instead of copying the code, pip adds a small `.pth` file to site-packages that puts `src/` on **sys.path**.',
        'Now `import textstats` works from any folder, in the REPL, in scripts and in tests, and your edits take effect immediately. This is the point of the **src layout**: the package is importable only when installed, exactly like your users will get it.',
      ],
      blocks: [
        { type: 'terminal', lines: ['(.venv) $ pip install -e .', 'Successfully installed textstats-0.1.0', '(.venv) $ cd /tmp', '(.venv) $ echo "to be or not" | python -m textstats', '4 words'] },
      ],
      scene: {
        items: [
          ...PROJECT(),
          { id: 'room', type: 'zone', at: [15.4, -1.8], w: 4.4, d: 4.4, color: 'sky', label: '.venv/' },
          pkgStack('shelf', [15.4, -1.8], ['pip', { label: 'textstats (-e)', color: 'sky' }], 'site-packages', { minLayers: 3 }),
        ],
        links: [{ id: 'l-pth', from: 'shelf', to: 'src', kind: 'dashed', arrow: true, label: '.pth → src/' }],
        focus: ['shelf', 'src', 'pkg'],
        timeline: {
          tracks: [
            seq('shelf', 'layers', [['pip'], ['pip', { label: 'textstats (-e)', color: 'sky' }]], 200, 1200),
            { target: 'src', do: 'pulse', at: 2200 },
            { target: 'pkg', do: 'pulse', at: 2800 },
          ],
          duration: 5200,
        },
        alt: 'pip install -e . adds a textstats layer to the venv site-packages; a dashed link labelled .pth points from it back to the src folder of the project.',
      },
    },

    /* 8 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'A project anyone can run',
      body: [
        'A real project is a **package** inside `src/`, imported with absolute names, described by `pyproject.toml`, installed into its venv with `pip install -e .` and run with `python -m`.',
      ],
      blocks: [
        { type: 'checklist', items: ['Folder + `__init__.py` = package', '`from package.module import name`', 'Run with `python -m package`, not by file path', '`pyproject.toml`: name, version, dependencies', '`pip install -e .` once per venv'] },
      ],
      scene: {
        items: [
          ...PROJECT(),
          { id: 'room', type: 'zone', at: [15.4, -1.8], w: 4.4, d: 4.4, color: 'sky', label: '.venv/' },
          pkgStack('shelf', [15.4, -1.8], ['pip', { label: 'textstats (-e)', color: 'sky' }], 'site-packages', { minLayers: 3 }),
        ],
        links: [
          { id: 'l-pth', from: 'shelf', to: 'src', kind: 'dashed', arrow: true, label: '.pth → src/' },
          { id: 'l-test', from: 'f-test', to: 'f-core', kind: 'flow', arrow: true, z: 1.6, label: 'imports' },
        ],
        timeline: {
          tracks: [
            { target: 'f-main', do: 'pulse', at: 400 },
            { target: 'f-cli', do: 'pulse', at: 1000 },
            { target: 'f-core', do: 'pulse', at: 1600 },
            { target: 'f-test', do: 'pulse', at: 2600 },
            { target: 'shelf', do: 'pulse', at: 3400 },
          ],
          duration: 5000,
        },
        alt: 'Recap: the whole project tree, with the tests importing core.py and the venv site-packages pointing back to src/.',
      },
    },
  ],
};

/* ═════════════════════════ 3. type-hints ═════════════════════════ */

const FN_AT = [2.4, 1.2];
const fnBoxT = (extra = {}) => ({ id: 'fn', type: 'box', at: FN_AT, w: 2.8, d: 1.8, h: 0.8, color: 'lilac', label: 'double', mono: true, labelSize: 15, ...extra });
const hintIn = (extra = {}) => ({ id: 'h-in', type: 'chip', at: [FN_AT[0] - 2.3, FN_AT[1] + 2.3, 0], text: 'n: int', color: 'sky', size: 'md', title: 'parameter hint', ...extra });
const hintOut = (extra = {}) => ({ id: 'h-out', type: 'chip', at: [FN_AT[0] + 2.3, FN_AT[1] - 2.3, 0], text: '-> int', color: 'sky', size: 'md', title: 'return hint', ...extra });
const DOUBLE = 'def double(n: int) -> int:\n    return n * 2\n\n\nprint(double(21))\nprint(double("ha"))';
const IN_PATH = [[FN_AT[0] - 4.2, FN_AT[1] + 4.2, 0.2], [FN_AT[0] - 2.3, FN_AT[1] + 2.3, 1.0], [FN_AT[0], FN_AT[1], 1.2]];
const OUT_PATH = [[FN_AT[0], FN_AT[1], 1.2], [FN_AT[0] + 2.3, FN_AT[1] - 2.3, 1.0], [FN_AT[0] + 4.2, FN_AT[1] - 4.2, 0.2]];
const MYPY_AT = [4, -1];
const mypyBox = (extra = {}) => ({ id: 'mypy', type: 'machine', at: MYPY_AT, w: 3, d: 3, label: 'mypy', chipLabel: 'check', chipColor: 'dark', color: 'butter', ...extra });
const MYPY_DOUBLE = ['$ mypy double.py', 'double.py:6: error: Argument 1 to "double" has incompatible type "str"; expected "int"  [arg-type]', 'Found 1 error in 1 file (checked 1 source file)'];
const FIND = 'def find(names: list[str], prefix: str) -> str | None:\n    for name in names:\n        if name.startswith(prefix):\n            return name\n    return None\n\n\nuser = find(["ada", "alan"], "b")\nprint(user.upper())';
const FIND_FIX = 'user = find(["ada", "alan"], "b")\nif user is not None:\n    print(user.upper())\nelse:\n    print("no match")';

const typeHintsLesson = {
  id: 'type-hints',
  title: 'Type Hints',
  summary:
    'Type hints are labels that say what kind of value a name should hold. Python ignores them while running; a type checker such as mypy reads them beforehand and finds whole classes of bugs without running anything.',
  minutes: 9,
  learn: [
    'Writing hints for parameters, returns and variables',
    'Why the interpreter does not enforce them',
    'How mypy finds type errors before the program runs',
    'Collections, X | None, and gradual typing',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Labels',
      kind: 'concept',
      title: 'A hint labels what a value should be',
      learn: 0,
      body: [
        'A **type hint** follows a name after a colon: `n: int` says the parameter should be an integer. The **return hint** after `->` says what the function gives back.',
        'Hints are documentation that tools can read. Your editor uses them for autocompletion; a type checker uses them to find mistakes.',
      ],
      blocks: [
        { type: 'code', title: 'double.py', code: 'def double(n: int) -> int:\n    return n * 2\n\n\ncount: int = 0\nname: str = "Ada"', highlight: 1 },
      ],
      scene: {
        items: [
          fnBoxT(),
          hintIn(),
          hintOut(),
          { id: 'val', type: 'chip', at: IN_PATH[0], text: '21', color: 'mint', size: 'lg' },
        ],
        links: [
          { id: 'l-in', from: 'h-in', to: 'fn', kind: 'line' },
          { id: 'l-out', from: 'fn', to: 'h-out', kind: 'line', arrow: true },
        ],
        focus: ['h-in', 'h-out', 'fn', 'val'],
        timeline: {
          tracks: [
            { target: 'h-in', do: 'pulse', at: 300 },
            { target: 'h-out', do: 'pulse', at: 700 },
            { target: 'val', do: 'move', path: IN_PATH, at: 1200, dur: 1100 },
            { target: 'fn', do: 'pulse', at: 2300 },
            { target: 'val', do: 'set', prop: 'text', value: '42', at: 2500 },
            { target: 'val', do: 'move', path: OUT_PATH, at: 2600, dur: 1100 },
          ],
          duration: 5400,
        },
        alt: 'A function block double with two blue label chips: n: int on its input side and -> int on its output side. The number 21 travels in and 42 comes out.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Not enforced',
      kind: 'how',
      title: 'Python does not check hints at run time',
      learn: 1,
      body: [
        'Call `double("ha")` and Python runs it happily: `"ha" * 2` is `"haha"`. The interpreter **stores** the hints in the function’s `__annotations__` and otherwise **ignores** them.',
        'Nothing stops a wrong value at the door. That is by design: hints cost nothing at run time, and you can add them to a program gradually.',
      ],
      blocks: [
        { type: 'terminal', lines: ['$ python double.py', '42', 'haha'] },
        { type: 'terminal', title: 'Python shell', lines: ['>>> double.__annotations__', "{'n': <class 'int'>, 'return': <class 'int'>}"] },
      ],
      scene: {
        items: [
          fnBoxT(),
          hintIn(),
          hintOut(),
          { id: 'val', type: 'chip', at: OUT_PATH[2], text: '"haha"', color: 'butter', size: 'lg' },
          { id: 'ann', type: 'table', at: [0.4, -3.4], w: 5, title: 'double.__annotations__', color: 'sky', rows: [["'n'", 'int'], ["'return'", 'int']] },
        ],
        links: [
          { id: 'l-in', from: 'h-in', to: 'fn', kind: 'line' },
          { id: 'l-out', from: 'fn', to: 'h-out', kind: 'line', arrow: true },
          { id: 'l-ann', from: 'fn', to: 'ann', kind: 'dashed', label: 'stored, not checked' },
        ],
        focus: ['val', 'h-in', 'ann'],
        timeline: {
          tracks: [
            { target: 'val', do: 'set', prop: 'text', value: '"ha"', at: 0 },
            { target: 'val', do: 'move', path: IN_PATH, at: 300, dur: 1300 },
            { target: 'h-in', do: 'pulse', at: 900 },
            { target: 'fn', do: 'pulse', at: 1600 },
            { target: 'val', do: 'set', prop: 'text', value: '"haha"', at: 1800 },
            { target: 'val', do: 'move', path: OUT_PATH, at: 1900, dur: 1300 },
            { target: 'ann', do: 'pulse', at: 3600 },
          ],
          duration: 5400,
        },
        alt: 'The string "ha" passes the n: int label without being stopped, enters double and leaves as "haha". The hints sit unused in a table called double.__annotations__.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'mypy',
      kind: 'how',
      title: 'mypy checks the code before it runs',
      learn: 2,
      body: [
        'A **type checker** reads your source code without running it. **mypy** follows every value through the program and compares it with the hints.',
        'It sees that line 6 passes a `str` where `int` was promised and reports it, with the file, the line and an error code. You find the bug before any user does.',
      ],
      blocks: [
        { type: 'terminal', lines: ['(.venv) $ pip install mypy', ...MYPY_DOUBLE] },
      ],
      scene: {
        items: [
          { id: 'tcode', type: 'code', at: [-3, -1.4], title: 'double.py', code: DOUBLE, marks: { 6: 'error' }, fontSize: 12.5 },
          mypyBox({ busy: true }),
          { id: 'cpy', type: 'machine', at: [5.6, 4], w: 2.6, d: 2.6, label: 'CPython', chipLabel: 'idle', opacity: 0.45 },
          { id: 'mout', type: 'screen', at: [10.4, -4.6], w: 7, rows: 6, wrap: true, title: 'Terminal', lines: MYPY_DOUBLE },
        ],
        links: [
          { id: 'l-read', from: 'tcode', to: 'mypy', kind: 'flow', arrow: true, label: 'reads' },
          { id: 'l-rep', from: 'mypy', to: { id: 'tcode', line: 6 }, kind: 'dashed', color: 'rose', arrow: true },
        ],
        focus: ['tcode', 'mypy', 'mout'],
        timeline: {
          tracks: [
            seq('tcode', 'highlight', [1, 2, 5, 6], 200, 600),
            { target: 'tcode', do: 'set', prop: 'marks', value: {}, at: 0 },
            { target: 'tcode', do: 'set', prop: 'marks', value: { 6: 'error' }, at: 2600 },
            { target: 'mypy', do: 'pulse', at: 2600 },
            typeOut('mout', MYPY_DOUBLE, 2800, 600),
          ],
          duration: 6200,
        },
        alt: 'mypy reads double.py line by line, marks line 6 red and prints the error: argument 1 to double has incompatible type str, expected int. The CPython machine stays idle: nothing was run.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'Collections',
      kind: 'example',
      title: 'Hints for lists, dicts and tuples',
      learn: 3,
      body: [
        'Put the element type in square brackets: `list[float]` is a list of floats, `dict[str, int]` maps strings to integers, `tuple[int, int]` is a pair of integers.',
        'mypy now checks what goes **into** the collection: appending a string to a `list[float]` is reported.',
      ],
      blocks: [
        { type: 'code', title: 'shop.py', code: 'prices: list[float] = [2.5, 4.0]\nstock: dict[str, int] = {"apple": 3, "pear": 0}\npoint: tuple[int, int] = (3, 4)\n\nprices.append("free")', highlight: 5 },
        { type: 'terminal', lines: ['$ mypy shop.py', 'shop.py:5: error: Argument 1 to "append" of "list" has incompatible type "str"; expected "float"  [arg-type]'] },
      ],
      scene: {
        items: [
          { id: 'prices', type: 'cells', at: [0, 1], cellW: 0.9, values: ['2.5', '4.0', EMPTY], color: 'mint' },
          { id: 'n-prices', type: 'tag', at: [-3, 2.4], name: 'prices', note: 'list[float]', to: 'prices', color: 'sky' },
          { id: 'stock', type: 'table', at: [6.2, -3], w: 3, title: 'stock', titleCase: 'none', color: 'sky', rows: [['"apple"', '3'], ['"pear"', '0']] },
          { id: 'n-stock', type: 'tag', at: [3, -1.6], name: 'stock', note: 'dict[str, int]', to: 'stock', color: 'sky' },
          { id: 'bad', type: 'chip', at: [3.4, 4.4, 0.3], text: '"free"', color: 'butter', size: 'md' },
          { id: 'b-bad', type: 'bubble', at: [1, 1, 0.4], text: 'mypy: expected "float"', tone: 'accent', offset: [130, 50], size: 13 },
        ],
        focus: ['prices', 'bad', 'stock'],
        timeline: {
          tracks: [
            { target: 'bad', do: 'move', path: [[3.4, 4.4, 0.3], [2, 2.6, 1.1], [1, 1, 0.9]], at: 600, dur: 1300 },
            { target: 'b-bad', do: 'show', at: 1900 },
            { target: 'bad', do: 'set', prop: 'color', value: 'rose', at: 1900 },
            { target: 'bad', do: 'move', path: [[1, 1, 0.9], [2, 2.6, 1.1], [3.4, 4.4, 0.3]], at: 3200, dur: 1000 },
            { target: 'stock', do: 'pulse', at: 4400 },
          ],
          duration: 6000,
        },
        alt: 'A list labelled list[float] with 2.5, 4.0 and a free slot, and a dict labelled dict[str, int]. A string "free" tries to enter the free slot, turns red, and mypy reports that a float was expected.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'None',
      kind: 'problem',
      title: 'str | None must be checked before use',
      learn: 3,
      body: [
        '`find` returns a name, or `None` when nothing matches: its hint is `str | None` (older code writes `Optional[str]`). Calling `.upper()` on `None` crashes with `AttributeError`.',
        'mypy reports it at once. The fix is a check: after `if user is not None:`, mypy **narrows** the type to `str`, and the call is safe.',
      ],
      blocks: [
        { type: 'terminal', lines: ['$ mypy find.py', 'find.py:9: error: Item "None" of "str | None" has no attribute "upper"  [union-attr]'] },
        { type: 'code', title: 'the fix', code: FIND_FIX, highlight: 2, runnable: false },
      ],
      scene: {
        items: [
          { id: 'gate', type: 'diamond', at: [3, 0.4], text: 'user is not None', yes: 'yes', no: 'no', w: 3.6 },
          { id: 'up', type: 'box', at: [6.6, -3.2], w: 2.4, d: 1.6, h: 0.6, color: 'lilac', label: '.upper()', mono: true },
          { id: 'nomatch', type: 'box', at: [-0.6, 4], w: 2.4, d: 1.6, h: 0.6, color: 'gray', label: '"no match"', mono: true },
          { id: 'res', type: 'chip', at: [5.4, 2.8, 0.3], text: '"ada"', color: 'butter', size: 'md', title: 'user' },
        ],
        links: [
          { id: 'l-yes', from: { id: 'gate', side: 'right' }, to: 'up', kind: 'flow', arrow: true, label: 'str' },
          { id: 'l-no', from: { id: 'gate', side: 'left' }, to: 'nomatch', kind: 'flow', arrow: true, label: 'None' },
        ],
        focus: ['gate', 'res'],
        timeline: {
          tracks: [
            { target: 'res', do: 'move', path: [[5.4, 2.8, 0.3], [3, 0.4, 0.9]], at: 200, dur: 900 },
            { target: 'gate', do: 'set', prop: 'state', value: true, at: 1100 },
            { target: 'res', do: 'move', path: [[3, 0.4, 0.9], [6.6, -3.2, 0.9]], at: 1300, dur: 900 },
            { target: 'res', do: 'set', prop: 'text', value: '"ADA"', at: 2300 },
            { target: 'res', do: 'set', prop: 'text', value: 'None', at: 3000 },
            { target: 'res', do: 'set', prop: 'color', value: 'gray', at: 3000 },
            { target: 'gate', do: 'set', prop: 'state', value: null, at: 3000 },
            { target: 'res', do: 'move', path: [[5.4, 2.8, 0.3], [3, 0.4, 0.9]], at: 3000, dur: 900 },
            { target: 'gate', do: 'set', prop: 'state', value: false, at: 3900 },
            { target: 'res', do: 'move', path: [[3, 0.4, 0.9], [-0.6, 4, 0.9]], at: 4100, dur: 900 },
          ],
          duration: 6400,
        },
        alt: 'A decision gate asks user is not None. First the string "ada" goes through the yes branch to .upper() and becomes "ADA"; then None arrives and is sent down the no branch to "no match".',
      },
    },

    /* 6 ─────────── */
    {
      short: 'Gradual',
      kind: 'tradeoff',
      title: 'Typing is gradual',
      learn: 3,
      body: [
        'By default mypy **skips the bodies** of functions that have no hints at all, so you can add types one function at a time. Code without hints is treated as `Any`: anything goes.',
        'New projects often turn on `mypy --strict`. Then every function must be annotated, and calls into untyped code are reported too.',
      ],
      blocks: [
        { type: 'code', title: 'gradual.py', code: 'def add(a, b):          # no hints: not checked\n    return a + b\n\n\ndef add_typed(a: int, b: int) -> int:\n    return a + b', runnable: false },
        { type: 'terminal', lines: ['$ mypy --strict gradual.py', 'gradual.py:1: error: Function is missing a type annotation  [no-untyped-def]'] },
      ],
      scene: {
        items: [
          { id: 'fa', type: 'box', at: [3, -1.2], w: 2.8, d: 1.6, h: 0.7, color: 'gray', label: 'add(a, b)', mono: true, labelSize: 13, title: 'no hints' },
          { id: 'fb', type: 'box', at: [6, 2], w: 2.8, d: 1.6, h: 0.7, color: 'lilac', label: 'add_typed', mono: true, labelSize: 13, title: 'int, int -> int' },
          mypyBox({ at: [-1.4, 1.8], busy: true }),
          { id: 'skip', type: 'chip', at: [5.6, -3.8, 0.2], text: 'skipped', color: 'gray', size: 'sm' },
          { id: 'ok', type: 'chip', at: [8.6, -0.6, 0.2], text: 'checked', color: 'mint', size: 'sm' },
        ],
        links: [
          { id: 'l-fa', from: 'mypy', to: 'fa', kind: 'dashed', arrow: true },
          { id: 'l-fb', from: 'mypy', to: 'fb', kind: 'flow', arrow: true },
        ],
        focus: ['fa', 'fb', 'mypy', 'skip', 'ok'],
        timeline: {
          tracks: [
            { target: 'fa', do: 'pulse', at: 500 },
            { target: 'skip', do: 'show', at: 900 },
            { target: 'fb', do: 'pulse', at: 1900 },
            { target: 'ok', do: 'show', at: 2300 },
            { target: 'fa', do: 'set', prop: 'color', value: 'rose', at: 3600 },
            { target: 'skip', do: 'set', prop: 'text', value: '--strict: error', at: 3600 },
            { target: 'skip', do: 'set', prop: 'color', value: 'rose', at: 3600 },
          ],
          duration: 5800,
        },
        alt: 'mypy looks at two functions. The unannotated add is skipped; add_typed is checked. With --strict, add turns red and is reported for missing annotations.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Labels for the checker, not the runtime',
      body: [
        'Type hints describe what each name should hold. The interpreter stores and ignores them; **mypy** reads them before the program runs and reports mismatches with a file, a line and an error code.',
      ],
      blocks: [
        { type: 'table', head: ['Hint', 'Means'], rows: [['`int`, `str`, `float`', 'a single value'], ['`list[float]`', 'list of floats'], ['`dict[str, int]`', 'str keys, int values'], ['`str | None`', 'a str, or None']] },
        { type: 'checklist', items: ['Run `mypy` as often as your tests', 'Check for `None` before using the value'] },
      ],
      scene: {
        items: [
          { id: 'tcode', type: 'code', at: [-3, -1.4], title: 'double.py', code: DOUBLE, marks: { 6: 'error' }, fontSize: 12.5 },
          mypyBox({ busy: true }),
          { id: 'cpy', type: 'machine', at: [5.6, 4], w: 2.6, d: 2.6, label: 'CPython', chipLabel: 'runs', opacity: 1 },
        ],
        links: [
          { id: 'l-read', from: 'tcode', to: 'mypy', kind: 'flow', arrow: true, label: '1. check' },
          { id: 'l-run', from: 'mypy', to: 'cpy', kind: 'flow', arrow: true, label: '2. run' },
        ],
        timeline: {
          tracks: [
            seq('tcode', 'highlight', [1, 2, 5, 6], 200, 500),
            { target: 'mypy', do: 'pulse', at: 2200 },
            { target: 'cpy', do: 'pulse', at: 3200 },
          ],
          duration: 4800,
        },
        alt: 'Recap: the source goes first to the mypy checker, which flags line 6, and only then to CPython to run.',
      },
    },
  ],
};

/* ═════════════════════════ 4. testing ═════════════════════════ */

const CLAMP_BUG = 'def clamp(x, low, high):\n    return min(low, max(x, high))';
const CLAMP_OK = 'def clamp(x, low, high):\n    return max(low, min(x, high))';
const TEST_NAMES = ['test_inside', 'test_above', 'test_below'];
const PYTEST_AT = [4.6, -0.4];
const pytestBox = (extra = {}) => ({ id: 'pytest', type: 'machine', at: PYTEST_AT, w: 3, d: 3, label: 'pytest', chipLabel: 'run', chipColor: 'dark', color: 'mint', ...extra });
const results = (vals, extra = {}) => ({
  id: 'res', type: 'cells', at: [9.6, -1.8], cellW: 1.3, values: vals, indices: false, label: 'results', ...extra,
});
const R_PEND = { v: '…', color: 'paper' };
const R_PASS = { v: 'pass', color: 'mint' };
const R_FAIL = { v: 'FAIL', color: 'rose' };
// The same tests, without the blank lines PEP 8 wants, so the panel stays short.
const TESTS_SHORT = 'from stats import clamp\n\ndef test_inside():\n    assert clamp(5, 0, 10) == 5\n\ndef test_above():\n    assert clamp(15, 0, 10) == 10\n\ndef test_below():\n    assert clamp(-3, 0, 10) == 0';
const FAIL_OUT = [
  '$ pytest',
  'test_stats.py FF.                     [100%]',
  '    def test_inside():',
  '>       assert clamp(5, 0, 10) == 5',
  'E       assert 0 == 5',
  'E        +  where 0 = clamp(5, 0, 10)',
  'FAILED test_stats.py::test_inside - assert 0 == 5',
  'FAILED test_stats.py::test_above - assert 0 == 10',
  '========= 2 failed, 1 passed in 0.02s =========',
];
const PASS_OUT = ['$ pytest', 'collected 3 items', '', 'test_stats.py ...                     [100%]', '========= 3 passed in 0.01s ========='];
const AAA = 'from stats import mean\n\n\ndef test_mean_of_three():\n    # arrange\n    values = [2, 4, 9]\n    # act\n    result = mean(values)\n    # assert\n    assert result == 5';
const EDGES = 'CASES = [(-3, 0), (0, 0), (5, 5), (10, 10), (99, 10)]\n\n@pytest.mark.parametrize("x, expected", CASES)\ndef test_clamp(x, expected):\n    assert clamp(x, 0, 10) == expected\n\ndef test_mean_of_empty_list_raises():\n    with pytest.raises(ZeroDivisionError):\n        mean([])';
const CASES = [['-3', '0'], ['0', '0'], ['5', '5'], ['10', '10'], ['99', '10']];

const testingLesson = {
  id: 'testing',
  title: 'Testing with pytest',
  summary:
    'A test is a small function that runs your code and asserts what the result must be. pytest finds every test by name, runs them all, and when one fails it shows exactly which values disagreed.',
  minutes: 10,
  learn: [
    'Writing a test as a function with assert',
    'How pytest discovers and runs tests',
    'Arrange, act, assert; reading a failure',
    'Red → green, and testing the edge cases',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Idea',
      kind: 'concept',
      title: 'A test is code that checks code',
      learn: 0,
      body: [
        'A **test** calls a function with an input you chose and states the output you expect. In pytest a test is a plain function, and the check is a plain **`assert`**.',
        'If the condition is true, nothing happens and the test **passes**. If it is false, `assert` raises `AssertionError` and the test **fails**. Tests run in seconds, so you can run them after every change.',
      ],
      blocks: [
        { type: 'code', title: 'stats.py', code: CLAMP_OK },
        { type: 'code', title: 'test_stats.py', code: 'from stats import clamp\n\n\ndef test_inside():\n    assert clamp(5, 0, 10) == 5', highlight: 5, runnable: false },
      ],
      scene: {
        items: [
          { id: 't1', type: 'box', at: [-1.2, 2.8], w: 2.8, d: 1.6, h: 0.7, color: 'mint', label: 'test_inside', mono: true, labelSize: 13 },
          { id: 'clamp', type: 'box', at: [5.2, -3.6], w: 2.6, d: 1.6, h: 0.7, color: 'lilac', label: 'clamp', mono: true },
          { id: 'pkt', type: 'chip', at: [-1.2, 2.8, 0.9], text: '(5, 0, 10)', color: 'mint', size: 'sm' },
          { id: 'check', type: 'bubble', at: [-1.2, 2.8, 0.7], text: 'assert clamp(5, 0, 10) == 5', tone: 'dark', offset: [-20, -90], size: 13 },
        ],
        links: [{ id: 'l-call', from: 't1', to: 'clamp', kind: 'flow', arrow: true, label: 'calls' }],
        focus: ['t1', 'clamp', 'check'],
        timeline: {
          tracks: [
            { target: 'pkt', do: 'move', path: [[-1.2, 2.8, 0.9], [2, -0.4, 1.4], [5.2, -3.6, 0.9]], at: 300, dur: 1200 },
            { target: 'clamp', do: 'pulse', at: 1500 },
            { target: 'pkt', do: 'set', prop: 'text', value: '5', at: 1700 },
            { target: 'pkt', do: 'move', path: [[5.2, -3.6, 0.9], [2, -0.4, 1.4], [-1.2, 2.8, 0.9]], at: 1800, dur: 1200 },
            { target: 'pkt', do: 'hide', at: 3000, dur: 200 },
            { target: 'check', do: 'set', prop: 'text', value: 'assert 5 == 5   ✓ passed', at: 3100 },
            { target: 'check', do: 'set', prop: 'tone', value: 'accent', at: 3100 },
          ],
          duration: 5400,
        },
        alt: 'The test box test_inside sends the arguments (5, 0, 10) to clamp; the result 5 comes back, and the check becomes assert 5 == 5: passed.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Discovery',
      kind: 'how',
      title: 'pytest finds tests by their names',
      learn: 1,
      body: [
        'Run `pytest` in the project folder. It searches for files named **`test_*.py`** (or `*_test.py`), imports them and **collects** every function whose name starts with **`test`**.',
        'Other functions, such as helpers, are left alone. Each collected test runs on its own, and one failure does not stop the others.',
      ],
      blocks: [
        { type: 'terminal', lines: ['(.venv) $ pip install pytest', ...PASS_OUT] },
      ],
      scene: {
        items: [
          { id: 'tcode', type: 'code', at: [-1.8, -1.8], title: 'test_stats.py', code: TESTS_SHORT + '\n\ndef helper():\n    return 1', fontSize: 12 },
          pytestBox({ busy: true }),
          ...TEST_NAMES.map((n, i) => ({ id: `c${i}`, type: 'chip', at: [0.4 + i * 0.5, 1.4 + i * 0.5, 0.2], text: n, color: 'mint', size: 'sm' })),
          { id: 'chelp', type: 'chip', at: [-2.4, 2.6, 0.2], text: 'helper', color: 'gray', size: 'lg', title: 'not collected' },
          results([R_PASS, R_PASS, R_PASS]),
        ],
        links: [{ id: 'l-res', from: 'pytest', to: 'res', kind: 'flow', arrow: true }],
        focus: ['pytest', 'c0', 'c1', 'c2', 'res'],
        timeline: {
          tracks: [
            ...TEST_NAMES.flatMap((n, i) => {
              const t = 300 + i * 900;
              const start = [0.4 + i * 0.5, 1.4 + i * 0.5, 0.2];
              return [
                { target: `c${i}`, do: 'move', path: [start, [PYTEST_AT[0], PYTEST_AT[1] + 1.2, 1.6], [PYTEST_AT[0], PYTEST_AT[1], 0.9]], at: t, dur: 800 },
                { target: `c${i}`, do: 'hide', at: t + 800, dur: 150 },
              ];
            }),
            seq('tcode', 'highlight', [3, 6, 9], 300, 900),
            seq('res', 'values', [[R_PASS, R_PEND, R_PEND], [R_PASS, R_PASS, R_PEND], [R_PASS, R_PASS, R_PASS]], 1100, 900),
            { target: 'chelp', do: 'blink', at: 3400, dur: 900, times: 2 },
          ],
          duration: 5800,
        },
        alt: 'Three chips named test_inside, test_above and test_below fly into the pytest machine one by one and each turns into a green dot in the results row. A gray helper chip is not collected.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'AAA',
      kind: 'how',
      title: 'Arrange, act, assert',
      learn: 2,
      body: [
        'Most good tests have three parts. **Arrange**: build the input. **Act**: call the code under test once. **Assert**: compare the result with what you expected.',
        'One behaviour per test, with a name that says it, such as `test_mean_of_three`. When it fails, the name alone tells you what broke.',
      ],
      blocks: [{ type: 'code', title: 'test_stats.py', code: AAA, highlight: [6, 8, 10], runnable: false }],
      scene: {
        items: [
          { id: 'tcode', type: 'code', at: [-2.2, -3], title: 'test_stats.py', code: AAA, highlight: [6, 8, 10], fontSize: 12 },
          { id: 'vals', type: 'cells', at: [1.4, 2.6], values: ['2', '4', '9'], color: 'mint', label: 'arrange' },
          { id: 'fmean', type: 'box', at: [5.4, -0.4], w: 2.4, d: 1.6, h: 0.7, color: 'lilac', label: 'mean', mono: true, title: 'act' },
          { id: 'out', type: 'chip', at: [9.2, -2.2, 0.2], text: 'result == 5', color: 'mint', size: 'md', title: 'assert' },
        ],
        links: [
          { id: 'l-a1', from: 'vals', to: 'fmean', kind: 'flow', arrow: true },
          { id: 'l-a2', from: 'fmean', to: 'out', kind: 'flow', arrow: true, label: '5.0' },
        ],
        focus: ['vals', 'fmean', 'out'],
        timeline: {
          tracks: [
            seq('tcode', 'highlight', [6, 8, 10], 200, 1300),
            { target: 'vals', do: 'tween', prop: 'reveal', from: 0, to: 3, at: 200, dur: 700, ease: 'linear' },
            { target: 'fmean', do: 'pulse', at: 1600 },
            { target: 'out', do: 'show', at: 2900 },
            { target: 'out', do: 'pulse', at: 3300 },
          ],
          duration: 5400,
        },
        alt: 'The three parts of a test light up in turn: the list 2, 4, 9 is arranged, mean is called on it, and the result 5.0 is asserted equal to 5.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'Red',
      kind: 'problem',
      title: 'A failing test shows both values',
      learn: 2,
      body: [
        'Suppose `clamp` swaps `min` and `max`. Two of the three tests turn **red**. For each failure pytest prints the assert line and the values on both sides: we got `0`, we wanted `5`.',
        'pytest **rewrites** `assert` statements so it can report these values. There is no need for `assertEqual` or custom messages.',
      ],
      blocks: [{ type: 'terminal', lines: FAIL_OUT }],
      scene: {
        items: [
          { id: 'scode', type: 'code', at: [-1.8, -2.6], title: 'stats.py', code: CLAMP_BUG, marks: { 2: 'error' }, fontSize: 12.5 },
          pytestBox({ busy: true }),
          results([R_FAIL, R_FAIL, R_PASS]),
          { id: 'cmp', type: 'bubble', at: [9.4, -1.6, 0.4], to: { id: 'res', cell: 0 }, text: 'assert 0 == 5\ngot 0, wanted 5', tone: 'accent', offset: [-40, -100], size: 13 },
        ],
        links: [
          { id: 'l-res', from: 'pytest', to: 'res', kind: 'flow', arrow: true },
          { id: 'l-run', from: 'scode', to: 'pytest', kind: 'flow', arrow: true },
        ],
        focus: ['res', 'scode'],
        timeline: {
          tracks: [
            seq('res', 'values', [[R_PEND, R_PEND, R_PEND], [R_FAIL, R_PEND, R_PEND], [R_FAIL, R_FAIL, R_PEND], [R_FAIL, R_FAIL, R_PASS]], 200, 700),
            { target: 'cmp', do: 'show', at: 3000 },
            { target: 'scode', do: 'set', prop: 'marks', value: {}, at: 0 },
            { target: 'scode', do: 'set', prop: 'marks', value: { 2: 'error' }, at: 3000 },
          ],
          duration: 5800,
        },
        alt: 'Running the tests against the buggy clamp fills the results row with F, F and a green dot. A bubble shows the failed comparison: assert 0 == 5, got 0, wanted 5.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'Green',
      kind: 'how',
      title: 'Fix the code, run again: green',
      learn: 3,
      body: [
        'Swap `min` and `max` back and rerun. All three dots turn **green**. The tests stay in the project, so the bug can never come back unnoticed.',
        'This is the working rhythm: see a test fail (**red**), make it pass (**green**), then tidy the code while the tests keep you safe.',
      ],
      blocks: [
        { type: 'terminal', lines: PASS_OUT },
        { type: 'sequence', items: ['Red: write a test that fails', 'Green: write the code that makes it pass', 'Refactor: clean up, tests still green'] },
      ],
      scene: {
        items: [
          { id: 'scode', type: 'code', at: [-1.8, -2.6], title: 'stats.py', code: CLAMP_OK, marks: { 2: 'run' }, highlight: 2, fontSize: 12.5 },
          pytestBox({ busy: true }),
          results([R_PASS, R_PASS, R_PASS]),
        ],
        links: [
          { id: 'l-res', from: 'pytest', to: 'res', kind: 'flow', arrow: true },
          { id: 'l-run', from: 'scode', to: 'pytest', kind: 'flow', arrow: true },
        ],
        focus: ['res', 'scode'],
        timeline: {
          tracks: [
            { target: 'scode', do: 'set', prop: 'code', value: CLAMP_BUG, at: 0 },
            { target: 'scode', do: 'set', prop: 'marks', value: { 2: 'error' }, at: 0 },
            { target: 'res', do: 'set', prop: 'values', value: [R_FAIL, R_FAIL, R_PASS], at: 0 },
            { target: 'scode', do: 'set', prop: 'code', value: CLAMP_OK, at: 1200 },
            { target: 'scode', do: 'set', prop: 'marks', value: { 2: 'run' }, at: 1200 },
            { target: 'pytest', do: 'pulse', at: 1800 },
            seq('res', 'values', [[R_PEND, R_PEND, R_PEND], [R_PASS, R_PEND, R_PEND], [R_PASS, R_PASS, R_PEND], [R_PASS, R_PASS, R_PASS]], 2000, 600),
            { target: 'res', do: 'pulse', at: 4400 },
          ],
          duration: 6000,
        },
        alt: 'The buggy line in stats.py is replaced by the fixed one. pytest runs again and the results row changes from F, F, dot to three green dots.',
      },
    },

    /* 6 ─────────── */
    {
      short: 'Edges',
      kind: 'example',
      title: 'Test the edges, not just the middle',
      learn: 3,
      body: [
        'Bugs hide at the **boundaries**: exactly at `low` and `high`, below and above them, and at empty input. **`@pytest.mark.parametrize`** runs one test function once per row of cases.',
        'To test that code fails correctly, use **`pytest.raises`**: the test passes only if the block raises that exception.',
      ],
      blocks: [{ type: 'code', title: 'test_edges.py (after the imports)', code: EDGES, highlight: [3, 8], runnable: false }],
      scene: {
        items: [
          { id: 'cases', type: 'grid', at: [-1.6, -2.4], title: 'parametrize', head: ['x', 'expected', 'result'], rows: CASES.map(([x, e]) => [x, e, '✓']), highlight: 4 },
          pytestBox({ busy: true }),
          results([R_PASS, R_PASS, R_PASS, R_PASS, R_PASS, R_PASS], { at: [11.6, -2.6], label: '6 passed' }),
          { id: 'raises', type: 'bubble', at: [14.8, -2.6, 0.4], to: { id: 'res', cell: 5 }, text: 'mean([]) raised\nZeroDivisionError ✓', tone: 'accent', offset: [30, -100], size: 13 },
        ],
        links: [
          { id: 'l-res', from: 'pytest', to: 'res', kind: 'flow', arrow: true },
          { id: 'l-cases', from: { id: 'cases', row: 4 }, to: 'pytest', kind: 'flow', arrow: true },
        ],
        focus: ['cases', 'res', 'raises'],
        timeline: {
          tracks: [
            seq('cases', 'highlight', [0, 1, 2, 3, 4], 200, 650),
            seq('cases', 'rows', CASES.map((_, k) => CASES.map(([x, e], j) => [x, e, j <= k ? '✓' : ''])), 200, 650),
            seq('res', 'values', [1, 2, 3, 4, 5].map((n) => [...Array(n).fill(R_PASS), ...Array(6 - n).fill(R_PEND)]), 500, 650),
            { target: 'raises', do: 'show', at: 3700 },
            seq('res', 'values', [Array(6).fill(R_PASS)], 4100, 100),
          ],
          duration: 6000,
        },
        alt: 'A table of five cases (x and the expected clamp result) is checked row by row, each row adding a green dot to the results. A sixth test expects mean([]) to raise ZeroDivisionError and passes too.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Tests turn “I think” into “I know”',
      body: [
        'Tests are functions named `test_…` in files named `test_….py`. pytest collects and runs them all; a failing `assert` shows both values. Run them after every change, and write a test for every bug you fix.',
      ],
      blocks: [
        { type: 'checklist', items: ['`assert actual == expected` in a `test_` function', 'Arrange, act, assert', 'Red → green → refactor', 'Boundaries, empty input and errors deserve tests', '`pytest -v` lists every test by name'] },
      ],
      scene: {
        items: [
          { id: 'tcode', type: 'code', at: [-1.8, -1.8], title: 'test_stats.py', code: TESTS_SHORT, fontSize: 12 },
          pytestBox({ busy: true }),
          results([R_PASS, R_PASS, R_PASS]),
        ],
        links: [
          { id: 'l-res', from: 'pytest', to: 'res', kind: 'flow', arrow: true },
          { id: 'l-run', from: 'tcode', to: 'pytest', kind: 'flow', arrow: true },
        ],
        timeline: {
          tracks: [
            seq('tcode', 'highlight', [4, 7, 10], 200, 900),
            seq('res', 'values', [[R_PASS, R_PEND, R_PEND], [R_PASS, R_PASS, R_PEND], [R_PASS, R_PASS, R_PASS]], 400, 900),
            { target: 'res', do: 'pulse', at: 3400 },
          ],
          duration: 5000,
        },
        alt: 'Recap: the test file feeds pytest, and the results row fills with three green dots.',
      },
    },
  ],
};

/* ═════════════════════════ 5. code-quality ═════════════════════════ */

const MESSY = 'import os\ndef summary( scores,name ):\n    total=sum( scores )\n    if total == None :\n        return "no scores"\n    return f"{name}: {totl}"';
const TIDY = 'import os\n\n\ndef summary(scores, name):\n    total = sum(scores)\n    if total == None:\n        return "no scores"\n    return f"{name}: {totl}"';
const RUFF_OUT = ['$ ruff check report.py', 'report.py:1:8: F401 [*] `os` imported but unused', 'report.py:8:23: F821 Undefined name `totl`', 'Found 2 errors.', '[*] 1 fixable with `--fix`.'];
const RUFF_AT = [5.4, 0.6];
const ruffBox = (label, extra = {}) => ({ id: 'ruff', type: 'machine', at: RUFF_AT, w: 3, d: 3, label, chipLabel: 'ruff', chipColor: 'dark', color: 'lilac', ...extra });
const LEVELS = [
  { label: 'DEBUG', sub: '10', color: 'gray' },
  { label: 'INFO', sub: '20', color: 'sky' },
  { label: 'WARNING', sub: '30', color: 'butter' },
  { label: 'ERROR', sub: '40', color: 'peach' },
  { label: 'CRITICAL', sub: '50', color: 'rose' },
];
const MSGS = [
  { lvl: 'DEBUG', text: 'opening scores.csv', color: 'gray', pass: false },
  { lvl: 'INFO', text: 'loaded 120 rows', color: 'sky', pass: false },
  { lvl: 'WARNING', text: 'row 57 has no score', color: 'butter', pass: true },
  { lvl: 'ERROR', text: 'could not parse row 88', color: 'peach', pass: true },
];
const LOG_CODE = 'import logging\n\nlogger = logging.getLogger("scores")\n\nlogging.basicConfig(level=logging.WARNING)\nlogger.debug("opening %s", "scores.csv")\nlogger.info("loaded %d rows", 120)\nlogger.warning("row %d has no score", 57)\nlogger.error("could not parse row %d", 88)';
const WARN_OUT = ['$ python levels.py', 'WARNING:scores:row 57 has no score', 'ERROR:scores:could not parse row 88'];
const GATE_AT = [4, 0.4];
const LOG_SRC = [1.4, 3];
const BIN_AT = [6.8, 2.8];
const PASS_TO = [8.8, -4, 0.6];
const loggerBox = () => ({ id: 'lg', type: 'box', at: LOG_SRC, w: 2.2, d: 1.6, h: 0.5, color: 'sky', label: 'logger', mono: true });
const msgChip = (extra = {}) => ({ id: 'msg', type: 'chip', at: [...LOG_SRC, 0.7], text: 'DEBUG', color: 'gray', size: 'md', ...extra });
// One message's trip: to the gate; then on to the handler (passes) or down into the bin (filtered out).
const msgTrip = (m, t, passTo = PASS_TO) => [
  { target: 'msg', do: 'set', prop: 'text', value: m.lvl, at: t },
  { target: 'msg', do: 'set', prop: 'color', value: m.color, at: t },
  { target: 'msg', do: 'move', path: [[...LOG_SRC, 0.7], [GATE_AT[0], GATE_AT[1], 0.9]], at: t, dur: 700 },
  { target: 'gate', do: 'set', prop: 'state', value: m.pass, at: t + 700 },
  m.pass
    ? { target: 'msg', do: 'move', path: [[GATE_AT[0], GATE_AT[1], 0.9], passTo], at: t + 800, dur: 600 }
    : { target: 'msg', do: 'move', path: [[GATE_AT[0], GATE_AT[1], 0.9], [BIN_AT[0], BIN_AT[1], 0.1]], at: t + 800, dur: 600 },
];
const EXC_CODE = 'def parse(row):\n    return int(row[1])\n\ndef load(rows):\n    for row in rows:\n        try:\n            parse(row)\n        except ValueError:\n            logger.exception("bad row %r", row)';
const EXC_OUT = [
  "ERROR:scores:bad row ['bob', 'n/a']",
  'Traceback (most recent call last):',
  '  File "scores.py", line 12, in load',
  '    parse(row)',
  '  File "scores.py", line 7, in parse',
  '    return int(row[1])',
  "ValueError: invalid literal for int() with base 10: 'n/a'",
];

const qualityLesson = {
  id: 'code-quality',
  title: 'Linting, Formatting and Logging',
  summary:
    'Let tools keep code tidy and catch slips: a formatter fixes the layout, a linter flags likely bugs before anything runs, and the logging module replaces stray print calls with levelled, switchable messages.',
  minutes: 10,
  learn: [
    'What a formatter changes and what it leaves alone',
    'How a linter such as ruff finds likely bugs',
    'Logging levels instead of print',
    'Handlers, formats, and stack traces in logs',
  ],
  steps: [
    /* 1 ─────────── */
    {
      short: 'Format',
      kind: 'concept',
      title: 'A formatter fixes the layout, not the logic',
      learn: 0,
      body: [
        'A **formatter** rewrites the spacing, line breaks and quotes of your code into one consistent style. `ruff format` (or the older **black**) does it in milliseconds, so nobody argues about style in code review.',
        'It never changes what the code does. Look closely: the formatted file still compares with `== None` and still uses the misspelt `totl`.',
      ],
      blocks: [
        { type: 'terminal', lines: ['(.venv) $ pip install ruff', '(.venv) $ ruff format report.py', '1 file reformatted'] },
      ],
      scene: {
        items: [
          { id: 'rcode', type: 'code', at: [-1.6, -2.6], title: 'report.py', code: TIDY, fontSize: 12.5 },
          ruffBox('format'),
        ],
        links: [{ id: 'l-fmt', from: 'ruff', to: 'rcode', kind: 'flow', arrow: true, label: 'rewrites' }],
        focus: ['rcode', 'ruff'],
        timeline: {
          tracks: [
            { target: 'rcode', do: 'set', prop: 'code', value: MESSY, at: 0 },
            { target: 'ruff', do: 'set', prop: 'busy', value: true, at: 1200 },
            { target: 'ruff', do: 'pulse', at: 1200 },
            { target: 'rcode', do: 'set', prop: 'code', value: TIDY, at: 2200 },
            { target: 'ruff', do: 'set', prop: 'busy', value: false, at: 2400 },
            { target: 'rcode', do: 'pulse', at: 2400 },
            seq('rcode', 'highlight', [6, 8], 3600, 800),
          ],
          duration: 6000,
        },
        alt: 'A messy report.py with odd spaces and no blank lines is rewritten by the ruff format machine into neatly spaced code. Afterwards, lines 6 and 8 are highlighted: their mistakes are still there.',
      },
    },

    /* 2 ─────────── */
    {
      short: 'Lint',
      kind: 'how',
      title: 'A linter reads code for likely bugs',
      learn: 1,
      body: [
        'A **linter** reads the source, like mypy, and reports patterns that are almost always mistakes. `ruff check` finds an import nobody uses and a name that was never defined: `totl` should be `total`.',
        'Each report has a file, line, column and a **rule code**. Rules marked `[*]` can be fixed automatically with `ruff check --fix`.',
      ],
      blocks: [
        { type: 'terminal', lines: RUFF_OUT },
        { type: 'callout', tone: 'tip', text: 'Enable more rules in pyproject.toml (`[tool.ruff.lint]`). Rule E711 would also flag `== None`.' },
      ],
      scene: {
        items: [
          { id: 'rcode', type: 'code', at: [-1.6, -2.6], title: 'report.py', code: TIDY, marks: { 1: 'error', 8: 'error' }, fontSize: 12.5 },
          ruffBox('check', { busy: true }),
          { id: 'rout', type: 'screen', at: [10.6, -3.4], w: 7.2, rows: 6, title: 'Terminal', lines: RUFF_OUT },
        ],
        links: [
          { id: 'l-fmt', from: 'rcode', to: 'ruff', kind: 'flow', arrow: true, label: 'reads' },
          { id: 'l-out', from: 'ruff', to: 'rout', kind: 'flow', arrow: true },
        ],
        focus: ['rcode', 'rout'],
        timeline: {
          tracks: [
            { target: 'rcode', do: 'set', prop: 'marks', value: {}, at: 0 },
            seq('rcode', 'highlight', [1, 2, 4, 5, 6, 7, 8], 200, 350),
            { target: 'rcode', do: 'set', prop: 'marks', value: { 1: 'error' }, at: 500 },
            { target: 'rcode', do: 'set', prop: 'marks', value: { 1: 'error', 8: 'error' }, at: 2600 },
            typeOut('rout', RUFF_OUT, 2800, 450),
          ],
          duration: 6000,
        },
        alt: 'ruff check reads report.py line by line, marks line 1 (unused import os) and line 8 (undefined name totl) with red crosses, and prints two errors with their rule codes F401 and F821.',
      },
    },

    /* 3 ─────────── */
    {
      short: 'Levels',
      kind: 'concept',
      title: 'Logging gives every message a level',
      learn: 2,
      body: [
        '`print` is fine for a quick look, but in a real program you want to turn messages on and off **without editing code**. The **logging** module does that.',
        'Every message gets a **level**, from `DEBUG` (details for developers) to `CRITICAL` (the program cannot go on). Each level is a number; higher means more serious.',
      ],
      blocks: [
        { type: 'table', head: ['Call', 'Use it for'], rows: [['`logger.debug`', 'developer details'], ['`logger.info`', 'normal progress'], ['`logger.warning`', 'odd, but carrying on'], ['`logger.error`', 'an operation failed'], ['`logger.critical`', 'cannot continue']] },
      ],
      scene: {
        items: [
          { id: 'levels', type: 'stack', at: [0, 0], w: 3.4, d: 1.8, layerH: 0.55, layers: LEVELS, title: 'logging levels', labelSize: 15, mono: true, highlight: 4 },
        ],
        focus: ['levels'],
        timeline: {
          tracks: [
            { target: 'levels', do: 'tween', prop: 'reveal', from: 0, to: 5, at: 200, dur: 2000, ease: 'linear' },
            seq('levels', 'highlight', [0, 1, 2, 3, 4], 200, 500),
            { target: 'levels', do: 'pulse', at: 3000 },
          ],
          duration: 5000,
        },
        alt: 'A stack of five levels builds up from the bottom: DEBUG 10, INFO 20, WARNING 30, ERROR 40 and CRITICAL 50 on top.',
      },
    },

    /* 4 ─────────── */
    {
      short: 'Filter',
      kind: 'how',
      title: 'The configured level is a filter',
      learn: 2,
      body: [
        '`basicConfig(level=logging.WARNING)` sets a **threshold**: messages at that level or above pass, the rest are dropped.',
        'Change it to `level=logging.DEBUG` and all four appear, without touching the logging calls.',
      ],
      blocks: [
        { type: 'code', title: 'levels.py', code: LOG_CODE, highlight: 5 },
        { type: 'terminal', lines: WARN_OUT },
      ],
      scene: {
        items: [
          { id: 'gate', type: 'diamond', at: GATE_AT, text: 'level >= WARNING', yes: 'pass', no: 'drop', w: 3.8 },
          loggerBox(),
          msgChip({ at: PASS_TO, text: 'ERROR', color: 'peach' }),
          { id: 'bin', type: 'zone', at: BIN_AT, w: 2.4, d: 2.4, color: 'gray', label: 'dropped' },
          { id: 'lout', type: 'screen', at: [10.2, -5.4], w: 6.4, rows: 3, title: 'stderr', lines: WARN_OUT.slice(1) },
        ],
        links: [
          { id: 'l-pass', from: { id: 'gate', side: 'right' }, to: 'lout', kind: 'flow', arrow: true },
          { id: 'l-drop', from: { id: 'gate', side: 'bottom' }, to: 'bin', kind: 'dashed', arrow: true },
          { id: 'l-lg', from: 'lg', to: { id: 'gate', side: 'left' }, kind: 'line' },
        ],
        focus: ['gate', 'msg', 'lout'],
        timeline: {
          tracks: [
            ...MSGS.flatMap((m, k) => msgTrip(m, 200 + k * 1500)),
            seq('lout', 'lines', [[], [], [WARN_OUT[1]], WARN_OUT.slice(1)], 200, 1500),
            { target: 'msg', do: 'hide', at: 200 + 3 * 1500 + 1400, dur: 200 },
          ],
          duration: 7000,
        },
        alt: 'Four messages travel to a gate that asks level >= WARNING. DEBUG and INFO are sent down into a dropped area; WARNING and ERROR pass through to the output screen.',
      },
    },

    /* 5 ─────────── */
    {
      short: 'Handlers',
      kind: 'how',
      title: 'Handlers decide where messages go',
      learn: 3,
      body: [
        'A message that passes the level goes to one or more **handlers**. By default that is the screen (standard error). Pass `filename="app.log"` and it goes to a file instead, where it stays after the program ends.',
        'A **format** adds context to every line: time, level, logger name. When something went wrong at 3 a.m., that is what you will read.',
      ],
      blocks: [
        { type: 'code', title: 'scores.py (config)', code: 'logging.basicConfig(\n    level=logging.INFO,\n    format="%(asctime)s %(levelname)s %(name)s: %(message)s",\n)', runnable: false },
        { type: 'terminal', lines: ['2026-12-21 15:06:18,594 INFO scores: loaded 120 rows', '2026-12-21 15:06:18,595 WARNING scores: row 57 has no score'] },
      ],
      scene: {
        items: [
          { id: 'gate', type: 'diamond', at: GATE_AT, text: 'level >= INFO', yes: 'pass', no: 'drop', w: 3.8 },
          loggerBox(),
          msgChip({ at: PASS_TO, text: 'ERROR', color: 'peach' }),
          { id: 'fmt', type: 'box', at: [PASS_TO[0], PASS_TO[1]], w: 2.6, d: 1.6, h: 0.5, color: 'lilac', label: 'formatter', mono: true },
          { id: 'lout', type: 'screen', at: [14.6, -7.4], w: 6.8, rows: 3, title: 'console handler', lines: ['15:06:18 INFO scores: loaded 120 rows', '15:06:18 WARNING scores: row 57 has no score', '15:06:18 ERROR scores: could not parse row 88'] },
          { id: 'logf', type: 'file', at: [13.4, -1.6], name: 'app.log', text: ['15:06:18 INFO …', '15:06:18 WARNING …', '15:06:18 ERROR …'] },
        ],
        links: [
          { id: 'l-pass', from: { id: 'gate', side: 'right' }, to: 'fmt', kind: 'flow', arrow: true },
          { id: 'l-lg', from: 'lg', to: { id: 'gate', side: 'left' }, kind: 'line' },
          { id: 'l-con', from: 'fmt', to: 'lout', kind: 'flow', arrow: true },
          { id: 'l-file', from: 'fmt', to: 'logf', kind: 'flow', arrow: true },
        ],
        focus: ['fmt', 'lout', 'logf'],
        timeline: {
          tracks: [
            ...MSGS.slice(1).flatMap((m, k) => msgTrip({ ...m, pass: true }, 200 + k * 1500)),
            ...[0, 1, 2].map((k) => ({ target: 'fmt', do: 'pulse', at: 200 + k * 1500 + 1400 })),
            ...[0, 1, 2].map((k) => ({ target: 'logf', do: 'pulse', at: 200 + k * 1500 + 1500 })),
            { target: 'msg', do: 'hide', at: 200 + 2 * 1500 + 1400, dur: 200 },
          ],
          duration: 6400,
        },
        alt: 'INFO, WARNING and ERROR messages pass the gate, go through a format box that adds the time, level and logger name, and then fan out to two handlers: the console and the file app.log.',
      },
    },

    /* 6 ─────────── */
    {
      short: 'Tracebacks',
      kind: 'example',
      title: 'logger.exception records the traceback',
      learn: 3,
      body: [
        'Inside an `except` block, **`logger.exception`** logs at ERROR level and adds the full **traceback**. The program carries on with the next row, and the log keeps the evidence.',
        'Read a traceback **from the bottom up**: the last line is the error, the lines above show the calls that led there, innermost call last.',
      ],
      blocks: [{ type: 'code', title: 'scores.py (lines 6–14)', code: EXC_CODE, highlight: [2, 9], runnable: false }],
      scene: {
        items: [
          { id: 'tb', type: 'screen', at: [1, -2.4], w: 8.6, rows: 8, title: 'stderr', lines: EXC_OUT, highlight: [7] },
          { id: 'frames', type: 'stack', at: [8, -2.6], w: 2.8, d: 1.6, layers: [{ label: '<module>', color: 'peach' }, { label: 'load()', color: 'lilac', sub: 'line 12' }, { label: 'parse()', color: 'lilac', sub: 'line 7' }], title: 'call stack', labelSize: 14, mono: true, highlight: 2 },
          { id: 'b-read', type: 'bubble', at: [1, -2.4, 0.6], text: 'start here', tone: 'accent', offset: [-330, -30], size: 13 },
        ],
        focus: ['tb', 'frames'],
        timeline: {
          tracks: [
            seq('tb', 'highlight', [[7], [5, 6], [3, 4], [1]], 300, 1200),
            seq('frames', 'highlight', [2, 2, 1, 0], 300, 1200),
            { target: 'b-read', do: 'show', at: 300 },
            { target: 'b-read', do: 'hide', at: 1400 },
          ],
          duration: 6400,
        },
        alt: 'A logged traceback is read from the bottom: first the ValueError line, then the frame in parse at line 7, then the call in load at line 12, then the logged message. Beside it a call stack highlights parse, then load, then the module.',
      },
    },

    /* 7 ─────────── */
    {
      short: 'Recap',
      kind: 'recap',
      title: 'Let tools watch the code',
      body: [
        'Run the **formatter** so style is never a question, the **linter** and **mypy** so slips are caught before running, and **pytest** so behaviour is proven. In the program itself, **log** with levels instead of printing.',
      ],
      blocks: [
        { type: 'table', head: ['Tool', 'Catches'], rows: [['`ruff format`', 'inconsistent layout'], ['`ruff check`', 'unused imports, undefined names, …'], ['`mypy`', 'wrong types'], ['`pytest`', 'wrong behaviour'], ['`logging`', 'what happened while it ran']] },
        { type: 'callout', tone: 'tip', text: 'Teams run these checks automatically on every commit (pre-commit hooks or CI).' },
      ],
      scene: {
        items: [
          { id: 'rcode', type: 'code', at: [-1.6, -2.6], title: 'report.py', code: TIDY.replace('import os\n\n\n', '').replace('== None', 'is None').replace('totl', 'total'), fontSize: 12.5 },
          ruffBox('ruff', { chipLabel: 'lint' }),
          { id: 'mypy', type: 'machine', at: [9.4, 0.6], w: 2.6, d: 2.6, label: 'mypy', chipLabel: 'check', chipColor: 'dark', color: 'butter' },
          { id: 'pytest', type: 'machine', at: [13.4, 0.6], w: 2.6, d: 2.6, label: 'pytest', chipLabel: 'run', chipColor: 'dark', color: 'mint' },
        ],
        links: [
          { id: 'l-fmt', from: 'rcode', to: 'ruff', kind: 'flow', arrow: true },
          { id: 'l-m', from: 'ruff', to: 'mypy', kind: 'flow', arrow: true },
          { id: 'l-p', from: 'mypy', to: 'pytest', kind: 'flow', arrow: true },
        ],
        timeline: {
          tracks: [
            { target: 'ruff', do: 'pulse', at: 400 },
            { target: 'mypy', do: 'pulse', at: 1400 },
            { target: 'pytest', do: 'pulse', at: 2400 },
            { target: 'ruff', do: 'set', prop: 'chipLabel', value: 'ok', at: 800 },
            { target: 'mypy', do: 'set', prop: 'chipLabel', value: 'ok', at: 1800 },
            { target: 'pytest', do: 'set', prop: 'chipLabel', value: 'ok', at: 2800 },
          ],
          duration: 4800,
        },
        alt: 'Recap: the cleaned-up report.py passes through ruff, then mypy, then pytest; each machine shows ok.',
      },
    },
  ],
};

export default {
  id: 'modern-tooling',
  number: 13,
  title: 'Modern Python Tooling',
  icon: 'tool',
  summary: 'Virtual environments and pip, testing with pytest, and type hints.',
  source: 'Beyond the MOOC',
  lessons: [venvLesson, structureLesson, typeHintsLesson, testingLesson, qualityLesson],
};
