// Glossary: plain-words definitions of the terms used across lessons, each linked to the lesson that shows
// it in motion. Searchable, with A to Z jumps. #/glossary/<term-slug> opens with one term highlighted.
import { h } from './dom';
import { icon } from './icons';
import { APP_NAME } from './config';
import { topBar, siteFooter } from './chrome';
import { getLessonMeta } from './lessons';
import TERMS from './glossary.json';

export interface Term { term: string; def: string; lesson: string; }
export const GLOSSARY = TERMS as Term[];
export const termSlug = (t: string) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const letterOf = (t: string) => { const c = t[0].toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };

export function renderGlossary(root: HTMLElement, focus?: string): () => void {
  document.title = `Glossary · ${APP_NAME}`;
  let query = '';
  const input = h('input', { class: 'search gl-search', type: 'search', placeholder: `Search ${GLOSSARY.length} terms`, 'aria-label': 'Search the glossary' }) as HTMLInputElement;
  const letters = h('nav', { class: 'gl-letters', 'aria-label': 'Jump to letter' });
  const list = h('div', { class: 'gl-list' });
  const empty = h('p', { class: 'muted gl-empty', hidden: true }, 'No terms match. Try a shorter word.');

  const paint = () => {
    const q = query.trim().toLowerCase();
    const shown = GLOSSARY.filter((t) => !q || t.term.toLowerCase().includes(q) || t.def.toLowerCase().includes(q));
    const groups = new Map<string, Term[]>();
    for (const t of shown) { const L = letterOf(t.term); if (!groups.has(L)) groups.set(L, []); groups.get(L)!.push(t); }
    letters.replaceChildren(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((L) =>
      h('button', { class: 'gl-letter', disabled: !groups.has(L), 'aria-label': `Terms starting with ${L}`, onclick: () => document.getElementById(`gl-${L}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, L)));
    list.replaceChildren(...[...groups.entries()].map(([L, ts]) => h('section', { class: 'gl-group', id: `gl-${L}`, 'aria-label': `Terms starting with ${L}` },
      h('h2', { class: 'gl-head' }, h('span', {}, L), h('small', {}, `${ts.length} ${ts.length === 1 ? 'term' : 'terms'}`)),
      h('div', { class: 'gl-grid' }, ...ts.map((t) => {
        const lesson = getLessonMeta(t.lesson);
        const id = termSlug(t.term);
        return h('article', { class: `gl-card${id === focus ? ' focus' : ''}`, id: `term-${id}` },
          h('h3', {}, t.term),
          h('p', {}, t.def),
          lesson ? h('a', { class: 'gl-see', href: `#/l/${lesson.id}/1` }, icon('play', 12), h('span', {}, lesson.title)) : null);
      })))));
    empty.hidden = shown.length > 0;
  };
  input.addEventListener('input', () => { query = input.value; paint(); });

  root.replaceChildren(h('div', { class: 'pg-page gl-page' },
    topBar('glossary'),
    h('header', { class: 'page-hero compact' },
      h('div', { class: 'eyebrow-sm' }, 'Glossary'),
      h('h1', {}, 'Terms, in plain words'),
      h('p', { class: 'lede' }, `${GLOSSARY.length} terms from the lessons, labs and interview questions. Each one links to the lesson where you can watch it work.`)),
    h('div', { class: 'gl-tools' }, input, letters),
    empty,
    list,
    siteFooter()));
  paint();
  if (focus) requestAnimationFrame(() => document.getElementById(`term-${focus}`)?.scrollIntoView({ block: 'center' }));
  return () => {};
}
