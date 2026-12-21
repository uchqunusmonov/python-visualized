#!/usr/bin/env node
// Content validator: `npm run check`
// Imports every chapter and checks the lesson schema, block types, scene primitives,
// links, focus ids and timeline tracks. Exits with code 1 if anything is wrong.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { CHAPTERS } from '../src/content/index.js';
import { KINDS, BLOCKS, CALLOUT_TONES } from '../src/content/schema.js';
import { GLOSSARY } from '../src/reference/glossary.js';
import { PRIMITIVES, ALIASES, COMMON_PROPS, LINK_KINDS, LINK_PROPS, TRACK_OPS, PALETTE, ANCHOR_KEYS } from '../src/scene/schema.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const iconSrc = readFileSync(join(root, 'src/components/Icon.jsx'), 'utf8');
const ICONS = new Set([...iconSrc.matchAll(/^\s+'?([a-z-]+)'?: '/gm)].map((m) => m[1]));
const RESERVED = new Set(['playground', 'reference']);

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const isPoint = (v) => Array.isArray(v) && v.length >= 2 && v.length <= 3 && v.every((n) => typeof n === 'number' && isFinite(n));

const chapterIds = new Set();
const numbers = new Set();
const lessonIds = new Set();
let lessonCount = 0;

for (const ch of CHAPTERS) {
  const w = `chapter ${ch?.id ?? '?'}`;
  if (!isStr(ch.id)) err(w, 'missing id');
  if (chapterIds.has(ch.id)) err(w, 'duplicate chapter id');
  chapterIds.add(ch.id);
  if (typeof ch.number !== 'number') err(w, 'number must be a number');
  if (numbers.has(ch.number)) err(w, `duplicate chapter number ${ch.number}`);
  numbers.add(ch.number);
  if (!isStr(ch.title)) err(w, 'missing title');
  if (!ICONS.has(ch.icon)) err(w, `unknown icon "${ch.icon}" (see src/components/Icon.jsx)`);
  if (!isStr(ch.summary)) warn(w, 'missing summary (shown on the home page)');
  if (!Array.isArray(ch.lessons)) { err(w, 'lessons must be an array'); continue; }

  for (const lesson of ch.lessons) {
    lessonCount++;
    const lw = `${w} › lesson ${lesson?.id ?? '?'}`;
    if (!isStr(lesson.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(lesson.id)) err(lw, 'id must be kebab-case (a-z, 0-9, -)');
    if (lessonIds.has(lesson.id)) err(lw, 'duplicate lesson id (ids are global across chapters)');
    if (RESERVED.has(lesson.id)) err(lw, `"${lesson.id}" is a reserved route`);
    lessonIds.add(lesson.id);
    if (!isStr(lesson.title)) err(lw, 'missing title');
    if (!isStr(lesson.summary)) err(lw, 'missing summary');
    if (typeof lesson.minutes !== 'number') err(lw, 'minutes must be a number');
    if (!Array.isArray(lesson.learn) || !lesson.learn.every(isStr)) err(lw, 'learn must be an array of strings');
    else if (lesson.learn.length < 3 || lesson.learn.length > 5) warn(lw, `learn has ${lesson.learn.length} items (aim for 4)`);
    if (!Array.isArray(lesson.steps) || !lesson.steps.length) { err(lw, 'steps must be a non-empty array'); continue; }
    if (lesson.steps.length < 4 || lesson.steps.length > 8) warn(lw, `${lesson.steps.length} steps (aim for 4–8)`);

    const ticked = new Set();
    lesson.steps.forEach((step, si) => {
      const sw = `${lw} › step ${si + 1}`;
      if (!isStr(step.short)) err(sw, 'missing short (stepper label)');
      else if (step.short.length > 16) warn(sw, `short "${step.short}" is long (keep it under ~14 chars)`);
      if (!KINDS[step.kind]) err(sw, `kind "${step.kind}" must be one of ${Object.keys(KINDS).join(', ')}`);
      if (!isStr(step.title)) err(sw, 'missing title');
      if (!Array.isArray(step.body) || !step.body.every((p) => typeof p === 'string')) err(sw, 'body must be an array of strings');
      else if (step.body.length > 4) warn(sw, `body has ${step.body.length} paragraphs (keep it short: 1–3)`);
      if (step.learn !== undefined) {
        for (const k of [].concat(step.learn)) {
          if (!Number.isInteger(k) || k < 0 || k >= (lesson.learn?.length ?? 0)) err(sw, `learn index ${k} out of range`);
          ticked.add(k);
        }
      }
      checkBlocks(sw, step.blocks);
      if (!step.scene) err(sw, 'missing scene (every step needs a picture)');
      else checkScene(sw, step.scene);
    });
    (lesson.learn || []).forEach((_, i) => ticked.has(i) || warn(lw, `learn item ${i} is never ticked by a step (add learn: ${i} to a step)`));
  }
}

function checkBlocks(sw, blocks) {
  if (blocks === undefined) return;
  if (!Array.isArray(blocks)) return err(sw, 'blocks must be an array');
  blocks.forEach((b, i) => {
    const bw = `${sw} › block ${i + 1} (${b?.type})`;
    const spec = BLOCKS[b?.type];
    if (!spec) return err(bw, `unknown block type; use one of ${Object.keys(BLOCKS).join(', ')}`);
    for (const r of spec.required) if (b[r] === undefined) err(bw, `missing "${r}"`);
    for (const k of Object.keys(b)) if (k !== 'type' && !spec.required.includes(k) && !spec.optional.includes(k)) warn(bw, `unknown field "${k}"`);
    if (b.type === 'callout' && b.tone && !CALLOUT_TONES.includes(b.tone)) err(bw, `tone must be ${CALLOUT_TONES.join(' | ')}`);
    if (b.type === 'table' && Array.isArray(b.rows) && b.head && b.rows.some((r) => r.length !== b.head.length)) err(bw, 'every row needs as many cells as head');
    if (['sequence', 'checklist'].includes(b.type) && !Array.isArray(b.items)) err(bw, 'items must be an array');
    if (b.type === 'compare') for (const s of ['left', 'right']) if (!b[s]?.title || !Array.isArray(b[s]?.items)) err(bw, `${s} needs { title, items: [] }`);
  });
}

function checkScene(sw, scene) {
  const ids = new Set();
  const isAnchor = (v) => v && typeof v === 'object' && !Array.isArray(v);
  /** 'id' | [x,y,z] | { id, cell|line|layer|node|row|col|side } → error text or null */
  const badRef = (v, points = true) => {
    if (typeof v === 'string') return ids.has(v) ? null : `"${v}" is not an item id`;
    if (Array.isArray(v)) return points && isPoint(v) ? null : `${JSON.stringify(v)} is not a point`;
    if (isAnchor(v)) {
      if (!ids.has(v.id)) return `anchor id "${v.id}" is not an item id`;
      const extra = Object.keys(v).filter((k) => !ANCHOR_KEYS.includes(k));
      return extra.length ? `anchor has unknown key(s) ${extra.join(', ')} (use ${ANCHOR_KEYS.join(', ')})` : null;
    }
    return `${JSON.stringify(v)} is not an item id, point or anchor`;
  };
  const items = scene.items || [];
  if (!Array.isArray(items) || !items.length) err(sw, 'scene.items must be a non-empty array');
  for (const k of Object.keys(scene)) if (!['items', 'links', 'focus', 'timeline', 'camera', 'alt'].includes(k)) warn(sw, `unknown scene field "${k}"`);
  items.forEach((it, i) => {
    const type = ALIASES[it.type] || it.type;
    const iw = `${sw} › item ${it.id ?? i} (${it.type})`;
    if (!isStr(it.id)) err(iw, 'every item needs an id (ids let items animate between steps)');
    if (ids.has(it.id)) err(iw, 'duplicate id in this scene');
    ids.add(it.id);
    const spec = PRIMITIVES[type];
    if (!spec) return err(iw, `unknown primitive; use one of ${Object.keys(PRIMITIVES).join(', ')}`);
    for (const r of spec.required) if (it[r] === undefined) err(iw, `missing "${r}"`);
    for (const k of Object.keys(it)) if (!COMMON_PROPS.includes(k) && !spec.props.includes(k) && !spec.required.includes(k)) warn(iw, `unknown prop "${k}"`);
    if (it.at !== undefined && !isPoint(it.at)) err(iw, 'at must be [x, y] or [x, y, z]');
    if (type !== 'arrow' && it.at === undefined && !(type === 'bubble' && it.to !== undefined)) warn(iw, 'no "at" — it will sit at the origin');
    if (type === 'arrow') for (const k of ['from', 'to']) if (!isPoint(it[k]) && !isAnchor(it[k])) err(iw, `${k} must be a point [x, y, z?] or an anchor { id, … }`);
    if (typeof it.color === 'string' && it.color[0] !== '#' && !PALETTE.includes(it.color)) err(iw, `color "${it.color}" is not in the palette (${PALETTE.join(', ')})`);
    if (it.visible !== undefined && !(Array.isArray(it.visible) && it.visible.every((r) => Array.isArray(r) && r.length === 2 && r[0] < r[1]))) err(iw, 'visible must be [[start, end], …] in ms');
  });
  (scene.links || []).forEach((l, i) => {
    const lw = `${sw} › link ${l.id ?? i}`;
    for (const end of ['from', 'to']) {
      const bad = badRef(l[end]);
      if (bad) err(lw, `${end}: ${bad}`);
    }
    if (l.via !== undefined && !(Array.isArray(l.via) && l.via.every(isPoint))) err(lw, 'via must be a list of points [[x, y, z?], …]');
    if (l.kind && !LINK_KINDS.includes(l.kind)) err(lw, `kind must be one of ${LINK_KINDS.join(', ')}`);
    if (l.route && !['direct', 'xy', 'yx'].includes(l.route)) err(lw, 'route must be direct | xy | yx');
    for (const k of Object.keys(l)) if (!LINK_PROPS.includes(k)) warn(lw, `unknown prop "${k}"`);
    if (l.id) ids.add(l.id);
  });
  for (const f of scene.focus || []) if (!ids.has(f)) err(sw, `focus id "${f}" is not in the scene`);
  for (const it of items) {
    const type = ALIASES[it.type] || it.type;
    if ((type === 'tag' || type === 'bubble') && it.to !== undefined) {
      const bad = badRef(it.to, false);
      if (bad) err(sw, `${type} ${it.id} → to: ${bad}`);
    }
    if (type === 'arrow') for (const k of ['from', 'to']) if (isAnchor(it[k])) { const bad = badRef(it[k]); if (bad) err(sw, `arrow ${it.id} → ${k}: ${bad}`); }
    if (type === 'bubble' && it.at === undefined && it.to === undefined) err(sw, `bubble ${it.id} needs at or to`);
  }

  let tl = scene.timeline;
  if (tl === undefined) return warn(sw, 'no timeline — add a small looping animation');
  const tracks = Array.isArray(tl) ? tl : tl.tracks;
  if (!Array.isArray(tracks)) return err(sw, 'timeline.tracks must be an array');
  tracks.forEach((tr, i) => {
    const tw = `${sw} › track ${i + 1} (${tr.do})`;
    const spec = TRACK_OPS[tr.do];
    if (!spec) return err(tw, `do must be one of ${Object.keys(TRACK_OPS).join(', ')}`);
    if (!ids.has(tr.target)) err(tw, `target "${tr.target}" is not an item id`);
    for (const r of spec.required) if (tr[r] === undefined) err(tw, `missing "${r}"`);
    if (tr.do === 'move' && !(Array.isArray(tr.path) && tr.path.length >= 1 && tr.path.every((q) => !badRef(q)))) err(tw, 'path must be a list of points or anchors');
    if (tr.do === 'visible' && !(Array.isArray(tr.ranges) && tr.ranges.length && tr.ranges.every((r) => Array.isArray(r) && r.length === 2 && r.every((n) => typeof n === 'number' && n >= 0) && r[0] < r[1]))) err(tw, 'ranges must be [[start, end], …] in ms');
    if (tr.do === 'steps' && !(Array.isArray(tr.values) && tr.values.length)) err(tw, 'values must be a non-empty array');
    for (const k of ['at', 'dur']) if (tr[k] !== undefined && (typeof tr[k] !== 'number' || tr[k] < 0)) err(tw, `${k} must be a number of ms ≥ 0`);
  });
}

// glossary: every entry links to a real lesson (and step)
const lessonSteps = new Map(CHAPTERS.flatMap((c) => c.lessons.map((l) => [l.id, l.steps?.length ?? 0])));
for (const g of GLOSSARY) {
  const gw = `glossary › ${g.term}`;
  if (!isStr(g.term) || !isStr(g.text)) err(gw, 'needs term and text');
  if (g.lesson && !lessonSteps.has(g.lesson)) err(gw, `lesson "${g.lesson}" does not exist`);
  else if (g.step && g.step > lessonSteps.get(g.lesson)) err(gw, `step ${g.step} is past the end of ${g.lesson}`);
}

const fmt = (list) => list.map((l) => `  • ${l}`).join('\n');
if (warnings.length) console.log(`\n⚠ ${warnings.length} warning(s)\n${fmt(warnings)}`);
if (errors.length) {
  console.error(`\n✖ ${errors.length} error(s)\n${fmt(errors)}\n`);
  process.exit(1);
}
console.log(`\n✔ content ok — ${CHAPTERS.length} chapters, ${lessonCount} lesson(s)\n`);
