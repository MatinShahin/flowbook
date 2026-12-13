// Pronunciation and sentence splitting for narration (src/narration.ts, bundled on the fly).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), 'fb-n-')), 'n.mjs');
await build({ entryPoints: [join(root, 'src/narration.ts')], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error' });
const { spokenForm, sentences, rankVoices } = await import(pathToFileURL(out).href);

test('tech terms are spoken the way engineers say them', () => {
  assert.equal(spokenForm('The **LLM** returns JSON in 48 ms'), 'The L L M returns jason in 48 milliseconds');
  assert.equal(spokenForm('kubectl talks to k8s via OAuth with PKCE'), 'cube control talks to kubernetes via oh auth with pixie');
  assert.equal(spokenForm('p99 went from 2.1k → 900'), 'p 99 went from 2.1 thousand to 900');
});

test('narration is split into sentences', () => {
  assert.deepEqual(sentences('One. Two! Three?'), ['One.', 'Two!', 'Three?']);
  assert.deepEqual(sentences('No full stop'), ['No full stop']);
});

test('natural voices are preferred', () => {
  const v = (name, lang = 'en-US') => ({ name, lang });
  const ranked = rankVoices([v('eSpeak English'), v('Microsoft Aria Online (Natural)'), v('Google UK English Male', 'en-GB'), v('French', 'fr-FR')]);
  assert.equal(ranked[0].name, 'Microsoft Aria Online (Natural)');
  assert.equal(ranked.at(-1).name, 'French');
});
