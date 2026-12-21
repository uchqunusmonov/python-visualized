// Course metadata for the app shell (sidebar, home, search, reference) and per-chapter lazy
// loading of lesson content. The full registry (src/content/index.js) is for Node scripts
// (the validator); the browser bundle only carries titles here and fetches a chapter's lessons
// — bodies, blocks, scenes — when one of them is opened.
import META from 'virtual:course-meta';

const loaders = import.meta.glob('./chapters/*.js');

export const CHAPTERS = META.map((ch) => ({ ...ch }));
for (const ch of CHAPTERS) ch.lessons = ch.lessons.map((l) => ({ ...l, chapter: ch }));

/** Every lesson in course order, with its chapter and global position. */
export const LESSONS = CHAPTERS.flatMap((ch) => ch.lessons);
LESSONS.forEach((l, i) => (l.index = i));

const byId = new Map(LESSONS.map((l) => [l.id, l]));
export const findLesson = (id) => byId.get(id) || null;

const loaded = new Map(); // lesson id → full lesson (steps with body, blocks, scene)
const pending = new Map(); // chapter file → promise

/** Load a chapter's lessons (cached). */
export function loadChapter(ch) {
  if (!ch?.file) return Promise.resolve();
  if (!pending.has(ch.file)) {
    const load = loaders[`./chapters/${ch.file}`];
    pending.set(
      ch.file,
      (load ? load() : Promise.reject(new Error(`no chapter file ${ch.file}`))).then((mod) => {
        for (const l of mod.default.lessons) loaded.set(l.id, l);
      }, (e) => {
        pending.delete(ch.file); // let a later visit retry
        throw e;
      }),
    );
  }
  return pending.get(ch.file);
}

/** The full content of a lesson if its chapter is loaded already, else null. */
export const lessonContent = (id) => loaded.get(id) || null;
