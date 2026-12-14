import { h } from './dom';
import { lessons, loadLesson } from './lessons';
import { validateLesson } from './validate.js';
import { drawStaticDiagram } from './diagram';
import { APP_NAME, REPO_URL } from './config';
import type { Lesson } from './types';
import { t } from './i18n';
import { topBar } from './chrome';
import { icon } from './icons';

const DRAFT_KEY = 'flowbook:draft:v1';
let memoryDraft: string | null = null;

export const TEMPLATE: Lesson = {
  id: 'my-new-lesson',
  title: 'My New Lesson',
  track: 'System Design',
  summary: 'One sentence on what the learner will understand.',
  level: 'beginner',
  minutes: 3,
  tags: ['example'],
  objectives: ['Explain **one idea** clearly'],
  metrics: [{ id: 'lat', label: 'Latency' }],
  nodes: [
    { id: 'client', label: 'Client', sub: 'browser', icon: '💻', kind: 'actor', x: 120, y: 225 },
    { id: 'api', label: 'API', sub: 'stateless', icon: '⚙️', kind: 'service', x: 400, y: 225 },
    { id: 'db', label: 'Database', icon: '🗄️', kind: 'store', x: 680, y: 225 },
  ],
  edges: [
    { from: 'client', to: 'api' },
    { from: 'api', to: 'db' },
  ],
  steps: [
    {
      phase: 'scenario',
      title: 'A request arrives',
      narration: 'Describe a **concrete situation** the learner can picture.',
      flows: [{ from: 'client', to: 'api', label: 'GET /items/1' }],
      metrics: { lat: '0 ms' },
    },
    {
      phase: 'how',
      title: 'The API asks the database',
      narration: 'One idea per scene. Keep narration to two or three spoken sentences.',
      keyIdea: 'Put the single most important sentence here.',
      flows: [
        { from: 'api', to: 'db', label: 'SELECT …' },
        { from: 'db', to: 'api', label: 'row', kind: 'response' },
        { from: 'api', to: 'client', label: '200 OK', kind: 'response' },
      ],
      metrics: { lat: { value: '12 ms', tone: 'good' } },
    },
    { phase: 'recap', title: 'Recap', narration: 'Summarise the whole lesson in one or two sentences.', highlight: [] },
  ],
  quiz: [
    {
      question: 'What does the API do after receiving the request?',
      options: ['Nothing', 'Queries the database', 'Restarts'],
      answer: 1,
      explanation: 'It reads the data it needs from the database.',
    },
  ],
};

const pretty = (v: unknown) => JSON.stringify(v, null, 2);

function loadDraft(): string {
  // Browser storage is the source of truth, so a draft sent from the Blueprint Lab is picked up
  // even if the Studio was already opened during this visit. Memory is only the fallback.
  try {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) return (memoryDraft = saved);
  } catch {
    /* storage unavailable */
  }
  if (memoryDraft !== null) return memoryDraft;
  return (memoryDraft = pretty(TEMPLATE));
}

function saveDraft(text: string) {
  memoryDraft = text;
  try {
    localStorage.setItem(DRAFT_KEY, text);
  } catch {
    /* storage unavailable: draft lives in memory for this visit */
  }
}

/** The current draft as a lesson, if it parses and has no errors. */
export function getDraftLesson(): Lesson | null {
  try {
    const l = JSON.parse(loadDraft());
    return validateLesson(l).errors.length ? null : (l as Lesson);
  } catch {
    return null;
  }
}

/** Line and column for a JSON.parse error position, where the engine reports one. */
function parseErrorLocation(text: string, message: string) {
  const m = /position (\d+)/.exec(message);
  if (!m) return '';
  const pos = Number(m[1]);
  const before = text.slice(0, pos).split('\n');
  return ` (line ${before.length}, column ${before[before.length - 1].length + 1})`;
}

