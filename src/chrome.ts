// Shared page chrome: brand logo, language and theme switches, footer, shortcuts dialog, clipboard helper.
import { h } from './dom';
import { icon } from './icons';
import { rankVoices } from './narration';
import { BRAND, DEVELOPER, APP_NAME, REPO_URL, LINKEDIN_URL, GITHUB_PROFILE_URL } from './config';
import { getPrefs, savePrefs, type Theme, type Prefs } from './store';
import { t } from './i18n';

/** Full wordmark; swaps to a light-text version in dark mode (via CSS). */
export function brandLogo(cls = '') {
  return h(
    'span',
    { class: `brand-logo ${cls}` },
    h('img', { class: 'logo-light', src: BRAND.logoLight, alt: BRAND.name, width: 900, height: 256, decoding: 'async' }),
    h('img', { class: 'logo-dark', src: BRAND.logoDark, alt: '', 'aria-hidden': 'true', width: 900, height: 256, decoding: 'async' }),
  );
}

export function brandMark(size = 32) {
  return h('img', { class: 'brand-mark', src: BRAND.mark, alt: BRAND.name, width: size, height: size });
}

export const PALETTES = [
  { id: 'aurora', name: 'Aurora', note: 'brand · blue to violet', swatch: ['#00c2ff', '#2f5bff', '#7b2cff'] },
  { id: 'lagoon', name: 'Lagoon', note: 'calm teal', swatch: ['#22d3ee', '#0d9488', '#115e59'] },
  { id: 'sunset', name: 'Sunset', note: 'warm coral', swatch: ['#fbbf24', '#f97316', '#e11d48'] },
  { id: 'meadow', name: 'Meadow', note: 'fresh green', swatch: ['#a3e635', '#16a34a', '#166534'] },
  { id: 'orchid', name: 'Orchid', note: 'violet and pink', swatch: ['#f0abfc', '#c026d3', '#7c3aed'] },
  { id: 'slate', name: 'Slate', note: 'quiet mono', swatch: ['#cbd5e1', '#64748b', '#1e293b'] },
] as const;

