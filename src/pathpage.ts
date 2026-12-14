// A learning path's own page: what it covers, its modules in order, every lesson with your progress,
// and the next steps (exam, interview questions, practice) for that path.
import { h } from './dom';
import { icon } from './icons';
import { APP_NAME, TRACK_EMOJI } from './config';
import { topBar, siteFooter } from './chrome';
import { paths } from './lessons';
import { getAllProgress } from './store';
import { num } from './i18n';
import type { LessonMeta } from './types';

/** Same slug rule as the interview question files. */
const fieldSlug = (track: string) => track.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const INTERVIEW_FIELDS = new Set(Object.keys(import.meta.glob('../interview/*.json')).map((f) => f.replace(/^.*\//, '').replace(/\.json$/, '')));

export const pathHref = (track: string) => `#/path/${encodeURIComponent(track)}`;

export function renderPath(root: HTMLElement, track: string): () => void {
  const idx = paths.findIndex((p) => p.track === track);
  const p = paths[idx];
  if (!p) {
    location.replace('#/');
    return () => {};
  }
  document.title = `${p.track} · ${APP_NAME}`;
  const prog = getAllProgress();
  const state = (l: LessonMeta) => (prog[l.id]?.done ? 'done' : prog[l.id] ? 'started' : 'new');
  const hrefOf = (l: LessonMeta) => (prog[l.id] && !prog[l.id].done ? `#/l/${l.id}/${prog[l.id].step + 1}` : `#/l/${l.id}`);
  const done = p.lessons.filter((l) => state(l) === 'done').length;
  const scenes = p.lessons.reduce((n, l) => n + l.steps.length, 0);
  const minutes = p.lessons.reduce((n, l) => n + (l.minutes || 0), 0);
  const next = p.lessons.find((l) => state(l) === 'started') ?? p.lessons.find((l) => state(l) !== 'done');
  const pct = p.lessons.length ? Math.round((done / p.lessons.length) * 100) : 0;
  const hue = Math.round((idx * 360) / Math.max(1, paths.length) + 200) % 360;
  const hours = minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60 ? `${minutes % 60} min` : ''}`.trim() : `${minutes} min`;
  const slug = fieldSlug(p.track);
  const examPool = p.lessons.reduce((n, l) => n + (l.quiz?.length ?? 0), 0);

  const stat = (v: string, label: string) => h('div', { class: 'pp-stat' }, h('strong', {}, v), h('span', {}, label));
  const ring = h('div', { class: 'pp-ring', style: `--p:${pct}`, role: 'img', 'aria-label': `${pct}% complete` }, h('span', {}, `${pct}%`));

  const hero = h('header', { class: 'pp-hero', style: `--h:${hue}` },
    h('div', { class: 'pp-top' },
      h('a', { class: 'pp-back', href: '#/', onclick: () => { try { sessionStorage.setItem('flowbook:back-to', 'paths'); } catch { /* ignore */ } } }, icon('back', 16), 'All paths'),
    h('nav', { class: 'pp-crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Learn'), h('span', { 'aria-hidden': 'true' }, '/'), h('span', {}, 'Learning paths'), h('span', { 'aria-hidden': 'true' }, '/'), h('span', { 'aria-current': 'page' }, p.track))),
    h('div', { class: 'pp-hero-main' },
      h('span', { class: 'pp-emoji', 'aria-hidden': 'true' }, TRACK_EMOJI[p.track] ?? '📘'),
      h('div', { class: 'pp-hero-text' },
        h('div', { class: 'eyebrow-sm' }, `Learning path ${idx + 1} of ${paths.length}`),
        h('h1', {}, p.track),
        p.blurb ? h('p', { class: 'pp-blurb' }, p.blurb) : null,
        h('div', { class: 'pp-actions' },
          next ? h('a', { class: 'btn primary', href: hrefOf(next) }, icon('play', 16), done ? 'Continue the path' : 'Start the path') : h('a', { class: 'btn primary', href: `#/test/exam/${encodeURIComponent(p.track)}/30` }, icon('award', 16), 'Take the exam'),
          examPool >= 20 && next ? h('a', { class: 'btn', href: `#/test/exam/${encodeURIComponent(p.track)}/30` }, icon('award', 16), 'Take the exam') : null,
          INTERVIEW_FIELDS.has(slug) ? h('a', { class: 'btn', href: `#/interview/${slug}` }, icon('chat', 16), 'Interview questions') : null,
          h('a', { class: 'btn', href: `#/test/practice/${encodeURIComponent(p.track)}/10` }, icon('target', 16), 'Practise'))),
      ring),
    h('div', { class: 'pp-stats' },
      stat(num(p.modules.length), p.modules.length === 1 ? 'module' : 'modules'),
      stat(num(p.lessons.length), 'lessons'),
      stat(num(scenes), 'animated scenes'),
      stat(hours, 'to complete'),
      stat(`${num(done)}/${num(p.lessons.length)}`, 'completed')));

  const modules = h('ol', { class: 'pp-modules' }, ...p.modules.map((m) => {
    const mDone = m.lessons.filter((l) => state(l) === 'done').length;
    const mMin = m.lessons.reduce((n, l) => n + (l.minutes || 0), 0);
    const complete = mDone === m.lessons.length;
    return h('li', { class: `pp-module${complete ? ' complete' : ''}` },
      h('div', { class: 'pp-mod-rail', 'aria-hidden': 'true' }, h('span', { class: 'pp-mod-num' }, complete ? icon('check', 16) : String(m.n).padStart(2, '0'))),
      h('section', { class: 'pp-mod-body', 'aria-label': `Module ${m.n}: ${m.title}` },
        h('div', { class: 'pp-mod-head' },
          h('div', {}, h('div', { class: 'pp-mod-kicker' }, `Module ${m.n}`), h('h2', {}, m.title)),
          h('div', { class: 'pp-mod-meta' }, `${m.lessons.length} lesson${m.lessons.length === 1 ? '' : 's'} · ${mMin} min`, h('span', { class: 'pp-mod-count' }, `${mDone}/${m.lessons.length}`))),
        h('ul', { class: 'pp-lessons' }, ...m.lessons.map((l, i) => {
          const s = state(l);
          return h('li', {}, h('a', { class: `pp-lesson ${s}`, href: hrefOf(l), 'data-id': l.id },
            h('span', { class: 'pp-status', 'aria-hidden': 'true' }, s === 'done' ? icon('check', 14) : s === 'started' ? icon('play', 12) : String(i + 1)),
            h('span', { class: 'pp-l-text' }, h('strong', {}, l.title), h('span', {}, l.summary)),
            h('span', { class: 'pp-l-meta' },
              h('span', { class: `level level-${l.level}` }, l.level),
              h('span', {}, `${l.minutes} min · ${l.steps.length} scenes`),
              s === 'done' ? h('span', { class: 'done-tag' }, 'Done') : s === 'started' ? h('span', { class: 'resume-tag' }, 'Resume') : null)));
        }))));
  }));

  const others = h('section', { class: 'pp-others' },
    h('h2', { class: 'section-title' }, 'Other learning paths'),
    h('div', { class: 'pp-other-list' }, ...paths.filter((o) => o.track !== p.track).map((o) =>
      h('a', { class: 'pp-other', href: pathHref(o.track) }, h('span', { 'aria-hidden': 'true' }, TRACK_EMOJI[o.track] ?? '📘'), o.track, h('small', {}, `${o.lessons.length}`)))));

  root.replaceChildren(h('div', { class: 'pg-page pp-page' }, topBar(p.track === 'Stories' ? 'stories' : 'learn'), hero, modules, others, siteFooter()));
  window.scrollTo(0, 0);
  return () => {};
}
