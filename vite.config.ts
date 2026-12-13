import { defineConfig, type Plugin } from 'vite';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const LESSON_DIR = join(__dirname, 'lessons');
const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');

/**
 * Two small virtual modules built from /lessons:
 *  - virtual:lesson-index  everything the app needs before a lesson is opened
 *    (titles, paths, quiz questions, scene titles); diagrams stay out of it.
 *  - virtual:scene-text    plain narration for full-text scene search, loaded on demand.
 * Full lessons are separate chunks, loaded only when opened (see src/lessons.ts).
 */
function lessonIndex(): Plugin {
  const ids = { index: 'virtual:lesson-index', text: 'virtual:scene-text' };
  const read = () =>
    readdirSync(LESSON_DIR).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(join(LESSON_DIR, f), 'utf8')));
  return {
    name: 'flowbook-lesson-index',
    resolveId(id) {
      if (id === ids.index || id === ids.text) return `\0${id}`;
    },
    load(id) {
      if (id !== `\0${ids.index}` && id !== `\0${ids.text}`) return;
      readdirSync(LESSON_DIR).forEach((f) => this.addWatchFile(join(LESSON_DIR, f)));
      const all = read();
      if (id === `\0${ids.text}`) {
        const text = Object.fromEntries(all.map((l) => [l.id, l.steps.map((s: { narration: string; detail?: string }) => plain(s.detail ? `${s.narration} ${s.detail}` : s.narration))]));
        return `export default ${JSON.stringify(text)};`;
      }
      const meta = all.map(({ nodes, edges, zones, metrics, modes, $schema, steps, ...rest }) => ({
        ...rest,
        modeLabels: (modes ?? []).map((m: { label: string }) => m.label),
        steps: steps.map((s: { title: string; phase?: string }) => ({ title: s.title, phase: s.phase })),
      }));
      return `export default ${JSON.stringify(meta)};`;
    },
  };
}

// Relative base so the build works on GitHub Pages under /<repo>/ and in any subfolder.
export default defineConfig({
  base: './',
  plugins: [lessonIndex()],
});
