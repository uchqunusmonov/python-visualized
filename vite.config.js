import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const META_ID = 'virtual:course-meta';
const RESOLVED = '\0' + META_ID;

/**
 * `virtual:course-meta`: chapter / lesson / step titles for the app shell, computed from the
 * chapter files by scripts/course-meta.mjs (in a child process, so edits are always picked up).
 * The lesson bodies and scenes are loaded per chapter with a dynamic import (src/content/meta.js).
 */
function courseMeta() {
  return {
    name: 'course-meta',
    resolveId(id) {
      return id === META_ID ? RESOLVED : null;
    },
    load(id) {
      if (id !== RESOLVED) return null;
      const json = execFileSync(process.execPath, [join(root, 'scripts/course-meta.mjs')], { encoding: 'utf8', maxBuffer: 64 << 20 });
      return `export default JSON.parse(${JSON.stringify(json)});`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.includes('/src/content/')) return;
      const mod = server.moduleGraph.getModuleById(RESOLVED);
      if (mod) server.moduleGraph.invalidateModule(mod);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  };
}

export default defineConfig({
  plugins: [react(), courseMeta()],
  base: './',
});
