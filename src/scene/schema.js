// Plain-data description of the scene API. Used by the content validator
// (scripts/check-content.mjs) and kept in sync with src/scene/primitives/*.
// No JSX here so Node can import it directly.

/** Props every scene item accepts. */
export const COMMON_PROPS = ['id', 'type', 'at', 'color', 'opacity', 'layer', 'dim', 'visible'];

/** Primitive name → { required, props } (props = optional, besides COMMON_PROPS). */
export const PRIMITIVES = {
  slab: { required: [], props: ['w', 'd', 'h', 'r', 'label', 'labelFace', 'labelSize', 'labelAlign', 'caption'] },
  box: { required: [], props: ['w', 'd', 'h', 'r', 'label', 'sub', 'title', 'topText', 'labelSize', 'mono'] },
  stack: { required: ['layers'], props: ['w', 'd', 'layerH', 'gap', 'title', 'base', 'reveal', 'labelSize', 'labelFace', 'mono', 'minLayers', 'highlight', 'highlightColor'] },
  chip: { required: ['text'], props: ['face', 'size', 'w', 'd', 'h', 'mono', 'title', 'upright'] },
  caption: { required: ['text'], props: ['size', 'weight', 'mono', 'plate', 'offset', 'anchor'] },
  tag: { required: ['name'], props: ['to', 'toPoint', 'lift', 'note', 'mono', 'stem', 'dashed', 'curve'] },
  cells: { required: ['values'], props: ['size', 'cellW', 'gap', 'h', 'highlight', 'highlightColor', 'indices', 'negIndices', 'boundaries', 'span', 'label', 'labelSide', 'labelCase', 'vertical', 'reveal', 'mono', 'fontSize'] },
  table: { required: ['rows'], props: ['title', 'titleCase', 'w', 'rowH', 'titleH', 'depth', 'body', 'highlight', 'highlightColor', 'reveal', 'fontSize', 'minRows'] },
  grid: { required: ['rows'], props: ['head', 'title', 'titleCase', 'w', 'colW', 'rowH', 'headH', 'titleH', 'depth', 'body', 'highlight', 'highlightCol', 'mark', 'reveal', 'fontSize', 'minRows'] },
  diamond: { required: ['text'], props: ['w', 'h', 'yes', 'no', 'state', 'fontSize', 'title'] },
  code: { required: [], props: ['code', 'lines', 'title', 'highlight', 'breakpoints', 'marks', 'lineNumbers', 'w', 'fontSize', 'lineH', 'titleH', 'depth', 'reveal'] },
  screen: { required: [], props: ['lines', 'typing', 'title', 'titleCase', 'w', 'rows', 'lineH', 'fontSize', 'depth', 'caret', 'reveal', 'highlight', 'wrap'] },
  tree: { required: ['root'], props: ['gapX', 'gapZ', 'highlight', 'highlightColor', 'reveal', 'title', 'titleCase', 'fontSize'] },
  machine: { required: [], props: ['w', 'd', 'h', 'label', 'sub', 'chipLabel', 'chipColor', 'busy', 'labelSize'] },
  disk: { required: [], props: ['r', 'h', 'platters', 'label', 'busy'] },
  file: { required: [], props: ['name', 'kind', 'label', 'labelColor', 'text', 'w', 'h', 'depth'] },
  arrow: { required: ['from', 'to'], props: ['width', 'head', 'dashed', 'label'] },
  label: { required: ['text'], props: ['face', 'size', 'weight', 'anchor', 'upper', 'mono'] },
  bubble: { required: ['text'], props: ['to', 'offset', 'tone', 'size'] },
  zone: { required: [], props: ['w', 'd', 'r', 'label', 'labelCase', 'fontSize', 'dashed', 'fill'] },
};

/** Aliases accepted in `type` (resolved before rendering). */
export const ALIASES = { cpu: 'machine', pvm: 'machine', document: 'file', name: 'tag', callout: 'bubble', db: 'disk' };

export const LINK_KINDS = ['line', 'dashed', 'flow', 'pipe'];
export const LINK_PROPS = ['id', 'from', 'to', 'kind', 'route', 'via', 'drop', 'label', 'labelAt', 'labelOffset', 'z', 'arrow', 'color', 'opacity', 'visible', 'layer'];

/** Sub-part keys an anchor reference may use: { id, cell | line | layer | node | row | col | side }. */
export const ANCHOR_KEYS = ['id', 'cell', 'edge', 'line', 'layer', 'node', 'row', 'col', 'side', 'offset'];

/** Timeline track operations. */
export const TRACK_OPS = {
  move: { required: ['path'], note: 'move the item through world points; sets `at`' },
  tween: { required: ['prop', 'to'], note: 'animate a numeric / color / [x,y,z] prop from `from` (default: its value) to `to`' },
  steps: { required: ['prop', 'values'], note: 'set a prop to each value in turn, evenly over dur' },
  set: { required: ['prop', 'value'], note: 'set a prop to one value at `at`; before that the item keeps its own value' },
  count: { required: ['to'], note: 'count a number up/down into a text prop (default prop: text)' },
  type: { required: ['text'], note: 'typewriter: reveal `text` one character at a time (default prop: typing)' },
  show: { required: [], note: 'fade in (opacity 0 → 1); the item is hidden before `at`' },
  hide: { required: [], note: 'fade out (opacity 1 → 0)' },
  pulse: { required: [], note: 'a quick bounce + ring, for attention' },
  blink: { required: [], note: 'flash the item on and off `times` times' },
  visible: { required: ['ranges'], note: 'visible only during the [start, end] ms ranges (fades `fade` ms); replaces show/hide pairs' },
};

export const PALETTE = ['sand', 'paper', 'accent', 'peach', 'butter', 'mint', 'sky', 'lilac', 'rose', 'gray', 'dark'];
