// Interview prep: a question bank per field with written answers, a checklist of what a strong answer
// covers, sources and links to the lessons that show each idea. A mock interview mode asks questions one at
// a time, lets the learner answer first, then score themselves against the checklist. Each field ends with
// the timed exam from the Credentials page.
import { h } from './dom';
import { icon } from './icons';
import { rich } from './rich';
import { APP_NAME, TRACK_ICONS, TRACK_EMOJI } from './config';
import { topBar, siteFooter } from './chrome';
import { getLessonMeta, paths } from './lessons';

export type Level = 'junior' | 'mid' | 'senior';
export interface IQuestion {
  id: string; level: Level; q: string; a: string[]; covers: string[]; lessons: string[];
  sources: { title: string; url: string; publisher: string }[];
}
export interface IField { track: string; intro: string; questions: IQuestion[]; }

const files = import.meta.glob<IField>('../interview/*.json', { import: 'default' });
const slugOf = (track: string) => track.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const loaderFor = (slug: string) => files[`../interview/${slug}.json`];
let allCache: Promise<IField[]> | null = null;
/** Every field, in course order. Loaded on first use. */
export function loadAllFields(): Promise<IField[]> {
  allCache ??= Promise.all(Object.values(files).map((f) => f())).then((fs) => {
    const rank = (t: string) => { const i = paths.findIndex((p) => p.track === t); return i < 0 ? 999 : i; };
    return fs.sort((a, b) => rank(a.track) - rank(b.track));
  });
  return allCache;
}
export { slugOf as interviewSlug };

// ---------- progress ----------
const KEY = 'flowbook:interview:v1';
interface IProgress { known: Record<string, true>; mocks: Record<string, number>; }
function loadP(): IProgress {
  try { const p = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return { known: p.known ?? {}, mocks: p.mocks ?? {} }; } catch { return { known: {}, mocks: {} }; }
}
function saveP(p: IProgress) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage unavailable */ } }

const LEVEL_LABEL: Record<Level, string> = { junior: 'Junior', mid: 'Mid-level', senior: 'Senior' };
const levelChip = (l: Level) => h('span', { class: `iv-level lv-${l}` }, h('i', { 'aria-hidden': 'true' }), LEVEL_LABEL[l]);
const examHref = (track: string) => `#/test/exam/${encodeURIComponent(track)}/30`;

function hero(eyebrow: Node | string, title: string, lede: string) {
  return h('header', { class: 'page-hero compact' },
    h('div', { class: 'eyebrow-sm' }, eyebrow),
    h('h1', {}, title),
    h('p', { class: 'lede' }, lede));
}

function page(...children: (Node | null)[]) {
  return h('div', { class: 'pg-page iv-page' }, topBar('interview'), ...children, siteFooter());
}

// ---------- hub ----------
async function renderHub(root: HTMLElement) {
  document.title = `Interview prep · ${APP_NAME}`;
  const fields = await loadAllFields();
  const p = loadP();
  const all = fields.flatMap((f) => f.questions);
  const count = (l: Level) => all.filter((q) => q.level === l).length;
  root.replaceChildren(page(
    hero('Interview prep', 'Prepare for the interview, then prove it', `${all.length} interview questions across ${fields.length} fields, each with a written answer, a checklist of what a strong answer covers, sources, and the lesson where you can watch it work. Practise with a mock interview, then take the field\'s exam.`),
    h('div', { class: 'iv-stats' },
      h('div', {}, h('strong', {}, String(all.length)), h('span', {}, 'questions')),
      h('div', {}, h('strong', {}, String(count('junior'))), h('span', {}, 'junior')),
      h('div', {}, h('strong', {}, String(count('mid'))), h('span', {}, 'mid-level')),
      h('div', {}, h('strong', {}, String(count('senior'))), h('span', {}, 'senior')),
      h('div', {}, h('strong', {}, String(Object.keys(p.known).length)), h('span', {}, 'marked as known'))),
    h('ol', { class: 'iv-steps', 'aria-label': 'How it works' },
      h('li', {}, icon('book', 18), h('div', {}, h('strong', {}, 'Learn'), h('span', {}, 'Read each answer and open the lesson that shows it in motion.'))),
      h('li', {}, icon('chat', 18), h('div', {}, h('strong', {}, 'Rehearse'), h('span', {}, 'Answer out loud in a timed mock interview, then score yourself against the checklist.'))),
      h('li', {}, icon('award', 18), h('div', {}, h('strong', {}, 'Prove it'), h('span', {}, 'Pass the field\'s timed exam with 80% to earn a certificate.')))),
    h('section', { class: 'ch-grid iv-grid' }, ...fields.map((f) => {
      const slug = slugOf(f.track);
      const known = f.questions.filter((q) => p.known[q.id]).length;
      const best = p.mocks[slug];
      return h('a', { class: 'ch-card iv-card', href: `#/interview/${slug}`, 'data-field': slug },
        h('div', { class: 'ch-top' }, h('span', { class: 'ch-icon', 'aria-hidden': 'true' }, TRACK_EMOJI[f.track] ?? icon(TRACK_ICONS[f.track] ?? 'chat', 22)),
          best != null ? h('span', { class: 'iv-best' }, `Mock best ${best}%`) : null),
        h('h3', {}, f.track),
        h('p', {}, f.intro),
        h('div', { class: 'ch-foot' },
          h('span', { class: 'muted small' }, `${f.questions.length} questions`),
          h('span', { class: 'muted small' }, `${known} known`),
          h('span', { class: 'ch-go' }, 'Open')),
        h('span', { class: 'bar', 'aria-hidden': 'true' }, h('span', { style: `width:${(known / f.questions.length) * 100}%` })));
    }))));
}

