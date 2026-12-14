import { h } from './dom';
import type { LessonMeta as Lesson } from './types';
import { loadSceneText } from './lessons';
import { getProgress, getAllProgress } from './store';
import { APP_NAME, BRAND, TRACK_EMOJI } from './config';
import { paths } from './lessons';
import { t, num } from './i18n';
import { brandMark, topBar, siteFooter } from './chrome';
import { heroScene } from './hero';
import { journeyCard, award, dailyDone, dailyIndex } from './journey';
import { rich } from './rich';
import { icon, iconMarkup } from './icons';
const iconEl = icon;

interface SceneHit {
  lesson: Lesson;
  step: number;
  title: string;
  snippet: [string, string, string];
}

/** Full-text search over scene titles and narration. */
function searchScenes(all: Lesson[], q: string, text: Record<string, string[]> | null, max = 8): SceneHit[] {
  const hits: SceneHit[] = [];
  for (const l of all) {
    l.steps.forEach((s, i) => {
      if (hits.length >= max) return;
      const said = text?.[l.id]?.[i] ?? '';
      if (!`${s.title} ${said}`.toLowerCase().includes(q)) return;
      const pos = said.toLowerCase().indexOf(q);
      const from = Math.max(0, pos - 50);
      const snippet: [string, string, string] = pos >= 0
        ? [(from > 0 ? '…' : '') + said.slice(from, pos), said.slice(pos, pos + q.length), said.slice(pos + q.length, pos + q.length + 70) + '…']
        : ['', '', said.slice(0, 110) + (said.length > 110 ? '…' : '')];
      hits.push({ lesson: l, step: i, title: s.title, snippet });
    });
  }
  return hits;
}

function readExamStats() {
  try {
    const hist = JSON.parse(localStorage.getItem('flowbook:exams:v1') ?? '[]') as { mode: string; score: number; total: number }[];
    const best = hist.filter((a) => a.mode === 'exam').reduce((m, a) => Math.max(m, Math.round((a.score / a.total) * 100)), 0);
    const certs = (JSON.parse(localStorage.getItem('flowbook:certs:v1') ?? '[]') as unknown[]).length;
    return { best, certs };
  } catch {
    return { best: 0, certs: 0 };
  }
}

const mbIcon = (n: string) => iconMarkup(n, 18).replace('<svg ', '<svg x="-9" y="-9" ');

function exploreCard(href: string, ic: string, title: string, text: string, cta: string, big = false) {
  const card = h('a', { class: `explore-card${big ? ' big' : ''}`, href }, h('span', { class: 'explore-icon', 'aria-hidden': 'true' }, iconEl(ic, 24)), h('h3', {}, title), h('p', {}, text), h('span', { class: 'explore-cta' }, `${cta} →`));
  if (big) {
    const mini = h('div', { class: 'mini-blueprint', 'aria-hidden': 'true' });
    mini.innerHTML = `<svg viewBox="0 0 320 150"><defs><marker id="mb-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" class="mb-head"/></marker></defs>
      <g class="mb-edges"><path d="M58,75 C90,75 100,40 132,40" marker-end="url(#mb-a)"/><path d="M58,75 C90,75 100,110 132,110" marker-end="url(#mb-a)"/><path d="M182,40 L250,40" marker-end="url(#mb-a)" class="hot"/><path d="M182,110 L250,110" marker-end="url(#mb-a)"/><path d="M160,58 L160,92" class="dash"/></g>
      <g class="mb-nodes"><g transform="translate(36,75)"><circle r="20" class="n1"/>${mbIcon('user')}</g><g transform="translate(158,40)"><rect x="-24" y="-17" width="48" height="34" rx="9" class="n2"/>${mbIcon('gear')}</g><g transform="translate(158,110)"><rect x="-24" y="-17" width="48" height="34" rx="9" class="n2"/>${mbIcon('gear')}</g><g transform="translate(274,40)"><rect x="-22" y="-17" width="44" height="34" rx="9" class="n3"/>${mbIcon('zap')}</g><g transform="translate(274,110)"><rect x="-22" y="-17" width="44" height="34" rx="9" class="n4"/>${mbIcon('database')}</g></g>
      <g class="mb-score"><rect x="226" y="62" width="90" height="26" rx="13"/><text x="271" y="80">score 92</text></g></svg>`;
    card.append(mini);
  }
  return card;
}

