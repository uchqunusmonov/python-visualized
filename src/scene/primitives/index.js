import { slab, box, stack, chip, cells, machine, disk, zone } from './solids.jsx';
import { table, code, screen, file, tree, grid, diamond } from './panels.jsx';
import { tag, arrow, label, bubble, caption } from './marks.jsx';
import { PRIMITIVES as SCHEMA, ALIASES } from '../schema.js';

export const REGISTRY = { slab, box, stack, chip, cells, machine, disk, zone, table, code, screen, file, tree, grid, diamond, tag, arrow, label, bubble, caption };

export function resolveType(type) {
  return ALIASES[type] || type;
}

if (import.meta.env?.DEV) {
  for (const k of Object.keys(SCHEMA)) if (!REGISTRY[k]) console.warn(`[scene] schema lists "${k}" but no primitive renders it`);
  for (const k of Object.keys(REGISTRY)) if (!SCHEMA[k]) console.warn(`[scene] primitive "${k}" is missing from schema.js`);
}
