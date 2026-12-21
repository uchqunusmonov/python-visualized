// Course registry. Add a chapter by creating chapters/NN-slug.js and listing it here.
import ch00 from './chapters/00-how-python-runs.js';
import ch01 from './chapters/01-getting-started.js';
import ch02 from './chapters/02-conditionals-loops.js';
import ch03 from './chapters/03-strings-functions.js';
import ch04 from './chapters/04-lists-iteration.js';
import ch05 from './chapters/05-references-dicts-tuples.js';
import ch06 from './chapters/06-files-errors.js';
import ch07 from './chapters/07-modules-data.js';
import ch08 from './chapters/08-objects-classes.js';
import ch09 from './chapters/09-deeper-oop.js';
import ch10 from './chapters/10-inheritance-design.js';
import ch11 from './chapters/11-comprehensions-recursion.js';
import ch12 from './chapters/12-functional-python.js';
import ch13 from './chapters/13-modern-tooling.js';

export const CHAPTERS = [ch00, ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10, ch11, ch12, ch13];

/** Every lesson in course order, with its chapter and global position. */
export const LESSONS = CHAPTERS.flatMap((chapter) => chapter.lessons.map((lesson) => ({ ...lesson, chapter })));
LESSONS.forEach((l, i) => (l.index = i));

const byId = new Map(LESSONS.map((l) => [l.id, l]));
export const findLesson = (id) => byId.get(id) || null;