export function renderHome(root: HTMLElement, all: Lesson[], initialTrack?: string): () => void {
  let sceneText: Record<string, string[]> | null = null;
  document.title = `${APP_NAME} · ${t('heroA')}${t('heroEm')}${t('heroB')}`;
  const tracks = [...new Set(all.map((l) => l.track))];
  let query = '';
  let activeTrack = initialTrack && tracks.includes(initialTrack) ? initialTrack : 'All';

  const search = h('input', { type: 'search', class: 'search', placeholder: t('searchPh'), 'aria-label': t('searchPh') });
  const chips = h('div', { class: 'chips fchips', role: 'group', 'aria-label': 'Filter by learning path' });
  const filterNote = h('p', { class: 'filter-note', 'aria-live': 'polite' });
  const grid = h('div', { class: 'tracks' });
  const sceneHits = h('section', { class: 'scene-hits', hidden: true });
  const lessonsSection = h('section', { class: 'all-lessons', id: 'lessons' });

  function card(l: Lesson) {
    const p = getProgress(l.id);
    const pct = p?.done ? 100 : p ? Math.round(((p.step + 1) / l.steps.length) * 100) : 0;
    const href = p && !p.done ? `#/l/${l.id}/${p.step + 1}` : `#/l/${l.id}`;
    return h('a', { class: 'card', href, 'data-id': l.id },
      h('div', { class: 'card-meta' },
        h('span', { class: `level level-${l.level}` }, t(l.level)),
        h('span', {}, t('minScenes', { m: l.minutes, n: l.steps.length })),
        l.modeLabels.length ? h('span', { class: 'modes-tag', title: l.modeLabels.join(' / ') }, `⇄ ${l.modeLabels.length} versions`) : null,
        p?.done ? h('span', { class: 'done-tag' }, t('done')) : p ? h('span', { class: 'resume-tag' }, t('resume')) : null),
      h('h3', {}, l.title),
      h('p', {}, l.summary),
      h('div', { class: 'bar', 'aria-hidden': 'true' }, h('span', { style: `width:${pct}%` })));
  }

  function setTrack(tr: string, scroll = false) {
    activeTrack = tr;
    renderChips();
    renderGrid();
    if (scroll) lessonsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderChips() {
    const count = (tr: string) => (tr === 'All' ? all.length : all.filter((l) => l.track === tr).length);
    chips.replaceChildren(...['All', ...tracks].map((tr) =>
      h('button', { class: `chip fchip${tr === activeTrack ? ' on' : ''}`, 'aria-pressed': String(tr === activeTrack), onclick: () => setTrack(tr) },
        h('span', { class: 'fchip-ico', 'aria-hidden': 'true' }, tr === 'All' ? '✨' : TRACK_EMOJI[tr] ?? '📘'),
        h('span', { class: 'fchip-name' }, tr === 'All' ? 'All paths' : tr),
        h('span', { class: 'fchip-n' }, String(count(tr))))));
    filterNote.replaceChildren(
      activeTrack === 'All'
        ? h('span', {}, `${num(all.length)} lessons in ${tracks.length} paths. Pick a path to focus, or search by topic.`)
        : h('span', {}, `${num(count(activeTrack))} lessons in ${activeTrack}.`),
      ...(activeTrack !== 'All' ? [h('a', { href: `#/path/${encodeURIComponent(activeTrack)}` }, 'Open the path outline', icon('chevron', 14))] : []));
  }

  function renderGrid() {
    const q = query.trim().toLowerCase();
    grid.replaceChildren();
    for (const tr of tracks) {
      if (activeTrack !== 'All' && tr !== activeTrack) continue;
      const hit = (l: Lesson) => l.track === tr && (!q || [l.title, l.summary, l.track, ...(l.tags ?? [])].join(' ').toLowerCase().includes(q));
      const items = all.filter(hit);
      if (!items.length) continue;
      const path = paths.find((p) => p.track === tr);
      const pi = paths.findIndex((x) => x.track === tr);
      const hue = Math.round((Math.max(0, pi) * 360) / Math.max(1, paths.length) + 200) % 360;
      const sec = h('section', { class: 'track', style: `--h:${hue}` },
        h('div', { class: 'track-bar-head' },
          h('h2', { class: 'track-head' }, h('span', { class: 'track-ico', 'aria-hidden': 'true' }, TRACK_EMOJI[tr] ?? '📘'), h('span', { class: 'track-name' }, tr)),
          h('a', { class: 'track-open', href: `#/path/${encodeURIComponent(tr)}` }, `${items.length} lesson${items.length === 1 ? '' : 's'} · Path outline`, icon('chevron', 14))));
      for (const m of path?.modules ?? [{ n: 1, title: '', lessons: items }]) {
        const ls = m.lessons.filter(hit);
        if (!ls.length) continue;
        if (m.title && (path?.modules.length ?? 0) > 1) sec.append(h('h3', { class: 'module-head' }, h('span', { class: 'mod-num' }, String(m.n).padStart(2, '0')), m.title, h('small', {}, `${m.lessons.length} lesson${m.lessons.length === 1 ? '' : 's'}`)));
        sec.append(h('div', { class: 'cards' }, ...ls.map(card)));
      }
      grid.append(sec);
    }
    if (q.length >= 3 && !sceneText) {
      // narration is loaded on the first real search, then the results are drawn again
      void loadSceneText().then((t) => { sceneText = t; renderGrid(); });
    }
    const hits = q.length >= 3 ? searchScenes(all.filter((l) => activeTrack === 'All' || l.track === activeTrack), q, sceneText) : [];
    sceneHits.hidden = hits.length === 0;
    sceneHits.replaceChildren(
      h('h2', {}, icon('search', 18), t('sceneMatches')),
      h('ul', {}, ...hits.map((hit) => h('li', {}, h('a', { href: `#/l/${hit.lesson.id}/${hit.step + 1}` },
        h('strong', {}, `${hit.lesson.title} · ${t('sceneN', { n: hit.step + 1 })}: ${hit.title}`),
        h('span', { class: 'snippet' }, hit.snippet[0], h('mark', {}, hit.snippet[1]), hit.snippet[2]))))));
    if (!grid.childElementCount && !hits.length) grid.append(h('p', { class: 'empty' }, t('noMatch')));
  }

  search.addEventListener('input', () => {
    query = search.value;
    renderGrid();
  });

  // ----- progress -----
  const progress = getAllProgress();
  const doneCount = all.filter((l) => progress[l.id]?.done).length;
  const lastVisited = Object.entries(progress)
    .filter(([id, p]) => !p.done && all.some((l) => l.id === id))
    .sort((a, b) => (b[1].at ?? 0) - (a[1].at ?? 0))[0];
  const continueLesson = lastVisited ? all.find((l) => l.id === lastVisited[0]) : undefined;
  const { best, certs } = readExamStats();
  const totalScenes = all.reduce((n, l) => n + l.steps.length, 0);

  const stat = (value: string, label: string) => h('div', { class: 'stat' }, h('div', { class: 'stat-val' }, value), h('div', { class: 'stat-label' }, label));
  const liveCap = h('span', { class: 'live-text' });
  const liveNum = h('span', { class: 'live-num' });
  const hero = heroScene((txt, i, n) => {
    liveCap.textContent = txt;
    liveNum.textContent = `${i + 1}/${n}`;
  });

  // topic ticker: two rows drifting in opposite directions
  const freq = new Map<string, number>();
  for (const t of all.flatMap((l) => l.tags ?? [])) if (t.length < 22) freq.set(t, (freq.get(t) ?? 0) + 1);
  // The 160 most used topics; the ticker stays readable and light on the page.
  const tags = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 160).map(([t]) => t);
  const half = Math.ceil(tags.length / 2);
  const row = (items: string[], dir: string) => {
    const chunk = items.map((x) => h('span', { class: 'tick' }, `# ${x}`));
    return h('div', { class: `ticker-row ${dir}`, 'aria-hidden': 'true' }, h('div', { class: 'ticker-track', style: `animation-duration: ${Math.round(items.length * (dir === 'left' ? 3.6 : 4.2))}s` }, ...chunk, ...chunk.map((c) => c.cloneNode(true) as HTMLElement)));
  };
  const ticker = h('section', { class: 'ticker', 'aria-label': 'Topics covered' }, row(tags.slice(0, half), 'left'), row(tags.slice(half), 'right'));

  // daily challenge: one quiz question per day, the same for everyone
  const pool = all.flatMap((l) => (l.quiz ?? []).map((q) => ({ q, l })));
  const daily = pool[dailyIndex(pool.length)];
  const dailyCard = h('section', { class: 'daily' });
  const drawDaily = () => {
    if (!daily) return;
    const done = dailyDone();
    const fb = h('p', { class: 'daily-feedback', 'aria-live': 'polite' });
    const opts = daily.q.options.map((o, oi) => h('button', { class: 'opt', disabled: !!done, onclick: () => {
      const ok = oi === daily.q.answer;
      award({ type: 'daily', correct: ok });
      opts.forEach((b, bi) => { b.disabled = true; b.classList.toggle('correct', bi === daily.q.answer); });
      if (!ok) opts[oi].classList.add('wrong');
      fb.replaceChildren(h('strong', {}, ok ? 'Nailed it. +25 XP' : 'Not this time. +5 XP for trying'), ' ', daily.q.explanation, ' ', h('a', { href: `#/l/${daily.l.id}` }, `Learn it in “${daily.l.title}” →`));
      journeySlot.replaceChildren(journeyCard());
    } }, o));
    if (done) {
      opts.forEach((b, bi) => b.classList.toggle('correct', bi === daily.q.answer));
      fb.replaceChildren(h('strong', {}, done.correct ? 'Solved today.' : 'Answered today.'), ' Come back tomorrow for a new one. ', h('a', { href: `#/l/${daily.l.id}` }, `Revisit “${daily.l.title}” →`));
    }
    dailyCard.replaceChildren(
      h('div', { class: 'daily-head' }, h('span', { class: 'eyebrow-sm' }, icon('puzzle', 15), 'Daily challenge'), h('span', { class: 'daily-track' }, daily.l.track)),
      h('p', { class: 'daily-q' }, rich(daily.q.question)),
      h('div', { class: 'daily-opts' }, ...opts),
      fb);
  };
  drawDaily();
  const journeySlot = h('div', { class: 'journey-slot' }, journeyCard());

  const trackTiles = h('div', { class: 'track-tiles' }, ...paths.filter((p) => tracks.includes(p.track)).map((p) => {
    const items = p.lessons;
    const done = items.filter((l) => progress[l.id]?.done).length;
    const scenes = items.reduce((n, l) => n + l.steps.length, 0);
    const hue = Math.round((paths.indexOf(p) * 360) / Math.max(1, paths.length) + 200) % 360;
    return h('a', { class: 'track-tile', 'data-track': p.track, style: `--h:${hue}`, href: `#/path/${encodeURIComponent(p.track)}` },
      h('span', { class: 'tile-top' },
        h('span', { class: 'tile-icon tile-emoji', 'aria-hidden': 'true' }, TRACK_EMOJI[p.track] ?? '📘'),
        done ? h('span', { class: 'tile-done' }, `${done}/${items.length}`) : null),
      h('span', { class: 'tile-name' }, p.track),
      p.blurb ? h('span', { class: 'tile-blurb' }, p.blurb) : null,
      h('span', { class: 'tile-meta' }, `${p.modules.length} module${p.modules.length === 1 ? '' : 's'} · ${num(items.length)} lesson${items.length === 1 ? '' : 's'} · ${num(scenes)} scenes`),
      h('span', { class: 'bar', 'aria-hidden': 'true' }, h('span', { style: `width:${items.length ? (done / items.length) * 100 : 0}%` })),
      h('span', { class: 'tile-cta' }, 'View modules', icon('chevron', 14)));
  }));

  const explore = h('section', { class: 'explore' },
    h('h2', { class: 'section-title' }, 'Beyond the lessons'),
    h('div', { class: 'explore-grid' },
      exploreCard('#/playground', 'blueprint', 'Blueprint Lab', 'Sketch any system and get an instant check-up on latency, uptime and cost. Then take on 8 system design interview challenges with live requirement checks and star ratings.', 'Open the lab', true),
      exploreCard('#/interview', 'chat', 'Interview prep', 'Interview questions for every field with written answers, a checklist of what a strong answer covers and a timed mock interview. Then take the exam.', 'Start preparing'),
      exploreCard('#/glossary', 'book', 'Glossary', 'Every term from the lessons in plain words, each linked to the lesson where you can watch it work. Press Ctrl K to search everything.', 'Browse terms'),
      exploreCard('#/playground/outages', 'alert', 'Outage drills', 'You are on call and an alert fires. Investigate, name the root cause and fix it while customer impact grows, then read the postmortem.', 'Start a drill'),
      exploreCard('#/certification', 'award', 'Credentials', 'A timed exam for every learning path. Pass with 80% to get a certificate with a verify link and QR code, ready to add to LinkedIn.', 'See the exams'),
      exploreCard('#/track/Stories', 'book', 'Story mode', 'Whole systems told as short stories: a bakery, a hotel, a lighthouse and a newsroom of agents.', 'Read a story'),
      exploreCard('#/test', 'target', 'Practice arena', 'Mix questions from any paths, practise with instant explanations, or race the clock in exam mode.', 'Start practising'),
      exploreCard('#/studio', 'wrench', 'Lesson Studio', 'Write your own animated lesson in JSON with live checks and a preview, then share it with a pull request.', 'Open the Studio')));

  root.replaceChildren(
    h('div', { class: 'home' },
      topBar(initialTrack === 'Stories' ? 'stories' : 'learn'),
      h('header', { class: 'hero hero-band' },
        h('div', { class: 'aurora', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
        h('div', { class: 'hero-text' },
          h('div', { class: 'presents' }, brandMark(22), `${BRAND.name} presents`, h('span', { class: 'oss' }, 'Open source')),
          h('h1', {}, t('heroA'), h('em', {}, t('heroEm')), t('heroB')),
          h('p', { class: 'lede' }, t('lede')),
          h('div', { class: 'hero-actions' },
            h('a', { class: 'btn primary big', href: continueLesson ? `#/l/${continueLesson.id}/${(progress[continueLesson.id]?.step ?? 0) + 1}` : `#/l/${all[0]?.id}` }, icon('play', 18), continueLesson ? 'Resume learning' : t('start')),
            h('a', { class: 'btn glass big', href: '#/playground' }, icon('blueprint', 20), 'Try the Blueprint Lab')),
          h('div', { class: 'stats-row' },
            stat(num(paths.reduce((n, p) => n + p.modules.length, 0)), 'modules'),
            stat(num(all.length), 'lessons'),
            stat(num(totalScenes), 'animated scenes'),
            stat(`${num(doneCount)}/${num(all.length)}`, 'completed'))),
        h('div', { class: 'hero-art' }, hero.el, h('div', { class: 'hero-caption' }, h('span', { class: 'live-dot' }, 'LIVE'), liveCap, liveNum))),
      ticker,
      continueLesson || best || certs
        ? h('section', { class: 'continue-card' },
            h('span', { class: 'continue-icon', 'aria-hidden': 'true' }, icon('play', 20)),
            h('div', { class: 'continue-text' },
              h('div', { class: 'eyebrow-sm' }, continueLesson ? 'Continue where you left off' : 'Your progress'),
              h('div', { class: 'continue-title' }, continueLesson ? continueLesson.title : `${doneCount} lessons completed`),
              h('div', { class: 'continue-meta' }, `${num(doneCount)} lessons done · best exam ${best ? `${best}%` : 'none yet'} · ${num(certs)} certificate${certs === 1 ? '' : 's'}`)),
            continueLesson ? h('a', { class: 'btn primary', href: `#/l/${continueLesson.id}/${(progress[continueLesson.id]?.step ?? 0) + 1}` }, 'Resume') : h('a', { class: 'btn primary', href: '#/test' }, 'Take an exam'))
        : null,
      h('div', { class: 'home-row' }, journeySlot, dailyCard),
      h('section', { class: 'pick-topic' },
        h('h2', { class: 'section-title' }, 'Choose your path'),
        h('p', { class: 'section-sub' }, `${num(tracks.length)} learning paths and ${num(all.length)} lessons, from LLM basics to system design. Every lesson is a short animated story you can pause, replay and test yourself on.`),
        trackTiles),
      lessonsSection,
      explore,
      siteFooter()));
  lessonsSection.append(
    h('h2', { class: 'section-title' }, 'All lessons'),
    h('div', { class: 'filters' }, search, chips, filterNote),
    sceneHits,
    grid);
  renderChips();
  renderGrid();
  if (initialTrack) requestAnimationFrame(() => lessonsSection.scrollIntoView({ block: 'start' }));
  else {
    let back: string | null = null;
    try { back = sessionStorage.getItem('flowbook:back-to'); sessionStorage.removeItem('flowbook:back-to'); } catch { /* storage blocked */ }
    if (back) requestAnimationFrame(() => (root.querySelector(back === 'lessons' ? '#lessons' : '.pick-topic') as HTMLElement | null)?.scrollIntoView({ block: 'start' }));
  }
  return () => hero.stop();
}
