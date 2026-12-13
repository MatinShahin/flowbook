// Command palette (Ctrl+K or Cmd+K): one search box for pages, lessons, glossary terms and interview
// questions. Glossary and interview data load on first open so the home page stays light.
import { h } from './dom';
import { icon } from './icons';
import { lessons } from './lessons';

interface Item { kind: 'Page' | 'Lesson' | 'Term' | 'Question'; title: string; sub: string; href: string; ic: string; hay: string; }

const PAGES: [string, string, string][] = [
  ['Learning paths', '#/', 'compass'], ['Interview prep', '#/interview', 'chat'], ['Glossary', '#/glossary', 'book'],
  ['Blueprint Lab', '#/playground', 'blueprint'], ['Interview challenges', '#/playground/challenges', 'target'],
  ['Outage drills', '#/playground/outages', 'alert'], ['Practice arena', '#/test', 'target'], ['Credentials and exams', '#/certification', 'award'],
  ['Lesson Studio', '#/studio', 'wrench'], ['Stories', '#/track/Stories', 'book'], ['About Flowbook', '#/about', 'info'],
];

let extra: Promise<Item[]> | null = null;
function loadExtra(): Promise<Item[]> {
  extra ??= Promise.all([import('./glossary'), import('./interview')]).then(async ([g, iv]) => {
    const fields = await iv.loadAllFields();
    const terms: Item[] = g.GLOSSARY.map((t) => ({ kind: 'Term', title: t.term, sub: t.def, href: `#/glossary/${g.termSlug(t.term)}`, ic: 'book', hay: `${t.term} ${t.def}`.toLowerCase() }));
    const qs: Item[] = fields.flatMap((f) => f.questions.map((q) => ({ kind: 'Question' as const, title: q.q, sub: `${f.track} · ${q.level}`, href: `#/interview/${iv.interviewSlug(f.track)}/${q.id}`, ic: 'chat', hay: `${q.q} ${f.track}`.toLowerCase() })));
    return [...terms, ...qs];
  });
  return extra;
}

const base = (): Item[] => [
  ...PAGES.map(([t, href, ic]) => ({ kind: 'Page' as const, title: t, sub: 'Go to page', href, ic, hay: t.toLowerCase() })),
  ...lessons.map((l) => ({ kind: 'Lesson' as const, title: l.title, sub: l.track, href: `#/l/${l.id}/1`, ic: 'play', hay: `${l.title} ${l.track} ${(l.tags ?? []).join(' ')}`.toLowerCase() })),
];

let openEl: HTMLElement | null = null;

export function openPalette() {
  if (openEl) return;
  const prev = document.activeElement as HTMLElement | null;
  let items = base();
  let sel = 0;
  let shown: Item[] = [];
  const input = h('input', { class: 'pal-input', type: 'search', placeholder: 'Search lessons, terms, interview questions and pages', 'aria-label': 'Search Flowbook', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'pal-list', autocomplete: 'off' }) as HTMLInputElement;
  const list = h('ul', { class: 'pal-list', id: 'pal-list', role: 'listbox' });
  const close = () => { openEl?.remove(); openEl = null; window.removeEventListener('keydown', onKey, true); prev?.focus?.(); };
  const go = (it: Item | undefined) => { if (!it) return; close(); location.hash = it.href.slice(1); };

  const paint = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) shown = items.filter((i) => i.kind === 'Page');
    else {
      const words = q.split(/\s+/);
      const score = (i: Item) => {
        if (!words.every((w) => i.hay.includes(w))) return -1;
        const t = i.title.toLowerCase();
        return (t === q ? 100 : t.startsWith(q) ? 60 : t.includes(q) ? 40 : 10) + (i.kind === 'Page' ? 15 : i.kind === 'Lesson' ? 10 : i.kind === 'Term' ? 8 : 0);
      };
      shown = items.map((i) => [i, score(i)] as const).filter(([, sc]) => sc >= 0).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([i]) => i);
    }
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.replaceChildren(...(shown.length ? shown.map((it, k) => h('li', { role: 'option', id: `pal-${k}`, 'aria-selected': String(k === sel), class: k === sel ? 'on' : '', onmousemove: () => { if (sel !== k) { sel = k; paint(); } }, onclick: () => go(it) },
      h('span', { class: 'pal-ic', 'aria-hidden': 'true' }, icon(it.ic, 16)),
      h('span', { class: 'pal-text' }, h('strong', {}, it.title), h('small', {}, it.sub)),
      h('span', { class: `pal-kind k-${it.kind.toLowerCase()}` }, it.kind))) : [h('li', { class: 'pal-none' }, 'No results')]));
    input.setAttribute('aria-activedescendant', shown.length ? `pal-${sel}` : '');
    list.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); sel = Math.min(shown.length - 1, sel + 1); paint(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); sel = Math.max(0, sel - 1); paint(); }
    else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(shown[sel]); }
    else e.stopPropagation(); // keep lesson shortcuts (space, k, arrows) from firing while typing
  };
  input.addEventListener('input', () => { sel = 0; paint(); });
  openEl = h('div', { class: 'pal-backdrop', onclick: (e: Event) => { if (e.target === openEl) close(); } },
    h('div', { class: 'pal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search' },
      h('div', { class: 'pal-top' }, icon('search', 18), input, h('kbd', {}, 'Esc')),
      list,
      h('div', { class: 'pal-foot' }, h('span', {}, h('kbd', {}, '↑'), h('kbd', {}, '↓'), ' to move'), h('span', {}, h('kbd', {}, 'Enter'), ' to open'))));
  document.body.append(openEl);
  window.addEventListener('keydown', onKey, true);
  input.focus();
  paint();
  void loadExtra().then((more) => { if (openEl) { items = [...base(), ...more]; paint(); } });
}

/** Ctrl+K / Cmd+K anywhere opens the palette. */
export function installPalette() {
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); e.stopPropagation(); openPalette(); }
  }, true);
}