// ---------- field ----------
function questionView(q: IQuestion, p: IProgress, open: boolean, onToggleKnown: () => void) {
  const known = !!p.known[q.id];
  const lessonLinks = q.lessons.map((id) => getLessonMeta(id)).filter((l): l is NonNullable<typeof l> => !!l);
  return h('details', { class: `iv-q${known ? ' known' : ''}`, id: `q-${q.id}`, 'data-q': q.id, open },
    h('summary', {},
      levelChip(q.level),
      h('span', { class: 'iv-qtext' }, q.q),
      known ? h('span', { class: 'iv-known-badge' }, icon('check', 14), 'Known') : null),
    h('div', { class: 'iv-answer' },
      ...q.a.map((para) => h('p', {}, rich(para))),
      h('div', { class: 'iv-covers' },
        h('h4', {}, icon('target', 15), 'A strong answer covers'),
        h('ul', {}, ...q.covers.map((c) => h('li', {}, c)))),
      lessonLinks.length ? h('div', { class: 'iv-see' },
        h('h4', {}, icon('play', 15), 'See it work'),
        h('div', { class: 'iv-see-links' }, ...lessonLinks.map((l) => h('a', { class: 'btn outline small', href: `#/l/${l.id}/1` }, l.title)))) : null,
      h('div', { class: 'iv-sources' },
        h('h4', {}, 'Sources'),
        h('ul', {}, ...q.sources.map((s) => h('li', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title), ` · ${s.publisher}`)))),
      h('div', { class: 'iv-q-actions' },
        h('button', { class: `btn small ${known ? 'outline' : 'primary'}`, 'data-known': q.id, onclick: onToggleKnown }, icon(known ? 'replay' : 'check', 15), known ? 'Mark as not yet' : 'I know this'))));
}

async function renderField(root: HTMLElement, slug: string, openId?: string) {
  const load = loaderFor(slug);
  if (!load) { location.replace('#/interview'); return; }
  const f = await load();
  document.title = `${f.track} interview questions · ${APP_NAME}`;
  let level: Level | 'all' = 'all';
  const list = h('div', { class: 'iv-list' });
  const filters = h('div', { class: 'iv-filters', role: 'group', 'aria-label': 'Filter by level' });
  const paint = () => {
    const p = loadP();
    const qs = f.questions.filter((q) => level === 'all' || q.level === level);
    filters.replaceChildren(...(['all', 'junior', 'mid', 'senior'] as const).map((l) =>
      h('button', { class: `chip${level === l ? ' on' : ''}`, 'aria-pressed': String(level === l), onclick: () => { level = l; paint(); } },
        l === 'all' ? `All (${f.questions.length})` : `${LEVEL_LABEL[l]} (${f.questions.filter((q) => q.level === l).length})`)));
    list.replaceChildren(...qs.map((q) => questionView(q, p, q.id === openId, () => {
      const pp = loadP();
      if (pp.known[q.id]) delete pp.known[q.id]; else pp.known[q.id] = true;
      saveP(pp);
      openId = q.id;
      paint();
    })));
  };
  const p0 = loadP();
  const known = f.questions.filter((q) => p0.known[q.id]).length;
  root.replaceChildren(page(
    hero(h('a', { href: '#/interview' }, 'Interview prep'), `${f.track} interview questions`, f.intro),
    h('div', { class: 'iv-actions' },
      h('a', { class: 'btn primary', href: `#/interview/${slug}/mock` }, icon('chat', 17), 'Start a mock interview'),
      h('a', { class: 'btn outline', href: examHref(f.track) }, icon('clock', 17), 'Take the exam'),
      h('a', { class: 'btn ghost', href: `#/track/${encodeURIComponent(f.track)}` }, icon('book', 17), 'Lessons for this field'),
      h('span', { class: 'muted small iv-known-count' }, `${known} of ${f.questions.length} marked as known`)),
    filters,
    list));
  paint();
  if (openId) requestAnimationFrame(() => document.getElementById(`q-${openId}`)?.scrollIntoView({ block: 'start' }));
}

