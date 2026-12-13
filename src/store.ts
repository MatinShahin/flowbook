// Progress and preferences live in localStorage. Every access is guarded:
// storage can be disabled, full, or unavailable in embedded contexts.

const PROGRESS_KEY = 'flowbook:progress:v1';
const PREFS_KEY = 'flowbook:prefs:v1';

export interface ProgressEntry {
  step: number;
  done: boolean;
  /** Last visit, ms since epoch (added in v2; older entries lack it). */
  at?: number;
}

export type Theme = 'auto' | 'light' | 'dark';

export interface Prefs {
  voice: boolean;
  speed: number;
  theme: Theme;
  view3d: boolean;
  /** Colour palette id (see PALETTES in chrome.ts). */
  palette: string;
  /** Font id (see FONTS in chrome.ts). */
  font: string;
  textSize: 's' | 'm' | 'l';
  /** Preferred narrator voice name; empty = best English voice available. */
  voiceName: string;
  /** Show subtitles over the diagram. */
  captions: boolean;
  /** Guided mode: scenes play and advance on their own. */
  guided: boolean;
  /** Ask "what happens next?" before some scenes. Undefined = on (off under browser automation). */
  predict?: boolean;
}

const DEFAULT_PREFS: Prefs = { voice: true, speed: 1, theme: 'auto', view3d: false, palette: 'aurora', font: 'inter', textSize: 'm', voiceName: '', captions: true, guided: false };

export function load<T extends object>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the value just isn't remembered */
  }
}

export function getAllProgress(): Record<string, ProgressEntry> {
  return load<Record<string, ProgressEntry>>(PROGRESS_KEY, {});
}

export function getProgress(id: string): ProgressEntry | undefined {
  return getAllProgress()[id];
}

export function saveProgress(id: string, step: number, done = false) {
  const all = getAllProgress();
  all[id] = { step, done: done || !!all[id]?.done, at: Date.now() };
  save(PROGRESS_KEY, all);
}

// Prefs are cached in memory so a missing localStorage still works for the session.
let prefsCache: Prefs | null = null;

export function getPrefs(): Prefs {
  if (!prefsCache) prefsCache = load<Prefs>(PREFS_KEY, DEFAULT_PREFS);
  return prefsCache;
}

export function savePrefs(patch: Partial<Prefs>) {
  prefsCache = { ...getPrefs(), ...patch };
  save(PREFS_KEY, prefsCache);
}
