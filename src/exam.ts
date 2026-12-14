import { h } from './dom';
import { lessons } from './lessons';
import { APP_NAME } from './config';
import { t } from './i18n';
import { topBar, siteFooter } from './chrome';
import { award } from './journey';
import { icon } from './icons';
import { certificatePanel, CERT_MIN_QUESTIONS, CERT_MIN_SCORE } from './certificate';

const HISTORY_KEY = 'flowbook:exams:v1';
const PASS = 70;
const SECONDS_PER_Q = 45;

interface PoolItem {
  key: string;
  lessonId: string;
  lessonTitle: string;
  track: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface Attempt {
  at: number;
  mode: 'practice' | 'exam';
  score: number;
  total: number;
  tracks: string[];
}

interface Settings {
  tracks: string[];
  count: number;
  mode: 'practice' | 'exam';
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadHistory(): Attempt[] {
  try {
    const v = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function saveAttempt(a: Attempt) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify([a, ...loadHistory()].slice(0, 20)));
  } catch {
    /* storage unavailable */
  }
}

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

export interface ExamPreset {
  tracks: string[];
  mode: 'practice' | 'exam';
  /** 0 = every question in the chosen tracks. */
  count: number;
}

export function renderExam(root: HTMLElement, preset?: ExamPreset): () => void {
  document.title = `${t('examTitle')} · ${APP_NAME}`;
  // built per render so the current language is used
  const pool: PoolItem[] = lessons.flatMap((l) =>
    (l.quiz ?? []).map((q, i) => ({
      key: `${l.id}#${i}`, lessonId: l.id, lessonTitle: l.title, track: l.track,
      question: q.question, options: q.options, answer: q.answer, explanation: q.explanation,
    })));
  const tracks = [...new Set(pool.map((p) => p.track))];
  let settings: Settings = { tracks: [...tracks], count: 10, mode: 'practice' };
  let tick = 0;
  let keyHandler: ((e: KeyboardEvent) => void) | null = null;

  const stopTimers = () => {
    clearInterval(tick);
    if (keyHandler) window.removeEventListener('keydown', keyHandler);
    keyHandler = null;
  };

  const shell = (...children: (Node | string | null)[]) =>
    root.replaceChildren(h('div', { class: 'exam' },
      topBar('test'),
      ...children,
      siteFooter()));

  // ---------------- setup ----------------
  function setup() {
    stopTimers();
    const available = () => pool.filter((p) => settings.tracks.includes(p.track)).length;
    const chips = h('div', { class: 'chips pick-chips' });
    const countRow = h('div', { class: 'seg' });
    const modeRow = h('div', { class: 'seg' });
    const startBtn = h('button', { class: 'btn primary big exam-start', onclick: () => run(settings) });
    const note = h('p', { class: 'exam-note' });

    const draw = () => {
      const allOn = settings.tracks.length === tracks.length;
      chips.replaceChildren(
        h('button', { class: `chip${allOn ? ' on' : ''}`, 'aria-pressed': String(allOn), 'data-track': '*', onclick: () => {
          settings.tracks = allOn ? [] : [...tracks];
          draw();
        } }, t('allTracks')),
        ...tracks.map((tr) => {
          const on = settings.tracks.includes(tr);
          return h('button', { class: `chip${on ? ' on' : ''}`, 'aria-pressed': String(on), 'data-track': tr, onclick: () => {
            settings.tracks = on ? settings.tracks.filter((x) => x !== tr) : [...settings.tracks, tr];
            draw();
          } }, `${tr} (${pool.filter((p) => p.track === tr).length})`);
        }));
      const n = available();
      countRow.replaceChildren(...[10, 20, 40, 0].map((c) =>
        h('button', { class: 'seg-btn', 'data-count': c, 'aria-pressed': String(settings.count === c), onclick: () => {
          settings.count = c;
          draw();
        } }, c ? t('nQuestions', { n: c }) : t('allN', { n }))));
      modeRow.replaceChildren(
        h('button', { class: 'seg-btn', 'data-mode': 'practice', 'aria-pressed': String(settings.mode === 'practice'), onclick: () => { settings.mode = 'practice'; draw(); } }, t('practice')),
        h('button', { class: 'seg-btn', 'data-mode': 'exam', 'aria-pressed': String(settings.mode === 'exam'), onclick: () => { settings.mode = 'exam'; draw(); } }, t('exam', { s: SECONDS_PER_Q })));
      const total = settings.count ? Math.min(settings.count, n) : n;
      startBtn.textContent = n ? t('startExam', { n: total, mode: settings.mode === 'exam' ? t('modeExam') : t('modePractice') }) : t('pickTrack');
      startBtn.disabled = n === 0;
      startBtn.dataset.ready = String(n > 0);
      note.textContent = settings.mode === 'exam' ? t('noteExam', { p: PASS, c: CERT_MIN_SCORE }) : t('notePractice');
    };
    draw();

    const hist = loadHistory();
    const best = hist.filter((a) => a.mode === 'exam').reduce((m, a) => Math.max(m, pct(a.score, a.total)), 0);
    shell(
      h('header', { class: 'exam-head' },
        h('h1', { class: 'page-title' }, icon('target', 30), t('examTitle')),
        h('p', {}, t('examIntro', { q: pool.length, l: lessons.filter((l) => l.quiz?.length).length }))),
      h('section', { class: 'exam-card' },
        h('h2', {}, t('tracksH')), chips,
        h('h2', {}, t('lengthH')), countRow,
        h('h2', {}, t('modeH')), modeRow,
        note, startBtn),
      hist.length
        ? h('section', { class: 'exam-card' },
            h('h2', {}, t('recent')),
            best ? h('p', { class: 'best' }, t('bestExam', { p: best })) : null,
            h('ul', { class: 'history' }, ...hist.slice(0, 5).map((a) =>
              h('li', {},
                h('span', { class: `score ${pct(a.score, a.total) >= PASS ? 'pass' : 'fail'}` }, `${pct(a.score, a.total)}%`),
                ` ${a.score}/${a.total} · ${a.mode === 'exam' ? t('modeExam') : t('modePractice')} · ${a.tracks.length === tracks.length ? t('allTracksShort') : a.tracks.join(', ')} · ${new Date(a.at).toLocaleDateString()}`))))
        : null);
  }

  // ---------------- run ----------------
  function run(st: Settings, onlyKeys?: string[]) {
    stopTimers();
    settings = st;
    const candidates = onlyKeys ? pool.filter((p) => onlyKeys.includes(p.key)) : pool.filter((p) => st.tracks.includes(p.track));
    const picked = shuffle(candidates).slice(0, onlyKeys || !st.count ? candidates.length : st.count);
    const qs = picked.map((p) => {
      const order = shuffle(p.options.map((_, i) => i));
      return { ...p, order, correct: order.indexOf(p.answer) };
    });
    const answers: (number | null)[] = qs.map(() => null);
    const started = Date.now();
    let i = 0;

    const bar = h('div', { class: 'bar exam-progress' }, h('span', {}));
    const counter = h('div', { class: 'exam-counter' });
    const timerEl = h('div', { class: 'exam-timer', 'aria-live': 'off' });
    const body = h('div', { class: 'exam-q' });

    function show() {
      clearInterval(tick);
      const q = qs[i];
      (bar.firstChild as HTMLElement).style.width = `${pct(i, qs.length)}%`;
      counter.textContent = t('questionOf', { i: i + 1, n: qs.length });
      const feedback = h('div', { class: 'exam-feedback', 'aria-live': 'polite' });
      const nextBtn = h('button', { class: 'btn primary', hidden: true, onclick: next }, i + 1 < qs.length ? t('nextQ') : t('seeResults'));
      const opts = q.order.map((orig, pos) =>
        h('button', { class: 'opt', 'data-pos': pos, onclick: () => choose(pos) }, h('kbd', {}, String(pos + 1)), ' ', q.options[orig]));

      function choose(pos: number) {
        if (answers[i] !== null) return;
        answers[i] = pos;
        if (st.mode === 'practice') {
          opts.forEach((b, bi) => {
            b.disabled = true;
            b.classList.toggle('correct', bi === q.correct);
          });
          if (pos !== q.correct) opts[pos].classList.add('wrong');
          feedback.replaceChildren(
            h('strong', {}, pos === q.correct ? `✓ ${t('correct')} ` : `✗ ${t('notQuite')} `),
            q.explanation, ' ',
            h('a', { href: `#/l/${q.lessonId}` }, t('review', { t: q.lessonTitle })));
          nextBtn.hidden = false;
          nextBtn.focus();
        } else {
          opts.forEach((b, bi) => b.classList.toggle('picked', bi === pos));
          setTimeout(next, 250);
        }
      }

      if (st.mode === 'exam') {
        let left = SECONDS_PER_Q;
        const paint = () => {
          timerEl.replaceChildren(icon('clock', 15), `${left}s`);
          timerEl.classList.toggle('low', left <= 10);
        };
        paint();
        tick = window.setInterval(() => {
          left--;
          paint();
          if (left <= 0) next();
        }, 1000);
      } else {
        timerEl.textContent = '';
      }

      if (keyHandler) window.removeEventListener('keydown', keyHandler);
      keyHandler = (e: KeyboardEvent) => {
        const n = Number(e.key);
        if (n >= 1 && n <= opts.length) choose(n - 1);
        else if (e.key === 'Enter' && !nextBtn.hidden) next();
      };
      window.addEventListener('keydown', keyHandler);

      body.replaceChildren(
        h('div', { class: 'exam-track' }, `${q.track} · ${q.lessonTitle}`),
        h('h2', {}, q.question),
        h('div', { class: 'exam-opts' }, ...opts),
        feedback,
        nextBtn);
    }

    function next() {
      clearInterval(tick);
      if (i + 1 < qs.length) {
        i++;
        show();
      } else {
        results();
      }
    }

    function results() {
      stopTimers();
      const right = qs.filter((q, k) => answers[k] === q.correct).length;
      const score = pct(right, qs.length);
      const secs = Math.round((Date.now() - started) / 1000);
      saveAttempt({ at: Date.now(), mode: st.mode, score: right, total: qs.length, tracks: st.tracks });
      if (st.mode === 'exam') award({ type: 'exam', score, passed: score >= PASS });

      const byTrack = new Map<string, { r: number; t: number }>();
      qs.forEach((q, k) => {
        const e = byTrack.get(q.track) ?? { r: 0, t: 0 };
        e.t++;
        if (answers[k] === q.correct) e.r++;
        byTrack.set(q.track, e);
      });
      const wrongKeys = qs.filter((q, k) => answers[k] !== q.correct).map((q) => q.key);
      const certOk = st.mode === 'exam' && !onlyKeys && qs.length >= CERT_MIN_QUESTIONS && score >= CERT_MIN_SCORE;
      const modeLabel = st.mode === 'exam' ? t('modeExam') : t('modePractice');

      shell(
        h('section', { class: 'exam-card result' },
          h('div', { class: `big-score ${score >= PASS ? 'pass' : 'fail'}` }, `${score}%`),
          h('h1', {}, score >= PASS ? (score === 100 ? t('perfect') : t('passed')) : t('notYet')),
          h('p', {}, t('resultLine', { r: right, n: qs.length, m: Math.floor(secs / 60), s: secs % 60, mode: modeLabel }) + (st.mode === 'exam' ? t('passMark', { p: PASS }) : '')),
          h('div', { class: 'result-actions' },
            wrongKeys.length ? h('button', { class: 'btn primary', onclick: () => run({ ...st, mode: 'practice' }, wrongKeys) }, t('practiseMissed', { n: wrongKeys.length })) : null,
            h('button', { class: 'btn', onclick: () => run(st) }, icon('replay', 16), t('sameSettings')),
            h('button', { class: 'btn', onclick: setup }, t('changeSettings'))),
          !certOk && score >= CERT_MIN_SCORE ? h('p', { class: 'exam-note' }, t('certNeeds', { c: CERT_MIN_SCORE })) : null),
        certOk ? certificatePanel(right, qs.length, st.tracks.length === tracks.length ? [t('allTracks')] : st.tracks) : null,
        h('section', { class: 'exam-card' },
          h('h2', {}, t('byTrack')),
          h('div', { class: 'track-bars' }, ...[...byTrack].sort((a, b) => pct(a[1].r, a[1].t) - pct(b[1].r, b[1].t)).map(([tr, v]) =>
            h('div', { class: 'track-bar' },
              h('span', { class: 'tb-name' }, tr),
              h('div', { class: 'bar' }, h('span', { style: `width:${pct(v.r, v.t)}%` })),
              h('span', { class: 'tb-val' }, `${v.r}/${v.t}`))))),
        h('section', { class: 'exam-card' },
          h('h2', {}, t('reviewH')),
          h('ol', { class: 'review' }, ...qs.map((q, k) => {
            const a = answers[k];
            const ok = a === q.correct;
            return h('li', { class: ok ? 'ok' : 'miss' },
              h('p', { class: 'rq' }, `${ok ? '✓' : '✗'} ${q.question}`),
              !ok ? h('p', { class: 'yours' }, a === null ? t('noAnswer') : t('yourAnswer', { a: q.options[q.order[a]] })) : null,
              h('p', { class: 'right' }, t('correctAnswer', { a: q.options[q.answer] })),
              h('p', { class: 'why' }, q.explanation, ' ', h('a', { href: `#/l/${q.lessonId}` }, t('openLesson'))));
          }))));
    }

    shell(h('section', { class: 'exam-card running' },
      h('div', { class: 'exam-top' }, counter, timerEl), bar, body,
      h('p', { class: 'exam-keys' }, t('keysTip'))));
    show();
  }

  const valid = preset?.tracks.filter((tr) => tracks.includes(tr)) ?? [];
  if (preset && valid.length) run({ ...preset, tracks: valid });
  else setup();
  return stopTimers;
}
