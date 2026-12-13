// The course outline (src/paths.ts) must reference real lessons, each once, in the right track.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const lessons = new Map(readdirSync(`${root}lessons`).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(`${root}lessons/${f}`, 'utf8'))).map((l) => [l.id, l]));
const src = readFileSync(`${root}src/paths.ts`, 'utf8');

// Parse "track: '...'" blocks and the lesson ids listed under each.
const blocks = src.split(/\n  \{\n    track: /).slice(1).map((b) => ({
  track: b.match(/^'([^']+)'/)[1],
  ids: [...b.matchAll(/lessons: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])),
}));

test('every path names a known track and real lessons from that track', () => {
  assert.ok(blocks.length >= 10);
  for (const b of blocks) for (const id of b.ids) {
    assert.ok(lessons.has(id), `paths.ts lists unknown lesson "${id}"`);
    assert.equal(lessons.get(id).track, b.track, `lesson "${id}" is listed under ${b.track}`);
  }
});

test('no lesson is listed twice', () => {
  const all = blocks.flatMap((b) => b.ids);
  assert.equal(new Set(all).size, all.length);
});

test('every lesson is placed in a module', () => {
  const listed = new Set(blocks.flatMap((b) => b.ids));
  const missing = [...lessons.keys()].filter((id) => !listed.has(id));
  assert.deepEqual(missing, [], `add these to src/paths.ts: ${missing.join(', ')}`);
});

test('every lesson cites at least one source and has an updated date', () => {
  for (const l of lessons.values()) {
    assert.ok(l.references?.length >= 1, `${l.id} has no references`);
    assert.match(l.updated ?? '', /^\d{4}-\d{2}-\d{2}$/, `${l.id} has no updated date`);
  }
});
