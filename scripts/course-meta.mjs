#!/usr/bin/env node
// Prints the course metadata as JSON: chapters, lessons, step titles — everything the app shell
// (sidebar, home, search, reference) needs, without the step bodies and scenes. The Vite plugin
// in vite.config.js serves it as `virtual:course-meta`; lesson content is code-split per chapter.
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src/content/chapters');
const { CHAPTERS } = await import(pathToFileURL(join(root, 'src/content/index.js')).href);
const fileOf = new Map();
for (const f of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
  const mod = await import(pathToFileURL(join(dir, f)).href);
  fileOf.set(mod.default, f);
}
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const meta = CHAPTERS.map((ch) => ({
  ...pick(ch, ['id', 'number', 'title', 'icon', 'summary', 'source']),
  file: fileOf.get(ch),
  lessons: ch.lessons.map((l) => ({
    ...pick(l, ['id', 'title', 'summary', 'minutes', 'learn']),
    steps: l.steps.map((s) => pick(s, ['short', 'kind', 'title', 'learn'])),
  })),
}));
process.stdout.write(JSON.stringify(meta));
