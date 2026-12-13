import type { Lesson, LessonMeta } from './types';
import { TRACK_ORDER } from './config';
import { buildPaths } from './paths';
import index from 'virtual:lesson-index';

// Full lessons are code-split: each JSON file becomes its own chunk, fetched when the lesson opens.
const files = import.meta.glob<Lesson>('../lessons/*.json', { import: 'default' });
const loaders = new Map(Object.entries(files).map(([path, load]) => [path.split('/').pop()!.replace(/\.json$/, ''), load] as const));
const cache = new Map<string, Promise<Lesson>>();

const trackRank = (t: string) => {
  const i = TRACK_ORDER.indexOf(t);
  return i === -1 ? TRACK_ORDER.length : i;
};

const sorted: LessonMeta[] = [...index].sort(
  (a, b) =>
    trackRank(a.track) - trackRank(b.track) ||
    a.track.localeCompare(b.track) ||
    (a.order ?? 999) - (b.order ?? 999) ||
    a.title.localeCompare(b.title),
);

/** Learning paths → modules → lessons, in teaching order. */
export const paths = buildPaths(sorted).sort((a, b) => trackRank(a.track) - trackRank(b.track));

/** Every lesson's summary, in the order of the course outline (so "next lesson" follows the modules). */
export const lessons: LessonMeta[] = paths.flatMap((p) => p.lessons);

export const getLessonMeta = (id: string) => lessons.find((l) => l.id === id);

/** Loads the full lesson (diagram and scenes). Resolves to undefined for an unknown id. */
export function loadLesson(id: string): Promise<Lesson | undefined> {
  const load = loaders.get(id);
  if (!load) return Promise.resolve(undefined);
  if (!cache.has(id)) cache.set(id, load());
  return cache.get(id)!;
}

/** Plain narration of every scene, for full-text search. Loaded the first time someone searches. */
let sceneText: Promise<Record<string, string[]>> | null = null;
export const loadSceneText = () => (sceneText ??= import('virtual:scene-text').then((m) => m.default));
