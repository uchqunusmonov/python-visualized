// Plain-data description of the lesson content model (used by the validator and docs).

/** Step kinds → badge label. */
export const KINDS = {
  concept: 'Concept',
  how: 'How it works',
  example: 'Example',
  problem: 'Problem',
  depth: 'In depth',
  tradeoff: 'Trade-off',
  try: 'Try it',
  recap: 'Recap',
};

/** Block type → required fields (others are optional, see docs/AUTHORING.md). */
export const BLOCKS = {
  callout: { required: ['text'], optional: ['tone', 'title'] },
  table: { required: ['rows'], optional: ['head'] },
  sequence: { required: ['items'], optional: [] },
  code: { required: ['code'], optional: ['highlight', 'dim', 'title', 'runnable'] },
  compare: { required: ['left', 'right'], optional: [] },
  checklist: { required: ['items'], optional: [] },
  number: { required: ['value', 'caption'], optional: [] },
  formula: { required: ['text'], optional: [] },
  output: { required: ['text'], optional: ['label'] },
  terminal: { required: ['lines'], optional: ['title'] },
};

export const CALLOUT_TONES = ['info', 'warn', 'tip'];
