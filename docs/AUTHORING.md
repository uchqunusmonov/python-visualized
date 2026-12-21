# Authoring guide — Python Visualized

Everything a lesson author needs: the content schema, every block type, every scene
primitive, the timeline, layout conventions, style rules and a self-check list.

The reference lesson is **`src/content/chapters/00-how-python-runs.js` → "From Source to
Output"**. Open it next to this guide; copy its patterns.

```bash
npm install
npm run dev      # http://localhost:5173  → #/source-to-output/1
npm run check    # validate all content (run it after every edit)
npm run build    # check + production build (must pass)
```

---

## 1. Where content lives

```
src/content/
  index.js                    registry: imports every chapter, in order
  schema.js                   step kinds + block types (used by the validator)
  chapters/00-how-python-runs.js
  chapters/01-getting-started.js
  …
src/scene/schema.js           scene primitives, link kinds, timeline ops (used by the validator)
src/reference/glossary.js     terms shown on the Reference page
src/scene/recipes.js          timeline helpers you may import (`walk`, §3.8)
docs/PLAN.md                  the chapter plan
```

The app loads lesson content **per chapter** (a dynamic import), so a chapter file is only
downloaded when one of its lessons is opened. The sidebar, home page and search use a small
metadata module (titles, summaries, step titles) built from the chapter files by
`scripts/course-meta.mjs`. Nothing changes for authors: keep exporting the chapter object.

You only edit the chapter file you were assigned (and optionally `glossary.js`).
Chapter files are **plain JavaScript (no JSX, no imports from React)** so the validator can
load them in Node. You may define helper constants and functions inside the file (the sample
lesson does: `SOURCE`, `TOKENS_1`, `src()`, `RUN` …).

### Chapter

```js
export default {
  id: 'getting-started',          // kebab-case, unique
  number: 1,                      // shown as "01."
  title: 'Getting Started',
  icon: 'play',                   // name from src/components/Icon.jsx
  summary: 'One sentence for the home page card.',
  source: 'MOOC.fi part 1',       // where the material is adapted from
  lessons: [lessonA, lessonB],    // empty array → sidebar shows "Lessons coming soon"
};
```

Icons available: `book play braces layers search sun moon globe chev-right chev-left
chev-down check clock cpu branch text list link file package box tree repeat function tool
target info alert bulb terminal map python arrow menu close enter lesson sparkle`.

### Lesson

```js
const myLesson = {
  id: 'variables',                // kebab-case, globally unique, becomes the URL #/variables/1
  title: 'Variables',             // ≤ 32 chars
  summary: 'One or two sentences shown under the title.',
  minutes: 8,                     // estimated reading time
  learn: [                        // exactly 4 short goals for the "You'll learn" card
    'What a variable is',
    'How assignment works',
    'Names point to objects',
    'Reassigning a name',
  ],
  steps: [ /* 4–8 steps */ ],
};
```

Reserved ids (cannot be lesson ids): `playground`, `reference`.

### Step

```js
{
  short: 'Assign',                // stepper pill label, ≤ 14 chars
  kind: 'how',                    // see "Step kinds"
  title: 'Assignment binds a name',
  learn: 1,                       // optional: index (or array of indices) into lesson.learn
                                  //   ticked from this step on
  body: [                         // 1–3 short paragraphs, markdown-lite
    'The `=` sign does **not** mean "equals" in Python. It **binds** a name to an object.',
  ],
  blocks: [ /* optional, see Blocks */ ],
  scene: { /* required, see Scene */ },
}
```

Markdown-lite in `body`, block text, table cells, list items and `learn`:
`**bold**`, `*italic*`, `` `code` ``, `[link](https://…)`. Nothing else (no headings, no lists).
Bold, italic and link text may contain code: `` **the `with` statement** `` renders bold with code inside.

### Step kinds

| kind       | Badge         | Use it when the step…                                   |
| ---------- | ------------- | ------------------------------------------------------- |
| `concept`  | Concept       | introduces an idea or a definition                     |
| `how`      | How it works  | shows a mechanism / what happens inside                 |
| `example`  | Example       | traces concrete code with concrete values               |
| `problem`  | Problem       | shows a bug, a pitfall or an error message              |
| `depth`    | In depth      | adds optional detail for curious readers                |
| `tradeoff` | Trade-off     | compares two approaches                                 |
| `try`      | Try it        | asks the reader to predict / experiment                 |
| `recap`    | Recap         | summarises the lesson (usually the last step)           |

A good lesson: `concept` → `how`/`example` × 2–4 → `problem` or `tradeoff` → `recap`.

---

## 2. Blocks (the right-hand step card)

Blocks appear under the body paragraphs, in order. Use 0–3 per step.

| type        | Fields                                                                 |
| ----------- | ---------------------------------------------------------------------- |
| `callout`   | `text`, `tone?: 'info' \| 'warn' \| 'tip'` (default info), `title?`     |
| `table`     | `rows: string[][]`, `head?: string[]` (every row as long as head)       |
| `sequence`  | `items: string[]` — numbered steps joined by a line                   |
| `checklist` | `items: string[]` — ticked list                                        |
| `code`      | `code: string`, `highlight?: n \| n[]` (1-based lines), `dim?: n[]`, `title?`, `runnable?` — complete snippets get an **Open in Playground** button; fragments (`…`, `<placeholder>`, shell transcripts, open blocks) are skipped automatically; set `runnable: false` for snippets that can't run on their own (undefined names, missing files) |
| `terminal`  | `lines: string[]` — lines starting `$ `, `>>> `, `... ` get a prompt; `Traceback`/`…Error` lines turn red. `title?` |
| `compare`   | `left: { title, items[] }`, `right: { title, items[] }`                 |
| `number`    | `value: string` (big), `caption: string`                               |
| `formula`   | `text` — one monospace line (e.g. `area = width * height`)             |
| `output`    | `text`, `label?` (default "Output") — one line of program output       |