export const FONTS = [
  { id: 'inter', name: 'Inter', stack: "Inter, ui-sans-serif, system-ui, sans-serif", google: '' },
  { id: 'system', name: 'System UI', stack: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", google: '' },
  { id: 'nunito', name: 'Nunito', stack: "Nunito, ui-rounded, system-ui, sans-serif", google: 'Nunito:wght@400;600;700;800' },
  { id: 'grotesk', name: 'Space Grotesk', stack: "'Space Grotesk', system-ui, sans-serif", google: 'Space+Grotesk:wght@400;500;600;700' },
  { id: 'serif', name: 'Source Serif', stack: "'Source Serif 4', Georgia, serif", google: 'Source+Serif+4:wght@400;600;700' },
  { id: 'mono', name: 'JetBrains Mono', stack: "'JetBrains Mono', ui-monospace, monospace", google: 'JetBrains+Mono:wght@400;600;700' },
] as const;

const loadedFonts = new Set<string>();
function loadFont(family: string) {
  if (!family || loadedFonts.has(family)) return;
  loadedFonts.add(family);
  document.head.append(h('link', { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${family}&display=swap` }));
}

/** Applies theme, palette, font and text size from the saved preferences. */
export function applyTheme() {
  const p = getPrefs();
  const root = document.documentElement;
  if (p.theme === 'auto') delete root.dataset.theme;
  else root.dataset.theme = p.theme;
  root.dataset.palette = PALETTES.some((x) => x.id === p.palette) ? p.palette : 'aurora';
  root.dataset.size = p.textSize;
  const font = FONTS.find((f) => f.id === p.font) ?? FONTS[0];
  loadFont(font.google);
  root.style.setProperty('--font', font.stack);
}

// ---------- top navigation ----------
export type NavId = 'learn' | 'stories' | 'playground' | 'certification' | 'test' | 'studio' | 'interview' | 'glossary';
const NAV: [NavId, string, string][] = [
  ['learn', '#/', 'Learn'],
  ['stories', '#/track/Stories', 'Stories'],
  ['interview', '#/interview', 'Interview'],
  ['glossary', '#/glossary', 'Glossary'],
  ['playground', '#/playground', 'Blueprint Lab'],
  ['test', '#/test', 'Practice'],
  ['certification', '#/certification', 'Credentials'],
  ['studio', '#/studio', 'Studio'],
];
const NAV_ICON: Record<NavId, string> = { learn: 'compass', stories: 'book', playground: 'blueprint', certification: 'award', test: 'target', studio: 'wrench', interview: 'chat', glossary: 'glossary' };

/** The site-wide top bar: logo, page links and the customise / theme buttons. */
/** A "Skip to content" link: the first stop for keyboard users. Moves focus to the page's main heading. */
export function skipLink() {
  return h('a', { class: 'skip-link', href: '#', onclick: (e: Event) => {
    e.preventDefault();
    const target = document.querySelector<HTMLElement>('main h1, main h2, .page-hero h1, h1');
    if (target) {
      target.tabIndex = -1;
      target.focus();
    }
  } }, 'Skip to content');
}

/** Opens a GitHub issue with the feedback form, so every comment lands where the project is tracked. */
export const FEEDBACK_URL = `${REPO_URL}/issues/new?template=feedback.md`;

export function topBar(active: NavId) {
  return h('div', { class: 'topbar' },
    skipLink(),
    h('a', { href: '#/', class: 'topbar-brand', 'aria-label': APP_NAME }, brandLogo('small')),
    h('nav', { class: 'topbar-nav pill-nav', 'aria-label': 'Main' },
      ...NAV.map(([id, href, label]) => h('a', { href, class: id === active ? 'on' : '', 'aria-current': id === active ? 'page' : null, 'data-nav': id, title: label }, h('span', { class: 'nav-glyph', 'aria-hidden': 'true' }, icon(NAV_ICON[id], 15)), label))),
    h('div', { class: 'topbar-actions' },
      h('button', { class: 'icon-btn search-btn', title: 'Search (Ctrl K)', 'aria-label': 'Search (Ctrl K)', onclick: () => { void import('./palette').then((m) => m.openPalette()); } }, icon('search')),
      h('button', { class: 'icon-btn', title: t('shortcuts'), 'aria-label': t('shortcuts'), onclick: () => openShortcuts() }, icon('keyboard')),
      customiseButton(),
      themeButton(),
      h('a', { class: 'btn primary small feedback-btn', href: FEEDBACK_URL, target: '_blank', rel: 'noopener', 'aria-label': 'Share feedback (opens GitHub)', title: 'Share feedback' }, icon('feedback', 16), h('span', { class: 'feedback-label' }, 'Share feedback'))));
}

export function customiseButton() {
  return h('button', { class: 'icon-btn customise-btn', title: 'Make it yours (C)', 'aria-label': 'Make it yours', onclick: () => openCustomise() }, icon('palette'));
}

// ---------- customise panel ----------
let drawer: HTMLElement | null = null;
const listeners = new Set<() => void>();
/** Called after any customise change, so open pages (e.g. the player) can react. */
export function onPrefsChange(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const changed = (patch: Partial<Prefs>) => {
  savePrefs(patch);
  applyTheme();
  listeners.forEach((fn) => fn());
};

function englishVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  return rankVoices(speechSynthesis.getVoices()).filter((v) => v.lang.toLowerCase().startsWith('en')).slice(0, 12);
}

export function openCustomise() {
  if (drawer) return;
  const close = () => {
    drawer?.remove();
    drawer = null;
    window.removeEventListener('keydown', onKey, true);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };
  const body = h('div', { class: 'cz-body' });
  const section = (title: string, extra: string, ...kids: (Node | null)[]) =>
    h('section', { class: 'cz-sec' }, h('h3', {}, title, extra ? h('small', {}, extra) : null), ...kids);

  function draw() {
    const p = getPrefs();
    const voices = englishVoices();
    const opt = (on: boolean, attrs: Record<string, unknown>, ...kids: (Node | string)[]) =>
      h('button', { ...attrs, class: `cz-opt${on ? ' on' : ''} ${String(attrs.class ?? '')}`, 'aria-pressed': String(on) }, ...kids);
    body.replaceChildren(
      section('Colour palette', '',
        h('div', { class: 'cz-grid three' }, ...PALETTES.map((pal) => opt(p.palette === pal.id, { 'data-palette': pal.id, onclick: () => { changed({ palette: pal.id }); draw(); } },
          h('span', { class: 'cz-swatch' }, ...pal.swatch.map((c) => h('i', { style: `background:${c}` }))),
          h('strong', {}, pal.name), h('small', {}, pal.note))))),
      section('Appearance', '',
        h('div', { class: 'cz-seg' }, ...(['auto', 'light', 'dark'] as Theme[]).map((th) => opt(p.theme === th, { 'data-theme-opt': th, onclick: () => { changed({ theme: th }); draw(); } },
          icon(THEME_ICON[th], 16), `${th[0].toUpperCase()}${th.slice(1)}`)))),
      section('Narrator voice', voices.length ? 'tap to hear a sample' : '',
        voices.length
          ? h('div', { class: 'cz-grid two' },
              opt(!p.voiceName, { onclick: () => { changed({ voiceName: '' }); draw(); } }, h('strong', {}, 'Automatic'), h('small', {}, 'best English voice')),
              ...voices.map((v) => opt(p.voiceName === v.name, { onclick: () => { changed({ voiceName: v.name }); sample(v); draw(); } },
                h('strong', {}, v.name.replace(/^(Microsoft|Google)\s+/, '')), h('small', {}, `${v.lang}${v.localService ? ' · on device' : ' · online'}`))))
          : h('p', { class: 'cz-note' }, 'speechSynthesis' in window ? 'Voices are still loading. Reopen this panel in a moment.' : 'This browser has no built-in speech, so lessons show text only.')),
      section('Font', '',
        h('div', { class: 'cz-grid three' }, ...FONTS.map((f) => opt(p.font === f.id, { 'data-font': f.id, onclick: () => { changed({ font: f.id }); draw(); } },
          h('span', { class: 'cz-aa', style: `font-family:${f.stack}` }, 'Aa'), h('small', {}, f.name))))),
      h('div', { class: 'cz-row' },
        section('Diagram style', '',
          h('div', { class: 'cz-seg' },
            opt(!p.view3d, { 'data-style': 'flat', onclick: () => { changed({ view3d: false }); draw(); } }, 'Flat'),
            opt(p.view3d, { 'data-style': 'iso', onclick: () => { changed({ view3d: true }); draw(); } }, 'Isometric 3D'))),
        section('Text size', '',
          h('div', { class: 'cz-seg' }, ...(['s', 'm', 'l'] as const).map((z) => opt(p.textSize === z, { 'data-size': z, onclick: () => { changed({ textSize: z }); draw(); } }, z.toUpperCase()))))),
      h('div', { class: 'cz-row' },
        section('Captions', '', h('div', { class: 'cz-seg' },
          opt(p.captions, { onclick: () => { changed({ captions: true }); draw(); } }, 'On'),
          opt(!p.captions, { onclick: () => { changed({ captions: false }); draw(); } }, 'Off'))),
        section('Autopilot', 'scenes advance by themselves', h('div', { class: 'cz-seg' },
          opt(p.guided, { onclick: () => { changed({ guided: true }); draw(); } }, 'On'),
          opt(!p.guided, { onclick: () => { changed({ guided: false }); draw(); } }, 'Off')))),
      h('div', { class: 'cz-row' },
        section('Predict what happens next', 'quick questions before some scenes', h('div', { class: 'cz-seg' },
          opt(p.predict !== false, { 'data-predict': 'on', onclick: () => { changed({ predict: true }); draw(); } }, 'On'),
          opt(p.predict === false, { 'data-predict': 'off', onclick: () => { changed({ predict: false }); draw(); } }, 'Off')))),
      h('button', { class: 'btn small cz-reset', onclick: () => { changed({ palette: 'aurora', font: 'inter', textSize: 'm', voiceName: '', captions: true, guided: false, view3d: false, theme: 'auto', predict: true }); draw(); } }, icon('replay', 16), 'Reset to defaults'));
  }
  function sample(v: SpeechSynthesisVoice) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(`Hi, I'm ${v.name.split(/[\s-]/)[0] || 'your narrator'}. Let's see how it really works.`);
      u.voice = v;
      u.lang = v.lang;
      speechSynthesis.speak(u);
    } catch {
      /* speech unavailable */
    }
  }
  draw();
  if ('speechSynthesis' in window && !englishVoices().length) speechSynthesis.addEventListener('voiceschanged', () => drawer && draw(), { once: true });

  const closeBtn = h('button', { class: 'icon-btn', 'aria-label': t('close'), onclick: close }, icon('x'));
  drawer = h('div', { class: 'cz-backdrop', onclick: (e: Event) => { if (e.target === drawer) close(); } },
    h('aside', { class: 'cz-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Make it yours' },
      h('header', { class: 'cz-head' }, h('div', {}, h('h2', {}, icon('palette', 20), 'Make it yours'), h('p', { class: 'muted small' }, 'Saved in this browser. Press C anytime.')), closeBtn),
      body));
  document.body.append(drawer);
  window.addEventListener('keydown', onKey, true);
  closeBtn.focus();
}

const THEME_ICON: Record<Theme, string> = { auto: 'contrast', light: 'sun', dark: 'moon' };
const THEME_NEXT: Record<Theme, Theme> = { auto: 'light', light: 'dark', dark: 'auto' };

export function themeButton() {
  const btn = h('button', { class: 'icon-btn theme-btn' });
  const paint = () => {
    const th = getPrefs().theme;
    btn.replaceChildren(icon(THEME_ICON[th]));
    const mode = t(th === 'auto' ? 'themeAuto' : th === 'light' ? 'themeLight' : 'themeDark');
    btn.title = t('themeTitle', { mode });
    btn.setAttribute('aria-label', btn.title);
  };
  btn.addEventListener('click', () => {
    changed({ theme: THEME_NEXT[getPrefs().theme] });
    paint();
  });
  paint();
  return btn;
}

export function siteFooter() {
  const ext = (href: string, label: string) => h('a', { href, target: '_blank', rel: 'noopener' }, label);
  const col = (title: string, ...links: Node[]) => h('nav', { class: 'footer-col', 'aria-label': title }, h('h3', {}, title), h('ul', {}, ...links.map((a) => h('li', {}, a))));
  return h('footer', { class: 'site-footer' },
    h('div', { class: 'footer-top' },
      h('div', { class: 'footer-brand' },
        h('a', { href: '#/', class: 'footer-logo', 'aria-label': APP_NAME }, brandLogo('small')),
        h('p', { class: 'footer-tag' }, 'Animated, narrated lessons on how software and AI systems really work. Free and open source.'),
        h('p', { class: 'dev' }, `${t('developedBy')} `, LINKEDIN_URL ? h('a', { href: LINKEDIN_URL, target: '_blank', rel: 'noopener', class: 'dev-link' }, h('strong', {}, DEVELOPER)) : h('strong', {}, DEVELOPER)),
        h('div', { class: 'social-row', role: 'list', 'aria-label': 'Find us online' },
          ...([
            [LINKEDIN_URL, 'linkedin', `${DEVELOPER} on LinkedIn`, 'li'],
            [GITHUB_PROFILE_URL, 'branch', `${DEVELOPER} on GitHub`, 'gh'],
            [REPO_URL, 'star2', 'Star the project on GitHub', 'star'],
            [FEEDBACK_URL, 'feedback', 'Share feedback', 'fb'],
          ] as [string, string, string, string][]).filter(([href]) => !!href).map(([href, ic, label, tone]) =>
            h('a', { class: `social-btn tone-${tone}`, href, target: '_blank', rel: 'noopener', role: 'listitem', 'aria-label': label, title: label }, icon(ic, 18))))),
      col('Learn', h('a', { href: '#/' }, 'Learning paths'), h('a', { href: '#/interview' }, 'Interview prep'), h('a', { href: '#/glossary' }, 'Glossary'), h('a', { href: '#/track/Stories' }, 'Story mode'), h('a', { href: '#/test' }, 'Practice arena'), h('a', { href: '#/certification' }, 'Credentials')),
      col('Build', h('a', { href: '#/playground' }, 'Blueprint Lab'), h('a', { href: '#/playground/challenges' }, 'Interview challenges'), h('a', { href: '#/playground/outages' }, 'Outage drills'), h('a', { href: '#/studio' }, 'Lesson Studio'), ext(`${REPO_URL}/blob/main/CONTRIBUTING.md`, 'Contribute a lesson')),
      col('Project', h('a', { href: '#/about' }, 'About'), ext(REPO_URL, 'GitHub'), ext(`${REPO_URL}/blob/main/docs/CURRICULUM.md`, 'Roadmap'), ext(`${REPO_URL}/issues/new?template=lesson-request.md`, 'Suggest a topic'), ext(FEEDBACK_URL, 'Share feedback'), h('a', { href: '#', onclick: (e: Event) => { e.preventDefault(); openShortcuts(); } }, t('shortcuts')))),
    h('div', { class: 'footer-bottom' },
      h('span', {}, `© 2026 ${DEVELOPER} · ${APP_NAME} by ${BRAND.name}`),
      h('span', { class: 'footer-legal' },
        ext(`${REPO_URL}/blob/main/LICENSE`, t('mit')),
        ext(`${REPO_URL}/blob/main/LICENSE-CONTENT.md`, 'Lessons CC BY-NC-SA 4.0'),
        ext(`${REPO_URL}/blob/main/NOTICE.md`, 'Notice & trademarks'))));
}

let dialogOpen: HTMLElement | null = null;

export function openShortcuts() {
  if (dialogOpen) return;
  const rows: [string, Parameters<typeof t>[0]][] = [
    ['Space', 'kSpace'], ['← →', 'kArrows'], ['R', 'kR'], ['N', 'kN'], ['G', 'kG'], ['C', 'kC'], ['3', 'k3'], ['0', 'k0'], ['F', 'kF'], ['Esc', 'kEsc'], ['?', 'kQ'],
  ];
  const close = () => {
    dialogOpen?.remove();
    dialogOpen = null;
    window.removeEventListener('keydown', onKey, true);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === '?') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };
  const closeBtn = h('button', { class: 'btn', onclick: close }, t('close'));
  dialogOpen = h(
    'div',
    { class: 'modal-backdrop', onclick: (e: Event) => { if (e.target === dialogOpen) close(); } },
    h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('shortcuts') },
      h('h2', {}, `⌨️ ${t('shortcuts')}`),
      h('table', { class: 'keys' }, ...rows.map(([k, d]) => h('tr', {}, h('td', {}, h('kbd', {}, k)), h('td', {}, t(d))))),
      closeBtn),
  );
  document.body.append(dialogOpen);
  window.addEventListener('keydown', onKey, true);
  closeBtn.focus();
}

/** Copies text; falls back to showing it in a prompt-like box when the clipboard is unavailable. */
export async function copyText(text: string, feedback: HTMLElement) {
  try {
    await navigator.clipboard.writeText(text);
    feedback.textContent = t('copied');
  } catch {
    feedback.replaceChildren(t('copyFail'), ' ', h('input', { class: 'copy-fallback', value: text, readonly: true, onfocus: (e: Event) => (e.target as HTMLInputElement).select() }));
    return;
  }
  setTimeout(() => (feedback.textContent = ''), 2500);
}
