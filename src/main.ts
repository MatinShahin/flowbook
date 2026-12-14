import './styles.css';
import { lessons, loadLesson } from './lessons';
import { renderHome } from './home';
import { applyTheme, openCustomise } from './chrome';
import { installPalette } from './palette';

// Pages other than the home page are separate chunks, loaded on first visit.
const pages = {
  player: () => import('./player'),
  studio: () => import('./studio'),
  exam: () => import('./exam'),
  certification: () => import('./certification'),
  credential: () => import('./credential'),
  playground: () => import('./playground'),
  about: () => import('./about'),
  interview: () => import('./interview'),
  glossary: () => import('./glossary'),
  path: () => import('./pathpage'),
};

const app = document.getElementById('app')!;

// Every page gets exactly one main landmark for screen readers and the skip link. Lesson pages
// render their own <main>; other pages mark their root element, and re-renders keep it marked.
function markMainLandmark() {
  const root = app.firstElementChild as HTMLElement | null;
  if (!root) return;
  if (root.querySelector('main') || root.matches('main')) {
    if (root.getAttribute('role') === 'main') root.removeAttribute('role');
    return;
  }
  if (root.getAttribute('role') !== 'main') root.setAttribute('role', 'main');
}
new MutationObserver(markMainLandmark).observe(app, { childList: true });
let cleanup: (() => void) | null = null;

// Routes:  #/              → lesson index
//          #/l/<id>/<n>    → lesson <id>, scene n (1-based)
//          #/test          → Test yourself (practice / exam)
//          #/studio        → Lesson Studio
//          #/draft/<n>     → play the Studio draft
//          #/embed/<id>/<n> → minimal player for iframes
//          #/track/<name>  → home, filtered to one track
//          #/certification → exam cards per learning path
//          #/playground    → architecture design playground
let routeToken = 0;
const loadingView = () => {
  const el = document.createElement('div');
  el.className = 'route-loading';
  el.setAttribute('role', 'status');
  el.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Loading lesson…</span>';
  return el;
};

async function route() {
  const myToken = ++routeToken;
  const stale = () => myToken !== routeToken;
  applyTheme();
  cleanup?.();
  cleanup = null;
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  // Real page addresses (pre-rendered for search engines) map onto the same routes:
  //   /lessons/<id>/  → lesson,   /about/ → about.   A #route always wins.
  if (!parts.length) {
    const m = location.pathname.match(/\/lessons\/([a-z0-9-]+)\/?$/);
    if (m) parts.push('l', m[1]);
    else if (/\/about\/?$/.test(location.pathname)) parts.push('about');
    else if (/\/glossary\/?$/.test(location.pathname)) parts.push('glossary');
    else {
      const iv = location.pathname.match(/\/interview(?:\/([a-z0-9-]+))?\/?$/);
      if (iv) parts.push('interview', ...(iv[1] ? [iv[1]] : []));
    }
  }
  const step = (parseInt(parts[2] ?? parts[1] ?? '1', 10) || 1) - 1;
  window.scrollTo(0, 0);

  if ((parts[0] === 'l' || parts[0] === 'embed') && parts[1]) {
    const embed = parts[0] === 'embed';
    const token = myToken;
    const at = (parseInt(parts[2] ?? '1', 10) || 1) - 1;
    if (!app.querySelector('.lesson')) app.replaceChildren(loadingView());
    const lesson = await loadLesson(parts[1]);
    if (token !== routeToken) return; // the user navigated away while it loaded
    if (lesson) {
      document.documentElement.classList.toggle('is-embed', embed);
      const { renderLesson } = await pages.player();
      if (token !== routeToken) return;
      cleanup = renderLesson(app, lesson, at, embed ? { embed: true } : {});
      return;
    }
  }
  document.documentElement.classList.remove('is-embed');
  if (parts[0] === 'test') {
    // #/test/<practice|exam>/<track|all>[/<count>] starts straight away
    const mode = parts[1] === 'exam' || parts[1] === 'practice' ? (parts[1] as 'exam' | 'practice') : undefined;
    const tr = parts[2] ? decodeURIComponent(parts[2]) : '';
    const preset = mode && tr
      ? { mode, tracks: tr === 'all' ? [...new Set(lessons.map((l) => l.track))] : [tr], count: parseInt(parts[3] ?? '0', 10) || 0 }
      : undefined;
    const { renderExam } = await pages.exam();
    if (stale()) return;
    cleanup = renderExam(app, preset);
    return;
  }
  if (parts[0] === 'interview') {
    const { renderInterview } = await pages.interview();
    if (stale()) return;
    cleanup = renderInterview(app, parts[1], parts[2]);
    return;
  }
  if (parts[0] === 'glossary') {
    const { renderGlossary } = await pages.glossary();
    if (stale()) return;
    cleanup = renderGlossary(app, parts[1]);
    return;
  }
  if (parts[0] === 'about') {
    const { renderAbout } = await pages.about();
    if (stale()) return;
    cleanup = renderAbout(app);
    return;
  }
  if (parts[0] === 'verify') {
    const { renderVerify } = await pages.credential();
    if (stale()) return;
    cleanup = renderVerify(app, parts[1] ?? '');
    return;
  }
  if (parts[0] === 'certification') {
    const { renderCertification } = await pages.certification();
    if (stale()) return;
    cleanup = renderCertification(app);
    return;
  }
  if (parts[0] === 'playground') {
    const { renderPlayground } = await pages.playground();
    if (stale()) return;
    cleanup = renderPlayground(app, parts[1], parts[2]);
    return;
  }
  if (parts[0] === 'studio') {
    const { renderStudio } = await pages.studio();
    if (stale()) return;
    cleanup = renderStudio(app);
    return;
  }
  if (parts[0] === 'draft') {
    const [{ getDraftLesson }, { renderLesson }] = await Promise.all([pages.studio(), pages.player()]);
    if (stale()) return;
    const draft = getDraftLesson();
    if (draft) {
      cleanup = renderLesson(app, draft, step, { base: '#/draft', draft: true });
      return;
    }
    location.replace('#/studio');
    return;
  }
  if (parts[0] === 'path' && parts[1]) {
    const { renderPath } = await pages.path();
    if (stale()) return;
    cleanup = renderPath(app, decodeURIComponent(parts[1]));
    return;
  }
  if (parts[0] === 'track' && parts[1]) {
    cleanup = renderHome(app, lessons, decodeURIComponent(parts[1]));
    return;
  }
  cleanup = renderHome(app, lessons);
}

window.addEventListener('hashchange', route);
// "C" opens the customise panel anywhere (except while typing).
window.addEventListener('keydown', (e) => {
  const tg = e.target;
  if (tg instanceof HTMLInputElement || tg instanceof HTMLTextAreaElement || tg instanceof HTMLSelectElement || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'c' || e.key === 'C') openCustomise();
});
installPalette();
route();