Examples:

```js
blocks: [
  { type: 'code', title: 'hello.py', code: 'name = "Ada"\nprint("Hi", name)', highlight: 2 },
  { type: 'terminal', lines: ['$ python3 hello.py', 'Hi Ada'] },
  { type: 'terminal', title: 'Python shell', lines: ['>>> 7 // 2', '3'] },
  { type: 'callout', tone: 'warn', text: '`=` assigns; `==` compares.' },
  { type: 'callout', tone: 'tip', title: 'Try it', text: 'Run `python3 -i` to keep the shell open.' },
  { type: 'table', head: ['Operator', 'Meaning'], rows: [['`//`', 'floor division'], ['`%`', 'remainder']] },
  { type: 'sequence', items: ['Evaluate the right side', 'Bind the name'] },
  { type: 'checklist', items: ['Names are labels', 'Objects live in memory'] },
  { type: 'compare', left: { title: 'Mutable', items: ['list', 'dict'] }, right: { title: 'Immutable', items: ['int', 'str', 'tuple'] } },
  { type: 'number', value: '3', caption: 'objects created by this line.' },
  { type: 'formula', text: 'average = total / count' },
  { type: 'output', text: 'Hello, world!' },
]
```

Code in blocks and in the `code` primitive is highlighted by `src/lib/pyhighlight.js`.

---

## 3. Scenes

Every step has a `scene`. Scenes are **declarative**: you list what is on stage for that step.
When the reader moves to another step, the engine compares the two lists **by `id`**:

* same id in both steps → the item **glides** to its new position/size/color/props,
* new id → it **rises in**, missing id → it **fades out**,
* the camera **re-fits** to the new scene automatically.

So: **keep ids stable** for things that persist (a file, the interpreter, a list) and change
their props; give new ids to new things. This is what makes the lesson feel animated.

```js
scene: {
  items: [ /* primitives, each with a unique id */ ],
  links: [ /* optional connections between items */ ],
  focus: ['id', …],           // optional: these glow; everything else dims slightly
  timeline: { … },            // optional but expected: a small looping animation
  camera: { zoom, pad, offset, maxZoom },  // optional, rarely needed
  alt: 'Text alternative for screen readers',  // optional
}
```

### 3.1 Coordinate system

```
            -y ↗          ↖ -x
                 \      /
                  origin
                 /      \
            +y ↙          ↘ +x        +z = up
```

* Units are **grid cells** (the faint diamond grid you see).
* `x` runs toward the **lower right**, `y` toward the **lower left**, `z` up.
* Going `+x` and `−y` together moves **straight right** on screen; `+x +y` moves straight down.
* `at: [x, y]` or `[x, y, z]` is the **centre of the item's footprint**, `z` = the height of its base
  (default 0). To stand something on a slab of height 0.5, use `z: 0.5`.
* Panels (`code`, `table`, `grid`, `screen`) stand upright and **face the viewer**: their text is
  drawn flat (not sheared), and a panel `w` cells wide is `w` cells wide on screen, centred on
  `at`. `file` documents face the lower-left (`+y`). Put panels toward the **back** (smaller `y`)
  so they don't hide things. To point at a line or row of a panel, use an anchor (§3.5), not a
  hand-placed point.
* Painting order is automatic: by layer, then by base height `z`, then back-to-front.
  Override with `layer: n` (flat things −2…−1, normal 0, tags 10, bubbles 20).

**Recommended size:** keep a scene within roughly **14 × 10 cells** (x × y) and 4 cells high.
The camera fits whatever you place, but larger scenes get smaller text. 3–8 items per step
reads best. The stage area is about 900 × 560 px at 1485 × 812.

### 3.2 Colors

Named palette (same names work in both themes): `sand` (default platforms), `paper` (panels,
documents), `accent` (the orange highlight), `peach`, `butter`, `mint`, `sky`, `lilac`, `rose`,
`gray`, `dark`. You may also pass a `#hex` color. Suggested meanings, used consistently
across the course:

| color    | Python meaning                                      |
| -------- | --------------------------------------------------- |
| `sky`    | names / identifiers / variables                     |
| `butter` | strings                                             |
| `mint`   | numbers, booleans                                   |
| `lilac`  | functions, callables, code objects                  |
| `peach`  | general objects, statements, frames                 |
| `rose`   | errors, exceptions                                  |
| `gray`   | `None`, operators, neutral                          |
| `accent` | "look here" — the current thing                     |

### 3.3 Props every item accepts

| prop      | meaning                                                           |
| --------- | ----------------------------------------------------------------- |
| `id`      | **required**, unique within the scene                              |
| `type`    | primitive name (below)                                            |
| `at`      | `[x, y, z?]` footprint centre                                     |
| `color`   | palette name or `#hex`                                            |
| `opacity` | 0–1 (default 1). `opacity: 0` + a `show` track makes something appear later (at full opacity). Faded items keep their text at ≥ 55% opacity so it stays readable. Focus dimming does not stack fully on top of `opacity` (a faded item that is also dimmed fades only a little more), and chips, pills, cells, boxes and stack layers that are dimmed (or faded on the dark stage) keep their fill at ≥ 42%, so the text on them keeps its background |
| `layer`   | painting layer override                                           |
| `dim`     | `false` → never dimmed by `focus`                                 |
| `visible` | `[[t0, t1], [t2, t3], …]` (ms): shown only during those timeline ranges (fading in / out), e.g. a packet that makes several trips — instead of show / move / hide triples. Same as a `visible` track (§3.7). Works on links too |

