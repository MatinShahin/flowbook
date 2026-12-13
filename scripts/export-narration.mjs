// Exports every scene's narration as the text a voice should read (pronunciations applied),
// ready for a human narrator or any text-to-speech service. See docs/NARRATION.md.
//   node scripts/export-narration.mjs [lesson-id ...]   → narration/<id>.json
import { build } from 'esbuild';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'flowbook-narr-'));
try {
  await build({ entryPoints: [join(root, 'src/narration.ts')], bundle: true, platform: 'node', format: 'esm', outfile: join(dir, 'n.mjs'), logLevel: 'error' });
  const { spokenForm } = await import(pathToFileURL(join(dir, 'n.mjs')).href);
  const only = new Set(process.argv.slice(2));
  mkdirSync(join(root, 'narration'), { recursive: true });
  let n = 0;
  for (const f of readdirSync(join(root, 'lessons')).filter((x) => x.endsWith('.json'))) {
    const l = JSON.parse(readFileSync(join(root, 'lessons', f), 'utf8'));
    if (only.size && !only.has(l.id)) continue;
    const scenes = l.steps.map((s, i) => ({ scene: i + 1, file: `public/audio/${l.id}/${i + 1}.mp3`, title: s.title, text: spokenForm(s.narration) }));
    writeFileSync(join(root, 'narration', `${l.id}.json`), JSON.stringify({ id: l.id, title: l.title, scenes }, null, 2));
    n++;
  }
  console.log(`✓ wrote narration scripts for ${n} lessons to narration/`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
