// Licence and notice files must exist and agree with package.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (f) => readFileSync(`${root}${f}`, 'utf8');

test('code is MIT, content is CC BY-NC-SA 4.0, brand is reserved', () => {
  assert.match(read('LICENSE'), /^MIT License/);
  assert.match(read('LICENSE'), /Matin Shahin/);
  assert.match(read('LICENSE-CONTENT.md'), /CC BY-NC-SA 4\.0/);
  assert.equal(JSON.parse(read('package.json')).license, 'MIT');
  const notice = read('NOTICE.md');
  assert.match(notice, /independent/i);
  assert.match(notice, /AI Innovators/);
  assert.match(notice, /SIL Open Font License/);
});

test('contributors are asked for original work', () => {
  assert.match(read('CONTRIBUTING.md'), /## Originality/);
  assert.ok(existsSync(`${root}.github/pull_request_template.md`));
});