**`highlight` is the same everywhere:** an index / key, or an array of them; `-1` (any negative
number), `null` and `[]` all mean **nothing highlighted**. Negative numbers never count from the end
(use the real index of the last row / cell / layer).

**Panel titles** (`table`, `grid`, `tree`, `screen`): plain words (`'call stack'`, `'globals'`)
get small caps (uppercase, spaced out); code-like titles (`'locals of greet()'`, `'x = 5'`,
`'frame · sum_squares'` — anything with brackets, `=`, `_`, `.`, digits…) are shown exactly as
written, in monospace. Force either with `titleCase: 'upper' | 'none'`.
The same rule applies to `cells` labels and `zone` labels (`'list[float]'`, `'.venv/'` stay as written;
`'numbers'` gets small caps); override with `labelCase: 'upper' | 'none'`.

**Text contrast is automatic.** Small floor text (cells indices and labels, file names, disk and arrow
labels, `label` items) painted on top of a raised surface (a slab, a tray, a box) takes an ink that
contrasts with that surface — light slabs stay light in the dark theme. Text on chips, cells and
highlighted stack layers switches to a dark or light ink when the palette's own ink would be faint
(e.g. on `accent`).

### 3.4 Primitive reference

Defaults are shown after `=`. All sizes in grid cells unless noted.

#### `slab` — platform / area with a label on its front face
`w=4 d=3 h=0.5 r=0.28 color='sand' label labelFace='front'|'side'|'top' labelSize=15
labelAlign='start'|'middle' caption` (small uppercase text on the top face)
```js
{ id: 'mem', type: 'slab', at: [0, 0], w: 6, d: 4, label: 'Memory' }
```

#### `box` — a colored block (an object, a value, a stage)
`w=1 d=1 h=1 r=0.1 color='peach' label` (front face) `sub` (right face) `topText` (top face,
mono) `title` (floating text above) `mono labelSize=15`. `label` and `sub` shrink to fit their faces
(like machine labels), so long labels never spill off a narrow box.
```js
{ id: 'obj', type: 'box', at: [3, 1], color: 'mint', label: '42', sub: 'int', title: 'object' }
```

#### `stack` — stacked layers (call stack frames, value stack, a pile)
`layers: [{ label, color?, sub?, highlight? } | 'label']` (bottom → top), `w=2.6 d=1.6 layerH=0.5 gap=0.08
color='peach' title base=true reveal mono labelSize=16 minLayers highlight` (layer index/indices → glowing
outline, and `highlightColor='accent'` fill unless the layer has its own `color`).
Labels are centred on each layer's front face, as large as the layer height allows, and shrink to fit
its width (they may use the whole face width, never below 10.5px); `labelFace: 'upright'` stands them
upright (unskewed) in the middle of the face instead; a layer's `sub` (right face) shrinks to fit the stack's depth `d`, so it stays on narrow stacks. `minLayers` reserves room (for the camera) but the `title` always sits just above the
layers actually drawn.
Layers added between steps (or by a `steps` track) drop in; removed ones fly up and fade.
```js
{ id: 'calls', type: 'stack', at: [6, 2], title: 'call stack',
  layers: [{ label: '<module>' }, { label: 'greet()', color: 'lilac', sub: 'line 3' }] }
```

#### `chip` — small rounded tile with text (tokens, values, packets)
`text` (required) `color='peach' face='top'|'front' size='sm'|'md'|'lg' mono=true w d h title upright`.
Width fits the text automatically. Operators (1–2 characters such as `+`, `*`, `**`, `==`) stand their
text upright on the tile automatically, because skewed they read wrongly (`+` looks like `×`);
`upright: false` turns that off.
`upright: true` makes the chip a **billboard pill**: a keycap that faces the viewer, standing on `at`,
exactly as wide as its text (`w` / `d` are ignored), with a readable ink on every color in both themes.
Pills are drawn right after whatever is behind them — the slab or box they stand on, a panel further
back — and before items in front of them, so a pill in front of a table is never hidden by it (no
`layer` needed) and a pill on a back slab never covers the label of the slab in front.
Use it for results and counters (`'1,000,000 → 20 steps'`, `'fib(3)'`) and for anything that moves
across the floor and must stay legible. `title` floats above the pill.
```js
{ id: 'tok', type: 'chip', at: [1, 4, 0.5], text: '"Hello"', color: 'butter' }
{ id: 'res', type: 'chip', at: [6, 3], text: 'looks: 20', color: 'accent', upright: true, title: 'binary search' }
```

#### `caption` — floating upright text (no tile)
`text` (required) `size=15 weight=750 mono=true color` (palette name → its deep tone) `plate`
(`true` → a bubble-colored backing plate, or a palette name: `'mint'`, `'rose'`…) `offset=[0,0]` (px)
`anchor='middle'|'start'|'end'`. Faces the viewer at `at`, drawn above the scene. For one-line results:
```js
{ id: 'res', type: 'caption', at: [4, 4, 0.6], text: '72 == 72 → found', plate: 'mint' }
{ id: 'note', type: 'caption', at: [0, 5], text: 'skipped', color: 'rose', mono: false }
```

#### `tag` — a Python **name**, pinned in the scene, with a string to its object
`name` (required) `to` (item id, or an anchor such as `{ id: 'nums', cell: 2 }`; when `to` changes —
between steps or via a `steps` track on `to` — the string glides to the new target) `toPoint` ([x,y,z] instead of `to`) `lift=56` (px
height of the pill) `note` (small grey text after the name) `color='accent' stem=true dashed curve=0.35`.
Draw names with `tag` and objects with `box`/`chip`/`cells`: that picture *is* Python's model.
`to` a whole `cells` row (its plain id) ends on the middle of the row's back top edge, clear of the
cell text (aim at `{ id, cell: n }` for one cell).
```js
{ id: 'n-x', type: 'tag', at: [0, 3], name: 'x', to: 'obj' }
```

