// "Your journey": XP, levels, daily streaks and badges. Everything stays in this browser.
import { h } from './dom';
import { icon } from './icons';

const KEY = 'flowbook:journey:v1';

export type JourneyEvent =
  | { type: 'scene'; lesson: string; step: number }
  | { type: 'lesson'; lesson: string; track: string; trackDone: boolean; lessonsDone: number }
  | { type: 'quiz'; lesson: string; q: number }
  | { type: 'exam'; score: number; passed: boolean }
  | { type: 'certificate' }
  | { type: 'blueprint' }
  | { type: 'daily'; correct: boolean }
  | { type: 'challenge'; gained: number; solved: number }
  | { type: 'predict'; lesson: string; step: number; correct: boolean };

interface State {
  xp: number;
  days: string[];
  badges: Record<string, number>;
  seen: Record<string, number[]>;
  quiz: Record<string, number[]>;
  daily: { date: string; correct: boolean } | null;
  paths: string[];
  predicted?: string[];
}

export const LEVELS = [
  { at: 0, name: 'Curious' },
  { at: 100, name: 'Tinkerer' },
  { at: 300, name: 'Builder' },
  { at: 650, name: 'Engineer' },
  { at: 1100, name: 'Architect' },
  { at: 1800, name: 'Systems Thinker' },
  { at: 2800, name: 'Mentor' },
  { at: 4200, name: 'Visionary' },
];

export const BADGES: Record<string, { icon: string; name: string; how: string }> = {
  spark: { icon: 'sparkle', name: 'First spark', how: 'Watch your first scene' },
  lesson1: { icon: 'book', name: 'Chapter one', how: 'Finish a lesson' },
  momentum: { icon: 'rocket', name: 'Momentum', how: 'Finish 5 lessons' },
  deep: { icon: 'wave', name: 'Deep diver', how: 'Finish 25 lessons' },
  path: { icon: 'mountain', name: 'Path finisher', how: 'Finish every lesson in a path' },
  explorer: { icon: 'compass', name: 'Explorer', how: 'Finish lessons in 5 different paths' },
  roll: { icon: 'flame', name: 'On a roll', how: 'Learn 3 days in a row' },
  week: { icon: 'calendar', name: 'Week of flow', how: 'Learn 7 days in a row' },
  daily: { icon: 'puzzle', name: 'Daily brain', how: 'Solve a daily challenge' },
  sharp: { icon: 'target', name: 'Sharp shooter', how: 'Answer 25 quiz questions right' },
  blueprint: { icon: 'ruler', name: 'Blueprint maker', how: 'Turn a Blueprint Lab design into a lesson' },
  oracle: { icon: 'eye', name: 'Fortune teller', how: 'Predict 10 scenes correctly' },
  challenger: { icon: 'brain', name: 'Problem solver', how: 'Solve an interview challenge' },
  interview: { icon: 'briefcase', name: 'Interview ready', how: 'Solve 5 interview challenges' },
  exam: { icon: 'medal', name: 'Exam ready', how: 'Pass an exam' },
  certified: { icon: 'award', name: 'Credentialed', how: 'Earn a certificate' },
};

const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function load(): State {
  const empty: State = { xp: 0, days: [], badges: {}, seen: {}, quiz: {}, daily: null, paths: [] };
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return v && typeof v.xp === 'number' ? { ...empty, ...v } : empty;
  } catch {
    return empty;
  }
}
function save(st: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* storage unavailable */
  }
}

