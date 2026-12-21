import Icon from './Icon.jsx';
import { Scene } from '../scene/index.js';
import { CHAPTERS, LESSONS } from '../content/index.js';
import { lessonHref } from '../lib/router.js';
import SiteFooter from './SiteFooter.jsx';

const HERO_SCENE = {
  alt: 'A Python file flows into the CPython interpreter, which prints Hello, world! on a terminal.',
  items: [
    { id: 'base', type: 'slab', at: [0.4, 1.4], w: 3.6, d: 3.8, h: 0.5, label: 'Your code' },
    { id: 'src', type: 'file', at: [0.2, 1.1, 0.5], name: 'hello.py' },
    { id: 'cpu', type: 'machine', at: [5.2, 1.4], w: 3.2, d: 3.2, label: 'CPython', chipLabel: 'PVM', busy: true },
    { id: 'term', type: 'screen', at: [9.8, -0.4], w: 4, lines: ['$ python3 hello.py', 'Hello, world!'], rows: 3 },
    { id: 'objs', type: 'stack', at: [5.4, 6.0], w: 2.4, d: 1.4, layerH: 0.42, layers: [{ label: "'Hello'", color: 'butter' }, { label: '42', color: 'sky' }, { label: '[1, 2, 3]', color: 'mint' }], mono: true, labelSize: 12, title: 'objects' },
    { id: 'name', type: 'tag', at: [2.6, 5.6], name: 'greeting', to: 'objs', lift: 50 },
    { id: 'pkt', type: 'chip', at: [0.2, 1.1, 2.4], text: 'bytecode', color: 'accent', size: 'sm' },
    { id: 'b1', type: 'bubble', at: [5.2, 1.4, 1.2], text: 'runs your code', offset: [-10, -96], size: 14 },
  ],
  links: [
    { id: 'l1', from: 'base', to: 'cpu', kind: 'pipe' },
    { id: 'l2', from: 'cpu', to: 'term', kind: 'pipe', route: 'xy', arrow: true },
    { id: 'l3', from: 'cpu', to: 'objs', kind: 'dashed', route: 'yx' },
  ],
  timeline: {
    tracks: [
      { target: 'pkt', do: 'move', path: [[0.2, 1.1, 2.4], [2.6, 1.3, 1.6], [5.2, 1.4, 1.3]], at: 0, dur: 1800 },
      { target: 'pkt', do: 'hide', at: 1800, dur: 300 },
      { target: 'term', do: 'pulse', at: 2300 },
      { target: 'objs', do: 'pulse', at: 2900 },
    ],
    duration: 4200,
  },
};

export default function Home({ theme, progress, lastLesson }) {
  const first = LESSONS[0];
  const resume = lastLesson && LESSONS.find((l) => l.id === lastLesson.id);
  const done = LESSONS.filter((l) => progress[l.id]?.done).length;
  return (
    <main className="home">
      <section className="hero">
        <div className="hero__text">
          <span className="hero__eyebrow">
            <Icon name="sparkle" size={14} stroke={2} />
            {LESSONS.length} animated {LESSONS.length === 1 ? 'lesson' : 'lessons'} · {CHAPTERS.length} chapters
          </span>
          <h1>Python Visualized</h1>
          <p>How Python works, drawn step by step — from your first print() to classes, files and modern tooling.</p>
          <div className="hero__cta">
            {resume ? (
              <a className="btn btn--primary" href={lessonHref(resume.id, lastLesson.step || 1)}>
                Continue: {resume.title}
                <Icon name="chev-right" size={16} stroke={2} />
              </a>
            ) : (
              first && (
                <a className="btn btn--primary" href={lessonHref(first.id)}>
                  Start learning
                  <Icon name="chev-right" size={16} stroke={2} />
                </a>
              )
            )}
            <a className="btn btn--ghost" href="#course-map">
              <Icon name="map" size={16} />
              Course map
            </a>
          </div>
        </div>
        <div className="hero__art">
          <Scene scene={HERO_SCENE} sceneKey="hero" theme={theme} />
        </div>
      </section>

      <div className="section-head" id="course-map">
        <h2>Course map</h2>
        <span>
          {done} of {LESSONS.length} lessons completed
        </span>
      </div>
      <div className="chapters">
        {CHAPTERS.map((ch) => {
          const n = ch.lessons.length;
          const d = ch.lessons.filter((l) => progress[l.id]?.done).length;
          const soon = n === 0;
          const Tag = soon ? 'div' : 'a';
          return (
            <Tag key={ch.id} className={`chapter-card${soon ? ' is-soon' : ''}`} href={soon ? undefined : lessonHref(ch.lessons[0].id)}>
              <div className="chapter-card__top">
                <span className="chapter-card__icon">
                  <Icon name={ch.icon} size={20} />
                </span>
                <span className="chapter-card__num">{String(ch.number).padStart(2, '0')}</span>
              </div>
              <h3>{ch.title}</h3>
              <p>{ch.summary}</p>
              <div className="chapter-card__foot">
                {soon ? (
                  <span className="pill-soon">Coming soon</span>
                ) : (
                  <>
                    <span className="meter">
                      <span style={{ width: `${(d / n) * 100}%` }} />
                    </span>
                    <span>
                      {d ? `${d}/${n}` : n} {n === 1 ? 'lesson' : 'lessons'} · {ch.lessons.reduce((m, l) => m + (l.minutes || 0), 0)} min
                    </span>
                  </>
                )}
                <span style={{ marginLeft: 'auto' }}>{ch.source}</span>
              </div>
            </Tag>
          );
        })}
      </div>
      <SiteFooter />
    </main>
  );
}