#### `cells` — a row of cells with indices (lists, strings, tuples, bytecode strips)
`values: (string | { v, color?, index?, dim?, empty? })[]` (required) `size=0.9 cellW` (fixed width; otherwise each
cell fits its text) `gap=0.1 h=0.32 color='paper' highlight` (index or indices → `highlightColor='accent'`) `indices=true` (or an array of custom labels) `negIndices` (a second
row: −n … −1) `boundaries` (indices sit on the edges between cells, 0…n — for slices) `span`
(`{ from, to, label?, color?, level? }` or an array: a bracket above cells `from`…`to−1`, Python-slice
style; `level: 1` stacks a second bracket higher; changing `from` / `to` between steps or with a `tween`
makes the bracket glide) `label` (floor caption) `labelSide='front'|'left'|'back'` (`back`: on the floor
behind the row, far enough back that the raised cells don't hide it)
`labelCase` (see panel titles) `vertical` (the row runs along `y` — a column; indices sit beside it, the
label below its end) `reveal mono=true fontSize=13`.
Span options: `labelSide: 'above' | 'left' | 'right'` (where the span label sits; default above the
middle) and `labelOffset: [dx, dy]` (px) to nudge it clear of neighbours.
Per cell: `dim: true` greys it out; `empty: true` draws a dashed empty slot (spare capacity).
Anchors: `{ id, cell: n }` (top of a cell) and `{ id, edge: k }` — the **boundary** before cell `k`
(0 … n, the gap between cells; fractional values glide), handy for a caret / cursor / slice point:
a `tag` with `to: { id: 's', edge: 2 }` and a `steps` track on `to` slides between boundaries.
A cell holding only 1–2 operator characters (`+`, `**`, `==`…) stands its text upright, like `chip`.
The row runs along `x`, centred on `at`. Floor text in front of it, top to bottom: indices,
negative indices, label.
```js
{ id: 'nums', type: 'cells', at: [4, 4], values: ['3', '1', '4', '1', '5'], highlight: 2, label: 'numbers' }
{ id: 's', type: 'cells', at: [0, 0], values: ['P', 'y', 't', 'h', 'o', 'n'], negIndices: true,
  span: { from: 1, to: 4, label: 's[1:4]' } }
{ id: 'cuts', type: 'cells', at: [0, 3], values: ['a', 'b', 'c', 'd'], boundaries: true, label: 'slice points', labelSide: 'left' }
{ id: 'cap', type: 'cells', at: [0, 6], values: ['7', '9', { v: '', empty: true }, { v: '', empty: true }] }
{ id: 'col', type: 'cells', at: [8, 0], values: ['a', 'b', 'c'], vertical: true, label: 'stack[str]' }
{ id: 'cur', type: 'tag', at: [2, 4], name: 'pos', to: { id: 'cuts', edge: 2 } }
```

#### `table` — key → value rows on an upright panel (dicts, namespaces, frames)
`rows: [k, v][]` (required) `title color='accent'` (header color) `body='paper' w` (auto)
`rowH=0.46 titleH=0.52 highlight` (row index/indices or key) `highlightColor='accent'` (e.g. `'rose'` for an
error, `'mint'` for a hit) `reveal minRows fontSize=12.5 depth=0.24 titleCase`.
Per row: `[k, v, { dim, color }]` or `{ k, v, dim, color }` — `dim: true` fades the row (entries that
don't match), `color` tints it.
Anchor a row with `{ id, row: 1 }` or `{ id, row: 'x' }` (by key): its right edge, or `side: 'left'`, or
`side: 'top' | 'bottom'` (the middle of the row's upper / lower edge). `{ id, side: 'top' | 'bottom' }`
without `row` is the middle of the panel's top / bottom edge.
```js
{ id: 'globals', type: 'table', at: [2, -2], title: 'globals', rows: [['x', '42'], ['name', "'Ada'"]], highlight: 'x' }
{ id: 'd', type: 'table', at: [2, -2], title: 'ages', highlight: 'bob', highlightColor: 'rose',
  rows: [['ada', '36'], ['bob', '?'], ['cy', '41', { dim: true }]] }
```

#### `grid` — a multi-column table on an upright panel (trace tables)
`rows: string[][]` (required) `head: string[]` `title color='accent'` (title bar) `body='paper'`
`w colW` (array of column widths in cells; otherwise auto) `rowH=0.46 headH=0.46 titleH=0.5`
`highlight` (row index/indices) `highlightCol` (column index/indices, a soft band) `mark` (`[[row, col], …]`
outlined cells) `reveal` (rows shown) `minRows fontSize=12.5 depth=0.24 titleCase`.
Anchor a cell with `{ id, row, col }` (`row` alone → right edge of that row).
```js
{ id: 'trace', type: 'grid', at: [0, -2], title: 'trace', head: ['step', 'i', 'total'],
  rows: [['1', '0', '0'], ['2', '1', '1'], ['3', '2', '3']], highlight: 2, mark: [[2, 2]] }
```
Build a trace row by row with a `steps` track on `rows` (or tween `reveal`).

#### `diamond` — a decision gate (if / while)
`text` (required, the condition) `w=2.6` (min width) `h=0.75` (float height) `yes` / `no` (pill labels at
the right / left corners, e.g. `'True'` / `'False'`) `state` (`true` lights `yes`, `false` lights `no`,
omit for undecided) `color='butter' fontSize=13.5 title` (floating text above, e.g. `'while'`). Faces the viewer like `tree`.
Anchors: `{ id, side: 'left' | 'right' | 'top' | 'bottom' }` — route the branches from there
(`left` / `right` sit just outside the `no` / `yes` pills, so branch links never run under them).
```js
{ id: 'gate', type: 'diamond', at: [4, 1], text: 'age >= 18', yes: 'True', no: 'False', state: true }
```

#### `code` — an upright editor panel with highlighted Python
`code: string` or `lines: string[]`, `title='hello.py' highlight` (1-based line or array; `0` = none)
`breakpoints` (line numbers → red dots in the gutter) `marks` (`{ 3: 'run' | 'next' | 'error' }`: green ✓ row,
dashed "about to run" row, red ✕ row) `lineNumbers=true w` (auto) `fontSize=12.5 lineH=0.5 reveal` (lines shown).
Anchor a line with `{ id, line: 2 }` (right edge; `side: 'left'` for the left edge).
```js
{ id: 'editor', type: 'code', at: [2, -2], title: 'loop.py', code: 'for i in range(3):\n    print(i)', highlight: 2 }
{ id: 'dbg', type: 'code', at: [2, -2], code: SRC, breakpoints: [3], marks: { 1: 'run', 2: 'run', 3: 'next' } }
```

#### `screen` — a terminal/monitor showing program output
`lines: string[] typing` (a partial line with a caret, for the `type` track) `title='Terminal'
w=4.2 rows` (auto: lines + 1) `lineH=0.5 fontSize=12 caret=true reveal highlight` (1-based line numbers of
`lines` to tint) `wrap` (long lines wrap at the screen width, at spaces — a word longer than a row is cut
only when it must; without `wrap`, the font shrinks so the longest line fits — a line being typed by a
`type` track counts at its full length, so the size is set before the typing starts) `titleCase`.
With a fixed `rows`, the screen **scrolls**: only the last `rows` display lines show, like a real terminal.
`$ `, `>>> `, `... ` prefixes are colored as prompts; `Traceback…`/`…Error` lines turn red.
```js
{ id: 'term', type: 'screen', at: [9, -1], lines: ['$ python3 hi.py', 'Hi!'] }
{ id: 'log', type: 'screen', at: [9, -1], rows: 4, wrap: true, lines: LOG_LINES, highlight: [3] }
```

#### `tree` — nodes and edges (ASTs, class hierarchies, recursion trees)
`root: { label, color?, id?, dim?, children?: [...] }` (required; `dim: true` fades a node and its edge) `gapX=1.2` (min leaf spacing)
`gapZ=1.15` (level height) `highlight` (node ids or labels) `highlightColor='accent' reveal`
(nodes shown, breadth-first) `title titleCase fontSize=12.5`.
The tree faces the viewer and floats above `at` (its floor shadow). Leaves are packed by width.
A link to the tree's plain id ends at the edge of the node nearest the link's other end (not on the floor).
Anchor a node with `{ id, node: 'nodeId' }`, by label, or by child-index path (`'0'`, `'1.0'`, `'root'`).
```js
{ id: 'ast', type: 'tree', at: [4, 0], title: 'syntax tree',
  root: { label: 'BinOp +', children: [{ label: '1', color: 'mint' }, { label: '2', color: 'mint' }] } }
```

#### `machine` (aliases `cpu`, `pvm`) — the interpreter / an engine block
`w=3.2 d=3.2 h=0.7 color='sand' label` (front face) `chipLabel='PVM'` (on the dark chip)
`chipColor='dark' busy` (spinning ring + blinking LED) `sub` (small top-face caption) `labelSize=18`
(the label shrinks to fit between the left edge and the LED on narrow machines). A `chipLabel` of 1–2
characters or a symbol (`'✓'`, `'⇄'`, `'#'`) stands upright and large on the chip; words lie on its top.
```js
{ id: 'cpython', type: 'machine', at: [4, 1], label: 'CPython', chipLabel: 'PVM', busy: true }
```

#### `file` (alias `document`) — a standing document (.py, .pyc, .txt, .csv …)
`name='hello.py' kind` (badge; default from the extension: `py` blue, `pyc` lilac, others grey)
`label` (floor text; default name) `labelColor` (palette name → its deep tone, or `#hex`; default: an ink
that contrasts with the floor or the slab the file stands on) `text` (up to 7 tiny lines drawn on the
page) `w=1.35 h=1.75 color='paper'`. When another file stands beside it in the same row (same `y` and
`z`) closer than its floor name is long, the name shrinks (down to 10.5px) and, if still too long, ends
in `…` — give files ~2 cells per 10 characters of name to keep names whole.
```js
{ id: 'data', type: 'file', at: [0, 2], name: 'scores.csv', text: ['name,score', 'ada,9'] }
```

#### `disk` (alias `db`) — a cylinder (storage, a database)
`r=0.75 h=1.2 platters=3 color='gray' label busy`

#### `zone` — a flat outlined area on the floor (grouping: "my-project/", "heap")
`w=6 d=4 r=0.4 color='accent' label labelCase fontSize=12.5 dashed=true fill=0.12`.
In the dark theme a zone is tinted with its color's mid tone (pale tints read as dark smudges on the dark
floor) and its outline and label are lightened to a readable contrast.

#### `arrow` — a flat arrow on the floor between two points
`from`, `to` (required): `[x,y,z?]` points or anchors (`{ id, cell: 0 }` …) `color='accent' width=0.24 head=0.5 dashed label`

#### `label` — text painted on the floor (or floating)
`text` (required) `face='top'|'top-y'|'front'|'side'|'screen'` (`screen` = not skewed)
`size=14 weight=700 anchor='start'|'middle'|'end' upper mono color`

#### `bubble` (alias `callout`) — speech bubble with a leader line to a point
`text` (required; `\n` for 2 lines) `offset=[0,-80]` (px from the anchor to the bubble centre)
`tone='light'|'accent'|'dark' size=15` (`dark` gets a lighter plate and a light rim on the dark stage).
`at` is the point the leader touches — usually the top of an item (its `z` = the item's height). Or give
`to` — an item id or anchor (`{ id: 'code', line: 3 }`) — and the leader follows it (gliding when it
changes); the camera frames the bubble where `to` puts it (its `offset` included).
```js
{ id: 'b1', type: 'bubble', at: [0, 2, 1.8], text: 'new objects land here', offset: [-60, -70] }
```

### 3.5 Links

```js
links: [
  { id: 'l1', from: 'src', to: 'cpython', kind: 'flow', label: 'reads' },
  { id: 'l2', from: 'cpython', to: 'term', kind: 'pipe', route: 'xy', arrow: true },
]
```

| field   | values                                                                             |
| ------- | ---------------------------------------------------------------------------------- |
| `from`/`to` | item ids, `[x, y, z]` points, or **anchors** (below). Item ends are clipped at the items' footprints. |
| `via`   | `[[x, y, z?], …]` waypoints: the link runs through them (overrides `route`)          |
| `kind`  | `line` (default) · `dashed` (marching dashes) · `flow` (dots moving along) · `pipe` (thick orange wire with flowing light) |
| `route` | `direct` (default, straight) · `xy` (along x, then y) · `yx` (along y, then x) — L-shaped routes look tidier in iso |
| `arrow` | `true` → arrowhead at `to`                                                          |
| `label` | text above the middle of the link — unless that spot covers an item (the two it connects included) or, for a link drawn under the items, a part of the link that is hidden; then it goes to the clearest visible spot along the link (above or below it), or beside a link too short to carry it |
| `labelAt` | 0…1: pin the label to that point along the link (0 = `from`, 1 = `to`), above it |
| `labelOffset` | `[dx, dy]` px: nudge the label from wherever it was placed |
| `layer` | painting layer (default −1.5: under the items; links with an anchored end: 5). A link floating between raised items (`z` high) that the items would hide can go above them with `layer: 1` |
| `z`     | height above the floor (default 0.18)                                               |
| `color` | palette name for `line`/`dashed`/`flow` (the arrowhead takes the same color)         |
| `drop`  | with `via`: the link comes **straight down** onto the top of its target instead of ending in the air. Automatic when the last waypoint is well above the target item (`drop: false` turns it off); `drop: true` forces it (also for anchors) |

Give links an `id` when they persist across steps so they fade smoothly. A link `id` is also a
**timeline target**: `steps` / `set` / `tween` tracks change its `label`, `kind`, `color` and `opacity`,
and `show` / `hide` / `visible` work too — e.g. a lookup link going gray → accent → rose:
```js
links: [{ id: 'look', from: 'key', to: { id: 'tbl', row: 'bob' }, arrow: true, label: 'lookup' }],
timeline: [
  { target: 'look', do: 'steps', prop: 'color', values: ['gray', 'accent', 'rose'], at: 0, dur: 3000 },
  { target: 'look', do: 'set', prop: 'label', value: 'KeyError', at: 2000 },
],
``` A link fades out with its
ends: when an item it touches is hidden (`hide`, before its `show`, removed) the link goes with it.
The camera frames links too — route corners, `via` waypoints and labels stay in view.

**Anchors — pointing at part of an item.** Anywhere an item id is accepted by `links`, `arrow`,
`tag.to` and `bubble.to`, you can pass `{ id, … }` to target a sub-part:

| primitive | anchor                                   | point                                         |
| --------- | ---------------------------------------- | --------------------------------------------- |
| `cells`   | `{ id, cell: n }` (negative = from end)  | top of that cell                              |
| `cells`   | `{ id, edge: k }` (0 … n)                | top of the boundary before cell `k`           |
| `code`    | `{ id, line: n, side?: 'left' }`         | right (or left) edge of that line             |
| `table`   | `{ id, row: n \| 'key', side? }`         | right (or left / top / bottom) edge of that row |
| `grid`    | `{ id, row?, col?, side? }`              | centre of a cell / edge of a row              |
| `stack`   | `{ id, layer: n }` (negative = from top) | right end of that layer's front face; `n` ≥ the number of layers is where the next layer will be (not clamped) |
| `tree`    | `{ id, node: 'id' \| 'label' \| '1.0' }` | top of that node                              |
| `diamond` | `{ id, side: 'left'\|'right'\|'top'\|'bottom' }` | that corner (outside the yes / no pill) |
| any       | `{ id, …, offset: [dx, dy, dz] }`        | the point above, shifted (world cells)        |

```js
links: [{ id: 'l', from: { id: 'editor', line: 2 }, to: { id: 'nums', cell: 0 }, arrow: true, via: [[3, 1]] }],
items: [{ id: 'n-i', type: 'tag', at: [0, 3], name: 'i', to: { id: 'nums', cell: 0 } }],
timeline: [{ target: 'n-i', do: 'steps', prop: 'to', values: [0, 1, 2].map((c) => ({ id: 'nums', cell: c })), at: 300, dur: 3000 }],
```
Links with an anchored end are drawn above items (they usually attach to a raised face); the text of
any item such a link runs over (cell values, table rows, file names…) is drawn again on top of it, so
the line passes under the text instead of crossing it out.
When an anchor changes (between steps, or a `steps` / `tween` track on `to` / `from`), tags, bubbles
and links glide between the two **points** — e.g. a tag moving from `{ id, cell: 0 }` to
`{ id, cell: 3 }` slides along the row.

### 3.6 Focus

`focus: ['a', 'b']` — those items get a pulsing glow ring and stay bright; every other item
(and links not touching a focused item) dims to 50%. Bubbles are never dimmed. Use focus on
**every step** to tell the eye where to look. Omit it to show everything evenly (good for recaps).

### 3.7 Timeline — the looping animation inside a step

```js
timeline: {
  duration: 5000,        // loop length in ms (default: last track end + 1400)
  loop: true,            // default true
  tracks: [
    { target: 'tok', do: 'move', path: [[0, 4, 0.5], [4, 4, 0.5]], at: 0, dur: 1200 },
    { target: 'tok', do: 'hide', at: 1200 },
    { target: 'editor', do: 'steps', prop: 'highlight', values: [1, 2, 3], at: 0, dur: 3000 },
    { target: 'term', do: 'type', text: 'Hello, world!', at: 1500, dur: 1000 },
  ],
}
```
(`timeline: [ …tracks ]` is accepted as a shorthand.)

Every track: `target` (item id or link id), `do`, `at` (start, ms from step start), `dur` (ms),
`ease` (`'inOut'` default · `'out'` · `'in'` · `'linear'`).

| `do`    | fields                                   | effect                                                    |
| ------- | ---------------------------------------- | --------------------------------------------------------- |
| `move`  | `path: [[x,y,z] \| anchor \| 'id', …]`   | moves the item along the points (sets `at`); anchors resolve to their points, so a chip flies to an exact cell / row / layer / line — resolved against the target **as the timeline has it at that moment** (a stack grown by a `steps` track on `layers`, a row added…), not as it is declared |
| `tween` | `prop`, `to`, `from?`                    | animates any numeric / `#hex` / `[x,y,z]` / `color` prop (`h`, `w`, `reveal`, `opacity`, `at` …) |
| `steps` | `prop`, `values: []`                     | sets the prop to each value in turn, evenly over `dur`. Arrays/objects (stack `layers`, table `rows`, screen `lines`) blend so additions animate. Palette names work for `color` |
| `set`   | `prop`, `value`                          | sets the prop once, at `at` ("change later"); before that the item shows its own value |
| `count` | `to`, `from=0`, `prop='text'`, `format='{n}'`, `decimals=0` | counts a number into a text prop (e.g. a chip); `'{n:,}'` adds thousands separators (`1,000,000`) |
| `type`  | `text`, `prop='typing'`                  | typewriter: reveals the text letter by letter (use on `screen`) |
| `show`  | —                                        | fades in; the item is **hidden until `at`**. Independent of `opacity`: an item with `opacity: 0` appears at full opacity (any other `opacity` is kept) |
| `hide`  | —                                        | fades out                                                 |
| `visible` | `ranges: [[t0, t1], …]`, `fade=200`    | visible only inside the ranges (no `at` / `dur` needed). Replaces show / move / hide triples for repeated trips |
| `pulse` | —                                        | quick bounce + ring (attention)                           |
| `blink` | `times=3`                                | flashes on/off                                            |

Rules of the timeline:
* Tracks are pure functions of time, so the loop always restarts cleanly.
* For one item + prop, the track with the latest `at` that has started wins; before the first
  track starts, the prop holds that track's **start** value (e.g. `path[0]`, `from`, `values[0]`,
  hidden for `show`). Sequence several `move` tracks to make multi-leg journeys.
* Exception — "change later": a `set` track, or a `steps` track with a **single** value, leaves
  the item's own prop in place until it starts. So `{ id: 'x', type: 'chip', text: '3' }` +
  `{ target: 'x', do: 'set', prop: 'text', value: '4', at: 2000 }` shows `3`, then `4`.
  (A multi-value `steps` track shows `values[0]` from t = 0; put the *final* state in the item's
  own props if you like — that is what reduced-motion readers see first on step entry.)
* The camera frames items where they are at the start and the end of the loop (not along their
  `move` paths), plus a little padding when something travels.
* `reveal` (cells, table, stack, code, screen, tree) shows the first *n* parts — tween it
  `from: 0, to: n` with `ease: 'linear'` to build things up piece by piece.
* Keep loops **3–8 s**, leave ~1–1.5 s of rest at the end so the final state can be read.
* Readers can press **Space** to pause. With `prefers-reduced-motion`, the timeline is frozen at
  its final state and step changes are instant — make sure the **final state tells the story**.

### 3.8 Recipes

* **Names → objects:** `box`/`chip` for objects, `tag` with `to:` for each name. Rebinding a
  name = change the tag's `to` in the next step (the string re-routes smoothly).
* **A list:** `cells` with `label: 'numbers'`, a `tag` pointing to it; `append` = add a value in
  the next step (it drops in).
* **Executing code line by line:** `code` panel + `steps` track on `highlight`, synced with
  `steps` tracks on the things that change (see step 6 of the sample: `RUN.map(...)`).
* **Function calls:** `stack` of frames (`layers`), each frame's locals in a `table`.
* **Output:** `screen` + `steps` on `lines`, or `type` for a typewriter.
* **Data moving:** a `chip` + `move` along a `flow`/`pipe` link, `show` at start, `hide` at the end.
* **Indexing / slicing:** `cells` with `negIndices`, `boundaries` and a `span` bracket; a `tag`
  whose `to` steps through `{ id, cell: n }` anchors glides from cell to cell.
* **Trace tables:** a `grid` with `head` and a `steps` track on `rows` (one row per iteration).
* **if / while:** a `diamond` gate with `yes`/`no`, `set` its `state` when the condition is evaluated;
  links from `{ id: 'gate', side: 'right' }` / `'left'` to the branches.
* **Debugging:** `code` with `breakpoints` and `marks` (`run` lines so far, `next` line, `error` line).
* **Flying to an exact place:** `move` paths and `tween` / `set` / `steps` on `at` accept anchors:
  `{ target: 'v', do: 'move', path: ['v0', { id: 'nums', cell: 3 }], at: 0, dur: 800 }` lands the chip on
  cell 3; add `offset: [0, 0, 0.2]` to hover above it.
* **Repeated trips:** `visible: [[0, 1200], [2000, 3200]]` on the packet + one `move` per trip.
* **A probe walking a list (linear / binary search, dict lookup):** the `walk` helper builds the tracks.
  ```js
  import { walk } from '../../scene/recipes.js';   // plain JS: fine in a chapter file
  items: [{ id: 'probe', type: 'chip', at: [0, 0], text: 'x == 7?', upright: true, color: 'paper', size: 'sm', opacity: 0 }, …],
  timeline: [...walk('probe', [0, 1, 2].map((c) => ({ id: 'nums', cell: c, offset: [0, 0, 0.1] })),
    { hits: [false, false, true], at: 300, hop: 450, pause: 600 })],
  ```
  Options: `at`, `hop` (travel ms), `pause` (ms at each stop), `hits` (`true` → `hit` color, default
  `'mint'`; `false` → `miss`, default `'rose'`; `null` → unchanged), `travel` (color while moving), `texts`
  (the pill's text at each stop), `show` (fade in at the start, default true). It returns an array of
  ordinary tracks.
* **One-line results:** a `caption` with a `plate` (`'72 == 72 → found'`), or an upright `chip`.

---

## 4. Tone & style

* Audience: beginners (the MOOC.fi Python course). Friendly, precise, no jargon without a definition.
* **One idea per step.** If you need "also", make a new step.
* **4–8 steps per lesson**, 6–7 is typical. 6–10 minutes.
* Body: **1–3 short paragraphs** (≤ 45 words each). Bold the 1–3 key terms of the step.
  Put code in blocks, not in long body text.
* **The scene must change on every step** — something moves, appears, or is highlighted.
  Every step should have a small looping timeline.
* Use the same item ids across steps so objects glide rather than pop.
* Show real, runnable Python and real output. Prefer Python 3.12 behaviour; when simplifying
  (e.g. bytecode listings), say so.
* Titles: sentence case, ≤ 40 chars, state the idea ("Assignment binds a name", not "Assignment").
* `short` labels: one or two words.
* Content is adapted from [MOOC.fi programming-26](https://github.com/rage/programming-26)
  (CC BY-NC-SA 4.0): rewrite in your own words, keep their examples' spirit, don't paste text.
* Add new terms to `src/reference/glossary.js` with `lesson: '<your-lesson-id>'` and `step: n` (the step that
  teaches it). `npm run check` verifies the links.

---

## 5. Self-verification checklist

Before you report a lesson as done:

1. `npm run check` → **no errors**; fix warnings unless you have a reason.
2. `npm run build` → passes.
3. `npm run dev`, open `http://localhost:5173/#/<lesson-id>/1`.
4. Step through **every step** with → (and back with ←): items glide, nothing pops
   unexpectedly, no text overlaps another item, bubbles don't cover the focused thing.
5. Watch each step's loop at least once; it restarts cleanly.
6. Toggle the **dark theme** (moon button) and check again.
7. Take a screenshot of each step (light theme at least) and look at them side by side.
8. Check the step card: no block overflows awkwardly, code blocks are short (≤ 10 lines).
9. Browser console has no errors (`[scene] …` warnings point to unknown types or bad ids).

---

## 6. Engine internals (for maintainers)

```
src/scene/
  iso.js          projection P(x,y,z), rounded footprints, prism extrusion, face text matrices
  palette.js      named colors for both themes + stage colors
  schema.js       plain-data API description (validator + docs)
  engine.js       normalize → interp (deep tween) → timeline (pure fn of t) → camera fit
  Scene.jsx       <Scene scene sceneKey theme paused/>: rAF loop, depth sort, links, overlays
                  (a new scene starts its transition in the render that brings it; the wrapper
                  carries data-scene / data-settled — scripts/check-stage.mjs relies on them)
  primitives/     solids.jsx · panels.jsx · marks.jsx · common.jsx · index.js (registry)
  recipes.js      timeline helpers for authors (walk) — plain JS, importable from chapter files
```

A primitive is `{ defaults, bounds(p) → [x0,y0,z0,x1,y1,z1], render(p, ctx) → SVG,
overlay?(p, ctx), screenBox?(p), anchor?(p, ref) → [x,y,z], layer?, noRing?, fitByScreen?,
ringFoot?(p), footPoly?(p), aim?(p), anchoredBox?(p, anchor), labelAvoid?(p), upright?(p), inkOnBody? }`.
`aim` is where a tag / bubble aimed at the plain id ends; `anchoredBox` the screen box of an item
placed relative to another (bubbles with `to`, for the camera); `labelAvoid` the boxes link labels
keep clear of (instead of the item's silhouette); `upright(p)` marks a billboard drawn after what is
behind it; `inkOnBody` items keep their fill visible under their text when dimmed. `fitByScreen` makes the camera use `screenBox` instead of `bounds`
(viewer-facing panels); `ringFoot` / `footPoly` give the focus-ring and link-clipping footprints.
`ctx.anchor(ref)` resolves ids / points / anchors (`ctx.aim(ref)` likewise, honouring `aim`); `ctx.floorInk(x, y, z, selfId)` is the ink for flat
text at a world point (contrasting with the surface under it); `inkOn(fill, ink)` in palette.js picks a
readable ink for text on a fill; `ctx.glide(key, target, pt)` eases a point
when its target changes. To add one: implement it, register it in
`primitives/index.js`, describe its props in `schema.js`, and document it here.
