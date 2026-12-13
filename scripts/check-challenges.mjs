// Bundles the challenge rules with esbuild and checks every challenge against its reference solution.
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'flowbook-ch-'));
const out = join(dir, 'check.mjs');
// The lab's UI code touches the DOM only when rendering, so a tiny stub is enough here.
const banner = "globalThis.window ??= { matchMedia: () => ({ matches: false }) }; globalThis.document ??= { createElementNS: () => ({}), createElement: () => ({}) }; globalThis.localStorage ??= { getItem: () => null, setItem() {} };";
try {
  await build({ entryPoints: [join(root, 'tests/fixtures/challenge-solutions.ts')], bundle: true, platform: 'node', format: 'esm', outfile: out, banner: { js: banner }, logLevel: 'error', external: ['virtual:*'] });
  const { checkAll } = await import(pathToFileURL(out).href);
  const { count, problems } = checkAll();
  if (problems.length) {
    console.error(`✗ ${problems.length} challenge problem(s):\n  ${problems.join('\n  ')}`);
    process.exitCode = 1;
  } else console.log(`✓ ${count} interview challenges: each starts at 0 and has a 3-star reference solution`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