/** Consecutive days with activity, ending today or yesterday. */
export function streakOf(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(today(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function levelOf(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].at) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return { n: i + 1, name: cur.name, next: next?.name, progress: next ? (xp - cur.at) / (next.at - cur.at) : 1, toNext: next ? next.at - xp : 0 };
}

export function getJourney() {
  const st = load();
  return { ...st, streak: streakOf(st.days), level: levelOf(st.xp) };
}

/** Records an event. Returns the XP gained and any new badges, and shows a toast. */
export function award(ev: JourneyEvent, opts: { quiet?: boolean } = {}) {
  const st = load();
  const before = levelOf(st.xp).n;
  let xp = 0;
  const fresh: string[] = [];
  const badge = (id: string) => {
    if (!st.badges[id]) {
      st.badges[id] = Date.now();
      fresh.push(id);
    }
  };
  switch (ev.type) {
    case 'scene': {
      const seen = (st.seen[ev.lesson] ??= []);
      if (!seen.includes(ev.step)) {
        seen.push(ev.step);
        xp += 5;
        badge('spark');
      }
      break;
    }
    case 'lesson':
      if (!st.paths.includes(ev.track)) st.paths.push(ev.track);
      xp += 50;
      badge('lesson1');
      if (ev.lessonsDone >= 5) badge('momentum');
      if (ev.lessonsDone >= 25) badge('deep');
      if (ev.trackDone) badge('path');
      if (st.paths.length >= 5) badge('explorer');
      break;
    case 'quiz': {
      const got = (st.quiz[ev.lesson] ??= []);
      if (!got.includes(ev.q)) {
        got.push(ev.q);
        xp += 10;
      }
      if (Object.values(st.quiz).reduce((n, a) => n + a.length, 0) >= 25) badge('sharp');
      break;
    }
    case 'exam':
      xp += Math.round(ev.score / 2);
      if (ev.passed) {
        xp += 60;
        badge('exam');
      }
      break;
    case 'certificate':
      xp += 150;
      badge('certified');
      break;
    case 'blueprint':
      xp += 30;
      badge('blueprint');
      break;
    case 'challenge':
      xp += 20 * ev.gained;
      if (ev.solved >= 1) badge('challenger');
      if (ev.solved >= 5) badge('interview');
      break;
    case 'predict': {
      const key = `${ev.lesson}#${ev.step}`;
      const got = (st.predicted ??= []);
      if (ev.correct && !got.includes(key)) {
        got.push(key);
        xp += 8;
      }
      if (got.length >= 10) badge('oracle');
      break;
    }
    case 'daily':
      if (st.daily?.date === today()) break;
      st.daily = { date: today(), correct: ev.correct };
      xp += ev.correct ? 25 : 5;
      if (ev.correct) badge('daily');
      break;
  }
  if (xp || fresh.length) {
    if (!st.days.includes(today())) st.days = [...st.days, today()].slice(-120);
    const streak = streakOf(st.days);
    if (streak >= 3) badge('roll');
    if (streak >= 7) badge('week');
  }
  st.xp += xp;
  save(st);
  const after = levelOf(st.xp);
  if (!opts.quiet && (xp >= 10 || fresh.length || after.n > before)) toast(xp, fresh, after.n > before ? after.name : undefined);
  return { xp, badges: fresh };
}

export function dailyDone() {
  const d = load().daily;
  return d?.date === today() ? d : null;
}

/** Deterministic pick for today's challenge. */
export function dailyIndex(count: number) {
  const s = today();
  let hsh = 0;
  for (const ch of s) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
  return count ? hsh % count : 0;
}

let stack: HTMLElement | null = null;
function toast(xp: number, fresh: string[], levelUp?: string) {
  if (!stack || !stack.isConnected) {
    stack = h('div', { class: 'toasts', 'aria-live': 'polite' });
    document.body.append(stack);
  }
  const items: HTMLElement[] = [];
  if (levelUp) items.push(h('div', { class: 'toast level' }, h('span', { class: 'toast-icon' }, icon('trophy', 20)), h('div', {}, h('strong', {}, `Level up: ${levelUp}`), h('small', {}, 'Keep the flow going'))));
  for (const id of fresh) {
    const b = BADGES[id];
    items.push(h('div', { class: 'toast badge' }, h('span', { class: 'toast-icon' }, icon(b.icon, 20)), h('div', {}, h('strong', {}, `Badge: ${b.name}`), h('small', {}, b.how))));
  }
  if (!items.length && xp) items.push(h('div', { class: 'toast xp' }, h('span', { class: 'toast-icon' }, icon('zap', 20)), h('div', {}, h('strong', {}, `+${xp} XP`))));
  for (const el of items) {
    stack.append(el);
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 400);
    }, 3200);
  }
}

/** The "Your journey" card: level ring, XP, streak and badges. */
export function journeyCard() {
  const j = getJourney();
  const R = 34;
  const C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 84 84" class="lvl-ring" aria-hidden="true"><circle cx="42" cy="42" r="${R}" class="bg"/><circle cx="42" cy="42" r="${R}" class="fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - j.level.progress)}"/></svg>`;
  const ringWrap = h('div', { class: 'lvl' });
  ringWrap.innerHTML = ring;
  ringWrap.append(h('div', { class: 'lvl-num' }, h('strong', {}, String(j.level.n)), h('small', {}, 'level')));
  const earned = Object.keys(BADGES).filter((id) => j.badges[id]);
  return h('section', { class: 'journey', 'aria-label': 'Your journey' },
    h('div', { class: 'journey-main' },
      ringWrap,
      h('div', {},
        h('div', { class: 'eyebrow-sm' }, 'Your journey'),
        h('div', { class: 'journey-title' }, j.level.name),
        h('div', { class: 'journey-meta' }, h('span', { 'data-xp': String(j.xp), class: 'xp' }, icon('zap', 15), `${j.xp.toLocaleString()} XP`), j.level.next ? ` · ${j.level.toNext} XP to ${j.level.next}` : ' · top level'),
        h('div', { class: 'journey-meta' }, h('span', { class: `streak${j.streak ? ' on' : ''}` }, icon('flame', 15), `${j.streak}-day streak`), ` · ${earned.length}/${Object.keys(BADGES).length} badges`))),
    h('ul', { class: 'badges' }, ...Object.entries(BADGES).map(([id, b]) =>
      h('li', { class: j.badges[id] ? 'got' : 'locked', title: `${b.name}: ${b.how}`, 'data-badge': id }, h('span', { class: 'badge-ico', 'aria-hidden': 'true' }, icon(b.icon, 20)), h('small', {}, b.name)))));
}
