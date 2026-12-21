#!/usr/bin/env node
// Stage regression check: the scene must never be blank or stale while the step card already
// shows the new step — with hash navigation, rapid "Next" clicks, chapter-to-chapter jumps and
// slow chapter chunks. Needs a running dev / preview server and playwright-core:
//
//   npx vite --port 5199 --strictPort &
//   PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core node scripts/check-stage.mjs [port] [chapters]
//
// `chapters` is a comma list of chapter numbers (default: 8,9,10). Exits 1 on any failure.
//
// Checks, for every navigation:
//  · reduced motion: in the first animation frame in which the step card shows the new step's
//    text, the scene is already that step's scene (`data-scene`) and something on it is visible;
//  · normal motion: the transition settles (`data-settled`) within 1.5 s, nothing from the
//    previous step is left over, and something is visible.
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { LESSONS } from '../src/content/index.js';
import { ALIASES } from '../src/scene/schema.js';

const port = process.argv[2] || '5199';
const chapters = (process.argv[3] || '8,9,10').split(',').map(Number);
const BASE = `http://localhost:${port}/`;

let pw;
try {
  pw = await import(process.env.PLAYWRIGHT_CORE ? pathToFileURL(join(process.env.PLAYWRIGHT_CORE, 'index.mjs')).href : 'playwright-core');
} catch {
  console.error('check-stage: playwright-core not found (npm i -D playwright-core, or set PLAYWRIGHT_CORE=<dir>)');
  process.exit(2);
}
const { chromium } = pw;
const exe = join(process.env.HOME || '', 'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium');
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : { channel: 'chrome' });

const lessons = LESSONS.filter((l) => chapters.includes(l.chapter.number));
/** Ids the engine gives a step's items and links (see normalize in src/scene/engine.js). */
const idsOf = (scene) => {
  const ids = new Set();
  (scene?.items || []).forEach((r, i) => ids.add(r.id ?? `${ALIASES[r.type] || r.type}:${i}`));
  (scene?.links || []).forEach((r) => ids.add(r.id ?? `link:${r.from}->${r.to}`));
  return ids;
};
const failures = [];
const fail = (where, msg) => {
  failures.push(`${where}: ${msg}`);
  console.log(`  ✗ ${where}: ${msg}`);
};

/** Page-side: wait (per animation frame) until the card shows `title` (and, if `text`, its body), then snapshot the stage. */
const SNAP = ({ title, text, timeout }) =>
  new Promise((resolve) => {
    const t0 = performance.now();
    const snap = () => {
      const sc = document.querySelector('.pv-scene');
      const ents = [...document.querySelectorAll('.pv-svg > .pv-ent:not(.pv-textonly)')];
      return {
        key: sc?.dataset.scene,
        settled: sc?.dataset.settled,
        ids: ents.map((g) => g.dataset.id),
        visible: ents.filter((g) => +(g.getAttribute('opacity') ?? 1) > 0.3).length,
      };
    };
    const tick = () => {
      const t = document.querySelector('.step-card__title')?.textContent;
      // the body arrives with the chapter's content (the title comes with the course metadata)
      const loaded = !text || document.querySelector('.step-card__body p, .step-card__content > :nth-child(3)');
      if (t === title && loaded) return resolve({ ok: true, ...snap() });
      if (performance.now() - t0 > timeout) return resolve({ ok: false, title: t, ...snap() });
      requestAnimationFrame(tick);
    };
    tick();
  });

async function run(motion) {
  const ctx = await browser.newContext({ viewport: { width: 1485, height: 812 }, reducedMotion: motion });
  // slow, jittery chapter chunks (dev: /src/content/chapters/…; build: assets/NN-….js)
  await ctx.route(/content\/chapters\/|assets\/\d\d-[\w-]+\.js/, async (route) => {
    await new Promise((r) => setTimeout(r, 80 + Math.random() * 520));
    route.continue();
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(motion, `page error: ${e.message}`));
  const reduced = motion === 'reduce';

  const check = async (where, l, s) => {
    const st = l.steps[s - 1];
    const text = !!(st.body?.length || st.blocks?.length);
    const r = await page.evaluate(SNAP, { title: st.title, text, timeout: 8000 });
    const key = `${l.id}/${s - 1}`;
    const want = idsOf(st.scene);
    if (!r.ok) return fail(where, `card never showed the step (shows "${r.title}")`);
    if (reduced) {
      if (r.key !== key) return fail(where, `card shows the step but the scene is still "${r.key}"`);
      if (want.size && !r.visible) return fail(where, 'blank stage when the card appeared');
    }
    if (!reduced) {
      const end = Date.now() + 1500;
      let q = r;
      while (Date.now() < end && (q.settled !== 'true' || q.key !== key)) {
        await page.waitForTimeout(50);
        q = await page.evaluate(SNAP, { title: st.title, text: false, timeout: 50 });
      }
      if (q.key !== key || q.settled !== 'true') return fail(where, `transition did not settle (scene ${q.key}, settled ${q.settled})`);
      const stale = q.ids.filter((id) => !want.has(id));
      if (stale.length) fail(where, `left over from another step: ${stale.slice(0, 4).join(', ')}`);
      if (want.size && !q.visible) fail(where, 'blank stage after the transition');
    }
  };

  // 1 · every step via hash changes (page.goto on the same document), as the QA shooter does
  console.log(`[${motion}] sequential hash navigation`);
  await page.goto(`${BASE}#/${lessons[0].id}/1`);
  for (const l of lessons) {
    for (let s = 1; s <= l.steps.length; s++) {
      await page.goto(`${BASE}#/${l.id}/${s}`);
      await check(`${motion} goto ${l.id}/${s}`, l, s);
    }
  }
  // 2 · rapid "Next" clicks (no waiting in between), then check where it lands
  console.log(`[${motion}] rapid next clicks`);
  for (const l of lessons.slice(0, 6)) {
    await page.goto(`${BASE}#/${l.id}/1`);
    await check(`${motion} start ${l.id}`, l, 1);
    const n = Math.min(l.steps.length - 1, 4);
    for (let k = 0; k < n; k++) await page.click('[data-go="next"]', { delay: 0 });
    await check(`${motion} rapid-next ${l.id}/${n + 1}`, l, n + 1);
  }
  // 3 · jumps between lessons of different chapters (cold and warm chapter chunks)
  console.log(`[${motion}] chapter jumps`);
  const all = LESSONS;
  let seed = 7;
  const rnd = (n) => ((seed = (seed * 9301 + 49297) % 233280), Math.floor((seed / 233280) * n));
  for (let k = 0; k < 24; k++) {
    const l = all[rnd(all.length)];
    const s = 1 + rnd(l.steps.length);
    await page.goto(`${BASE}#/${l.id}/${s}`);
    await check(`${motion} jump ${l.id}/${s}`, l, s);
  }
  await ctx.close();
}

await run('reduce');
await run('no-preference');
await browser.close();
if (failures.length) {
  console.log(`\ncheck-stage: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log('\ncheck-stage: ok');
