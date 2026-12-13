// Certification hub: one exam card per learning path, plus the full multi-track exam.
import { h } from './dom';
import { lessons, paths } from './lessons';
import { APP_NAME, TRACK_ICONS } from './config';
import { topBar, siteFooter } from './chrome';
import { icon } from './icons';
import { credentialTitle, credentialUrl, shareActions } from './credential';
import { CERT_KEY, CERT_MIN_QUESTIONS, CERT_MIN_SCORE, type CertData } from './certificate';

const SECONDS_PER_Q = 45;
const PASS = 70;
const EXAM_MAX = 30;

interface Attempt { mode: string; score: number; total: number; tracks: string[]; at: number }

function readJSON<T>(key: string): T[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function renderCertification(root: HTMLElement): () => void {
  document.title = `Credentials · ${APP_NAME}`;
  const history = readJSON<Attempt>('flowbook:exams:v1');
  const certs = readJSON<CertData>(CERT_KEY);
  const allTracks = paths.map((p) => p.track);
  const totalQ = lessons.reduce((n, l) => n + (l.quiz?.length ?? 0), 0);

  const bestFor = (tracks: string[]) => {
    const key = [...tracks].sort().join('|');
    return history
      .filter((a) => a.mode === 'exam' && [...a.tracks].sort().join('|') === key)
      .reduce((m, a) => Math.max(m, Math.round((a.score / a.total) * 100)), 0);
  };
  const minutes = (n: number) => Math.max(1, Math.round((n * SECONDS_PER_Q) / 60));

  const card = (o: { id: string; icon: string; name: string; blurb: string; lessons: number; pool: number; tracks: string[]; route: string; featured?: boolean }) => {
    const n = Math.min(EXAM_MAX, o.pool);
    const best = bestFor(o.tracks);
    const certOk = n >= CERT_MIN_QUESTIONS;
    return h('article', { class: `cert-card${o.featured ? ' featured' : ''}`, 'data-cert': o.id },
      h('div', { class: 'cert-card-head' },
        h('span', { class: 'cert-icon', 'aria-hidden': 'true' }, icon(o.icon, 24)),
        h('div', {}, h('h3', {}, o.name), h('p', {}, o.blurb))),
      h('dl', { class: 'cert-facts' },
        h('div', {}, h('dt', {}, 'Questions'), h('dd', {}, String(n))),
        h('div', {}, h('dt', {}, 'Time'), h('dd', {}, `${minutes(n)} min`)),
        h('div', {}, h('dt', {}, 'Pass mark'), h('dd', {}, `${PASS}%`)),
        h('div', {}, h('dt', {}, 'Lessons'), h('dd', {}, String(o.lessons)))),
      h('p', { class: `cert-badge ${certOk ? 'ok' : ''}` }, certOk
        ? `Score ${CERT_MIN_SCORE}%+ to earn a certificate`
        : `Practice-level exam · certificates need ${CERT_MIN_QUESTIONS}+ questions`),
      best ? h('div', { class: 'cert-best' }, h('span', { class: 'bar' }, h('span', { style: `width:${best}%` })), h('small', {}, `Your best: ${best}%`)) : null,
      h('div', { class: 'cert-actions' },
        h('a', { class: 'btn primary small', href: `#/test/exam/${o.route}/${n}` }, icon('clock', 16), 'Start exam'),
        h('a', { class: 'btn small', href: `#/test/practice/${o.route}/10` }, icon('book', 16), 'Practice'),
        o.featured ? null : h('a', { class: 'btn ghost small', href: `#/track/${o.route}` }, 'Lessons →')));
  };

  root.replaceChildren(h('div', { class: 'cert-page' },
    topBar('certification'),
    h('header', { class: 'page-hero' },
      h('div', { class: 'eyebrow-sm' }, 'Credentials'),
      h('h1', {}, 'Prove what you learned'),
      h('p', { class: 'lede' }, `Every learning path has its own timed exam drawn from ${totalQ} questions. Each question links back to the scene that teaches it, and a pass of ${CERT_MIN_SCORE}% or more on ${CERT_MIN_QUESTIONS}+ questions gives you a certificate you can download and share.`)),
    h('section', { class: 'cert-grid featured-row' },
      card({ id: 'all', icon: 'trophy', name: 'Flowbook Systems Navigator', blurb: 'The full exam: questions from every learning path, mixed together.', lessons: lessons.length, pool: totalQ, tracks: allTracks, route: 'all', featured: true }),
      h('article', { class: 'cert-card how' },
        h('h3', {}, 'Your route to a credential'),
        h('ol', {},
          h('li', {}, h('strong', {}, 'Practice'), ' with instant feedback and explanations.'),
          h('li', {}, h('strong', {}, 'Take the exam'), `: ${SECONDS_PER_Q} seconds per question, answers revealed at the end.`),
          h('li', {}, h('strong', {}, 'Review'), ' every miss, with a link to the lesson that covers it.'),
          h('li', {}, h('strong', {}, 'Earn'), ' a certificate with your name, score and a unique ID.')))),
    h('h2', { class: 'section-title' }, 'Exams by learning path'),
    h('section', { class: 'cert-grid' }, ...paths.map((p) => {
      const pool = p.lessons.reduce((n, l) => n + (l.quiz?.length ?? 0), 0);
      if (!pool) return null;
      return card({ id: p.track, icon: TRACK_ICONS[p.track] ?? 'layers', name: p.track, blurb: p.blurb, lessons: p.lessons.length, pool, tracks: [p.track], route: encodeURIComponent(p.track) });
    })),
    certs.length
      ? h('section', { class: 'my-certs' },
          h('h2', { class: 'section-title' }, 'Your certificates'),
          h('ul', {}, ...certs.map((c) => h('li', { class: 'my-cert' },
            h('div', {}, h('strong', {}, credentialTitle(c.tracks)), h('div', { class: 'muted small' }, `${c.name} · ${Math.round((c.score / c.total) * 100)}% on ${c.total} questions · ${new Date(c.at).toLocaleDateString()} · `, h('code', {}, c.id))),
            h('div', { class: 'my-cert-actions' }, h('a', { class: 'btn small', href: credentialUrl(c) }, icon('eye', 16), 'View'), shareActions(c))))))
      : null,
    siteFooter()));
  return () => {};
}