// ---------- mock interview ----------
async function renderMock(root: HTMLElement, slug: string) {
  const load = loaderFor(slug);
  if (!load) { location.replace('#/interview'); return () => {}; }
  const f = await load();
  document.title = `Mock interview: ${f.track} · ${APP_NAME}`;
  let timer = 0;
  const stop = () => { if (timer) { clearInterval(timer); timer = 0; } };

  const setup = () => {
    let level: Level | 'mixed' = 'mixed';
    let n = 5;
    const box = h('div', { class: 'iv-mock-card' });
    const paintSetup = () => {
      box.replaceChildren(
        h('h2', {}, 'Set up your mock interview'),
        h('p', { class: 'muted' }, 'You will see one question at a time with a three-minute timer. Answer out loud or jot notes, then reveal the model answer and tick what you covered.'),
        h('div', { class: 'iv-setup-row' }, h('span', {}, 'Level'),
          h('div', { class: 'iv-filters' }, ...(['mixed', 'junior', 'mid', 'senior'] as const).map((l) =>
            h('button', { class: `chip${level === l ? ' on' : ''}`, 'aria-pressed': String(level === l), onclick: () => { level = l; paintSetup(); } }, l === 'mixed' ? 'Mixed' : LEVEL_LABEL[l])))),
        h('div', { class: 'iv-setup-row' }, h('span', {}, 'Questions'),
          h('div', { class: 'iv-filters' }, ...[3, 5, 8].map((k) =>
            h('button', { class: `chip${n === k ? ' on' : ''}`, 'aria-pressed': String(n === k), onclick: () => { n = k; paintSetup(); } }, String(k))))),
        h('button', { class: 'btn primary', 'data-start': '1', onclick: () => {
          const pool = f.questions.filter((q) => level === 'mixed' || q.level === level);
          const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(n, pool.length));
          run(picked);
        } }, icon('play', 17), 'Start'));
    };
    paintSetup();
    return box;
  };

  const stage = h('div', { class: 'iv-mock' });
  const run = (qs: IQuestion[]) => {
    const scores: { q: IQuestion; got: number }[] = [];
    const ask = (i: number) => {
      stop();
      if (i >= qs.length) return finish(scores);
      const q = qs[i];
      let left = 180;
      const clock = h('span', { class: 'iv-timer', 'aria-live': 'off' }, '3:00');
      timer = window.setInterval(() => {
        left = Math.max(0, left - 1);
        clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        clock.classList.toggle('low', left <= 30);
        if (left === 0) stop();
      }, 1000);
      const notes = h('textarea', { class: 'iv-notes', rows: 5, placeholder: 'Your key points (optional). Answering out loud works too.', 'aria-label': 'Your notes' });
      const reveal = h('div', { class: 'iv-reveal' });
      const card = h('div', { class: 'iv-mock-card' },
        h('div', { class: 'iv-mock-head' }, h('span', { class: 'muted small' }, `Question ${i + 1} of ${qs.length}`), levelChip(q.level), clock),
        h('h2', { class: 'iv-mock-q' }, q.q),
        notes,
        reveal);
      const showAnswer = () => {
        stop();
        const boxes = q.covers.map((c, k) => h('label', { class: 'iv-check' }, h('input', { type: 'checkbox', 'data-cover': String(k) }), h('span', {}, c)));
        reveal.replaceChildren(
          h('div', { class: 'iv-answer' }, ...q.a.map((para) => h('p', {}, rich(para)))),
          h('div', { class: 'iv-covers' }, h('h4', {}, icon('target', 15), 'Tick what your answer covered'), ...boxes),
          h('button', { class: 'btn primary', 'data-next': '1', onclick: () => {
            const got = boxes.filter((b) => (b.querySelector('input') as HTMLInputElement).checked).length;
            scores.push({ q, got });
            ask(i + 1);
          } }, icon('next', 16), i + 1 < qs.length ? 'Next question' : 'See my results'));
        (reveal.querySelector('.iv-check input') as HTMLInputElement | null)?.focus();
      };
      reveal.append(h('button', { class: 'btn primary', 'data-reveal': '1', onclick: showAnswer }, icon('eye', 16), 'Show the model answer'));
      stage.replaceChildren(card);
      card.scrollIntoView({ block: 'nearest' });
    };
    ask(0);
  };

  const finish = (scores: { q: IQuestion; got: number }[]) => {
    const total = scores.reduce((s, x) => s + x.q.covers.length, 0);
    const got = scores.reduce((s, x) => s + x.got, 0);
    const pct = total ? Math.round((got / total) * 100) : 0;
    const p = loadP();
    if ((p.mocks[slug] ?? -1) < pct) { p.mocks[slug] = pct; saveP(p); }
    const verdict = pct >= 80 ? 'Interview-ready on these topics.' : pct >= 55 ? 'Solid base. Review the gaps below.' : 'Worth another pass through the answers and lessons.';
    const weak = scores.filter((x) => x.got / x.q.covers.length < 0.6);
    stage.replaceChildren(h('div', { class: 'iv-mock-card iv-result' },
      h('div', { class: 'eyebrow-sm' }, icon('flag', 15), 'Mock interview result'),
      h('h2', {}, `${pct}% of key points covered`),
      h('p', {}, verdict),
      h('ul', { class: 'iv-result-list' }, ...scores.map((x) => h('li', {},
        h('span', { class: `iv-dot ${x.got / x.q.covers.length >= 0.6 ? 'ok' : 'bad'}` }),
        h('a', { href: `#/interview/${slug}/${x.q.id}` }, x.q.q),
        h('em', {}, `${x.got}/${x.q.covers.length}`)))),
      weak.length ? h('div', { class: 'iv-see' }, h('h4', {}, icon('play', 15), 'Lessons to revisit'),
        h('div', { class: 'iv-see-links' }, ...[...new Set(weak.flatMap((x) => x.q.lessons))].slice(0, 6).map((id) => getLessonMeta(id)).filter((l): l is NonNullable<typeof l> => !!l)
          .map((l) => h('a', { class: 'btn outline small', href: `#/l/${l.id}/1` }, l.title)))) : null,
      h('div', { class: 'iv-actions' },
        h('a', { class: 'btn primary', href: examHref(f.track) }, icon('clock', 17), 'Take the exam'),
        h('button', { class: 'btn outline', onclick: () => stage.replaceChildren(setup()) }, icon('replay', 17), 'Another mock'),
        h('a', { class: 'btn ghost', href: `#/interview/${slug}` }, 'All questions'))));
  };

  stage.replaceChildren(setup());
  root.replaceChildren(page(
    hero(h('a', { href: `#/interview/${slug}` }, `${f.track} interview prep`), 'Mock interview', 'Answer first, then compare. Scoring yourself honestly against the checklist is the fastest way to find gaps.'),
    stage));
  return stop;
}

function loadingPage(root: HTMLElement) {
  root.replaceChildren(page(
    h('header', { class: 'page-hero compact' }, h('div', { class: 'eyebrow-sm' }, 'Interview prep'), h('h1', {}, 'Loading interview questions')),
    h('div', { class: 'iv-loading', role: 'status', 'aria-label': 'Loading' }, ...Array.from({ length: 6 }, () => h('div', { class: 'sk' })))));
}

export function renderInterview(root: HTMLElement, slug?: string, sub?: string): () => void {
  let cleanup = () => {};
  loadingPage(root);
  if (!slug) void renderHub(root);
  else if (sub === 'mock') void renderMock(root, slug).then((c) => { cleanup = c; });
  else void renderField(root, slug, sub);
  return () => cleanup();
}