export function renderStudio(root: HTMLElement): () => void {
  document.title = `Lesson Studio · ${APP_NAME}`;

  const editor = h('textarea', { class: 'studio-editor', spellcheck: 'false', 'aria-label': 'Lesson JSON', autocapitalize: 'off', autocomplete: 'off' });
  editor.value = loadDraft();

  const status = h('div', { class: 'studio-status', 'aria-live': 'polite' });
  const issues = h('ul', { class: 'studio-issues' });
  const stats = h('div', { class: 'studio-stats' });
  const preview = h('div', { class: 'studio-preview' });
  const copyMsg = h('span', { class: 'studio-msg', 'aria-live': 'polite' });

  const btnPlay = h('a', { class: 'btn primary', href: '#/draft/1' }, icon('play', 16), 'Play draft');
  const startFrom = h(
    'select',
    { class: 'studio-select', 'aria-label': 'Start from' },
    h('option', { value: '' }, 'Load…'),
    h('option', { value: '__template' }, 'Blank template'),
    ...[...new Set(lessons.map((l) => l.track))].map((t) =>
      h('optgroup', { label: t }, ...lessons.filter((l) => l.track === t).map((l) => h('option', { value: l.id }, l.title))),
    ),
  );
  startFrom.addEventListener('change', () => {
    const v = startFrom.value;
    if (!v) return;
    startFrom.value = '';
    void (v === '__template' ? Promise.resolve(TEMPLATE) : loadLesson(v)).then((src) => {
      if (!src) return;
      editor.value = pretty(src);
      onInput();
    });
  });

  const btnFormat = h('button', { class: 'btn', onclick: () => {
    try {
      editor.value = pretty(JSON.parse(editor.value));
      onInput();
    } catch {
      /* status already shows the parse error */
    }
  } }, 'Format');
  const btnCopy = h('button', { class: 'btn', onclick: async () => {
    try {
      await navigator.clipboard.writeText(editor.value);
      copyMsg.textContent = 'Copied ✓';
    } catch {
      editor.select();
      copyMsg.textContent = 'Press Ctrl/⌘+C to copy';
    }
    setTimeout(() => (copyMsg.textContent = ''), 2500);
  } }, 'Copy JSON');
  const btnDownload = h('button', { class: 'btn', onclick: () => {
    let id = 'lesson';
    try {
      id = JSON.parse(editor.value).id || id;
    } catch {
      /* keep default name */
    }
    const a = h('a', { href: URL.createObjectURL(new Blob([editor.value + '\n'], { type: 'application/json' })), download: `${id}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    copyMsg.textContent = `Saved as ${id}.json (if your browser allows downloads)`;
    setTimeout(() => (copyMsg.textContent = ''), 4000);
  } }, 'Download .json');

  let timer = 0;
  function onInput() {
    clearTimeout(timer);
    timer = window.setTimeout(check, 200);
  }

  function check() {
    const text = editor.value;
    saveDraft(text);
    issues.replaceChildren();
    let lesson: Lesson;
    try {
      lesson = JSON.parse(text);
    } catch (e) {
      const msg = (e as Error).message;
      status.className = 'studio-status bad';
      status.textContent = `JSON syntax error${parseErrorLocation(text, msg)}`;
      issues.append(h('li', { class: 'error' }, msg));
      btnPlay.classList.add('disabled');
      btnPlay.setAttribute('aria-disabled', 'true');
      return;
    }
    const known = lessons.some((l) => l.id === lesson.id);
    const { errors, warnings } = validateLesson(lesson);
    if (errors.length) {
      status.className = 'studio-status bad';
      status.textContent = `${errors.length} problem${errors.length > 1 ? 's' : ''} to fix`;
    } else {
      status.className = 'studio-status good';
      status.textContent = known ? '✓ Valid (same id as a published lesson: you are editing it)' : '✓ Valid lesson: ready to play and submit';
    }
    issues.append(...errors.map((m) => h('li', { class: 'error' }, m)), ...warnings.map((m) => h('li', { class: 'warning' }, m)));
    btnPlay.classList.toggle('disabled', errors.length > 0);
    btnPlay.setAttribute('aria-disabled', String(errors.length > 0));
    const pl = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
    stats.textContent = `${pl(lesson.nodes?.length ?? 0, 'node')} · ${pl(lesson.edges?.length ?? 0, 'edge')} · ${pl(lesson.steps?.length ?? 0, 'scene')} · ${pl(lesson.quiz?.length ?? 0, 'quiz question')}`;
    preview.replaceChildren(drawStaticDiagram(lesson, { grid: true }));
  }

  btnPlay.addEventListener('click', (e) => {
    if (btnPlay.classList.contains('disabled')) e.preventDefault();
  });
  editor.addEventListener('input', onInput);
  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const { selectionStart: a, selectionEnd: b } = editor;
      editor.setRangeText('  ', a, b, 'end');
      onInput();
    }
  });

  root.replaceChildren(
    h(
      'div',
      { class: 'studio' },
      h(
        'header',
        { class: 'studio-head' },
        topBar('studio'),
        h('h1', { class: 'page-title' }, icon('wrench', 30), t('studioTitle')),
        h('p', {}, 'Write or edit a lesson as JSON. It is checked as you type, the diagram updates live, and you can play it before opening a pull request. Your draft is kept in this browser.'),
      ),
      h('div', { class: 'studio-toolbar' }, startFrom, btnFormat, btnCopy, btnDownload, btnPlay, copyMsg),
      h(
        'div',
        { class: 'studio-grid' },
        h('section', { class: 'studio-left' }, editor),
        h(
          'section',
          { class: 'studio-right' },
          status,
          issues,
          h('h2', {}, 'Layout preview'),
          h('p', { class: 'studio-hint' }, 'Canvas is 800 × 450. Labels under boxes show each node\'s id and centre.'),
          preview,
          stats,
          h(
            'details',
            { class: 'studio-help', open: true },
            h('summary', {}, icon('send', 17), 'How to submit your lesson'),
            h(
              'ol',
              { class: 'submit-steps' },
              h('li', {}, 'Make sure the status above says ✓ Valid and the draft plays well.'),
              h('li', {}, 'Copy or download the JSON and save it as ', h('code', {}, 'lessons/<id>.json'), ' in your fork.'),
              h('li', {}, 'Run ', h('code', {}, 'npm test'), ' and open a pull request.'),
              h('li', {}, h('a', { href: `${REPO_URL}/blob/main/CONTRIBUTING.md`, target: '_blank', rel: 'noopener' }, 'Read the contributing guide'), ' for field reference and writing tips.'),
            ),
          ),
        ),
      ),
    ),
  );
  check();
  return () => clearTimeout(timer);
}
