// About Flowbook: who makes it, how lessons are made and checked, privacy and licences.
import { h } from './dom';
import { APP_NAME, BRAND, DEVELOPER, LINKEDIN_URL, REPO_URL } from './config';
import { topBar, siteFooter } from './chrome';
import { icon } from './icons';
import { lessons, paths } from './lessons';

export function renderAbout(root: HTMLElement): () => void {
  document.title = `About · ${APP_NAME}`;
  const scenes = lessons.reduce((n, l) => n + l.steps.length, 0);
  const ext = (href: string, ...kids: (Node | string)[]) => h('a', { href, target: '_blank', rel: 'noopener' }, ...kids);
  const card = (ic: string, title: string, ...body: (Node | string)[]) =>
    h('article', { class: 'about-card' }, h('span', { class: 'about-ico', 'aria-hidden': 'true' }, icon(ic, 22)), h('h3', {}, title), h('p', {}, ...body));

  root.replaceChildren(h('div', { class: 'cert-page about-page' },
    topBar('learn'),
    h('header', { class: 'page-hero' },
      h('div', { class: 'eyebrow-sm' }, 'About'),
      h('h1', {}, 'Why Flowbook exists'),
      h('p', { class: 'lede' }, 'Most explanations of how software works are walls of text or static boxes and arrows. Flowbook shows the system moving: every request, token and retry, one narrated scene at a time, so the idea sticks.')),
    h('section', { class: 'about-stats' },
      ...[[String(lessons.length), 'lessons'], [String(paths.length), 'learning paths'], [String(scenes), 'animated scenes'], ['0', 'trackers or accounts']].map(([v, l]) => h('div', { class: 'stat' }, h('div', { class: 'stat-val' }, v), h('div', { class: 'stat-label' }, l)))),
    h('section', { class: 'about-maker' },
      h('div', {},
        h('div', { class: 'eyebrow-sm' }, 'Made by'),
        h('h2', {}, DEVELOPER),
        h('p', {}, `${DEVELOPER} designs and builds ${APP_NAME} under the ${BRAND.name} name. Every lesson, illustration and line of code is original work, written to explain systems the way engineers actually reason about them.`),
        h('div', { class: 'about-links' },
          LINKEDIN_URL ? h('a', { class: 'btn linkedin', href: LINKEDIN_URL, target: '_blank', rel: 'noopener' }, icon('linkedin', 18), 'Connect on LinkedIn') : null,
          h('a', { class: 'btn', href: REPO_URL, target: '_blank', rel: 'noopener' }, icon('code', 16), 'Source on GitHub')))),
    h('h2', { class: 'section-title' }, 'How lessons are made'),
    h('section', { class: 'about-grid' },
      card('pencil', 'Written from first principles', 'Each lesson starts from a concrete situation, then shows the mechanism step by step. Nothing is copied from other courses or sites.'),
      card('book', 'Backed by primary sources', 'Every lesson lists further reading from the people who define the technology: RFCs, official documentation and the original papers.'),
      card('shieldCheck', 'Checked automatically', 'A validator checks every diagram and quiz on every change, and browser tests play every scene of every lesson.'),
      card('alert', 'Corrected in the open', 'Found a mistake? Every lesson has a "Report a mistake" link. Fixes are public, and each lesson shows when it was last updated.')),
    h('h2', { class: 'section-title' }, 'Privacy'),
    h('section', { class: 'about-privacy' },
      h('p', {}, h('strong', {}, 'No accounts, no tracking, no ads. '), 'Your progress, XP, badges, certificates and settings are stored only in your own browser (local storage). Nothing is sent to a server, so clearing your browser data resets them.'),
      h('p', {}, 'The page loads its fonts from Google Fonts. Narration uses the speech engine built into your browser.')),
    h('h2', { class: 'section-title' }, 'Licences'),
    h('section', { class: 'about-privacy' },
      h('p', {}, 'The code is ', ext(`${REPO_URL}/blob/main/LICENSE`, 'MIT licensed'), '. Lessons are ', ext(`${REPO_URL}/blob/main/LICENSE-CONTENT.md`, 'CC BY-NC-SA 4.0'), ': free to learn from, share and adapt with credit, but not to sell. The AI Innovators name and logo are not covered by either licence (', ext(`${REPO_URL}/blob/main/NOTICE.md`, 'notice'), ').')),
    h('div', { class: 'verify-cta' }, h('a', { class: 'btn primary big', href: '#/' }, icon('play', 18), 'Start learning'), ext(`${REPO_URL}/blob/main/CONTRIBUTING.md`, icon('pencil', 16), 'Write a lesson')),
    siteFooter()));
  return () => {};
}
