import { h } from './dom';
import { paths, lessons } from './lessons';
import { locate } from './paths';
import { getProgress } from './store';
import { t } from './i18n';

const pad = (n: number) => String(n).padStart(2, '0');

/** Course outline: learning paths → numbered modules → lessons, with progress and a filter box. */
export function renderSidebar(currentId: string) {
  const here = locate(paths, currentId);
  const openPaths = new Set(here ? [here.path.track] : []);
  const openModules = new Set(here ? [`${here.path.track}#${here.module.n}`] : []);
  let query = '';

  const total = lessons.length;
  const done = lessons.filter((l) => getProgress(l.id)?.done).length;

  const list = h('nav', { class: 'side-list', 'aria-label': t('courseOutline') });
  const search = h('input', { type: 'search', class: 'side-search', placeholder: t('searchLessons'), 'aria-label': t('searchLessons') });

  const toggle = (set: Set<string>, key: string) => {
    if (set.has(key)) set.delete(key);
    else set.add(key);
    draw();
  };

  function draw() {
    const q = query.trim().toLowerCase();
    const match = (id: string) => {
      const l = lessons.find((x) => x.id === id)!;
      return !q || [l.title, l.summary, ...(l.tags ?? [])].join(' ').toLowerCase().includes(q);
    };
    list.replaceChildren();
    for (const p of paths) {
      const visible = p.lessons.filter((l) => match(l.id));
      if (!visible.length) continue;
      const pathOpen = !!q || openPaths.has(p.track);
      const pathDone = p.lessons.filter((l) => getProgress(l.id)?.done).length;
      const group = h('div', { class: 'side-group', 'data-track': p.track },
        h('button', { class: 'side-track', 'aria-expanded': String(pathOpen), onclick: () => toggle(openPaths, p.track) },
          h('span', { class: 'side-track-name' }, p.track),
          h('span', { class: 'side-count' }, `${pathDone}/${p.lessons.length}`),
          h('span', { class: 'chev', 'aria-hidden': 'true' }, pathOpen ? '▾' : '▸')));
      if (pathOpen) {
        for (const m of p.modules) {
          const items = m.lessons.filter((l) => match(l.id));
          if (!items.length) continue;
          const key = `${p.track}#${m.n}`;
          const modOpen = !!q || openModules.has(key);
          const modDone = m.lessons.filter((l) => getProgress(l.id)?.done).length;
          const mod = h('div', { class: `side-module${modOpen ? ' open' : ''}` },
            h('button', { class: 'side-module-head', 'aria-expanded': String(modOpen), onclick: () => toggle(openModules, key) },
              h('span', { class: 'mod-num' }, pad(m.n)),
              h('span', { class: 'mod-text' }, h('span', { class: 'mod-title' }, m.title), h('span', { class: 'mod-count' }, `${modDone}/${m.lessons.length} complete`)),
              h('span', { class: 'chev', 'aria-hidden': 'true' }, modOpen ? '▾' : '▸')));
          if (modOpen) {
            mod.append(h('ul', {}, ...items.map((l) => {
              const pr = getProgress(l.id);
              const state = pr?.done ? 'done' : pr ? 'started' : 'todo';
              return h('li', {}, h('a', { href: `#/l/${l.id}`, class: `side-lesson ${state}${l.id === currentId ? ' current' : ''}` },
                h('span', { class: `side-ring ${state}`, 'aria-hidden': 'true' }),
                h('span', { class: 'side-title' }, l.title),
                h('span', { class: 'side-min' }, `${l.minutes}m`)));
            })));
          }
          group.append(mod);
        }
      }
      list.append(group);
    }
  }

  search.addEventListener('input', () => {
    query = search.value;
    draw();
  });
  draw();
  requestAnimationFrame(() => list.querySelector('.side-lesson.current')?.scrollIntoView?.({ block: 'center' }));

  return h('aside', { class: 'sidebar' },
    h('div', { class: 'side-head' },
      h('strong', {}, t('course')),
      h('span', {}, t('lessonsComplete', { d: done, t: total })),
      h('div', { class: 'bar', 'aria-hidden': 'true' }, h('span', { style: `width:${total ? (done / total) * 100 : 0}%` }))),
    search,
    list);
}
