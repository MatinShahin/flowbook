// Unit tests for the lesson rules. Run with `npm test` (Node's built-in test runner, no dependencies).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateLesson } from '../../src/validate.js';

const base = () => ({
  id: 'sample',
  title: 'Sample lesson',
  track: 'Testing',
  summary: 'A tiny valid lesson.',
  level: 'beginner',
  minutes: 2,
  nodes: [
    { id: 'a', label: 'A', x: 100, y: 225 },
    { id: 'b', label: 'B', x: 400, y: 225 },
  ],
  edges: [{ from: 'a', to: 'b' }],
  steps: [{ title: 'Go', narration: 'A sends a message to B.', flows: [{ from: 'a', to: 'b', label: 'hi' }] }],
  quiz: [{ question: 'Who sends?', options: ['A', 'B'], answer: 0, explanation: 'A starts it.' }],
});

const errorsOf = (l, opts) => validateLesson(l, opts).errors;
const has = (errs, re) => errs.some((e) => re.test(e));

test('a minimal lesson is valid', () => {
  assert.deepEqual(errorsOf(base()), []);
});

test('rejects non-objects', () => {
  assert.ok(errorsOf(null).length);
  assert.ok(errorsOf([]).length);
});

test('id must match the file name when given', () => {
  assert.ok(has(errorsOf(base(), { fileId: 'other' }), /must match the file name/));
});

test('id must be kebab-case', () => {
  const l = base();
  l.id = 'Bad Id';
  assert.ok(has(errorsOf(l), /lowercase words/));
});

test('reports missing required fields', () => {
  const l = base();
  delete l.steps;
  delete l.track;
  const e = errorsOf(l);
  assert.ok(has(e, /missing "steps"/));
  assert.ok(has(e, /missing "track"/));
});

test('catches unknown node references in edges, flows and highlights', () => {
  const l = base();
  l.edges.push({ from: 'a', to: 'ghost' });
  l.steps[0].highlight = ['nobody'];
  const e = errorsOf(l);
  assert.ok(has(e, /edge 2 references unknown node "ghost"/));
  assert.ok(has(e, /highlight references unknown node "nobody"/));
});

test('a flow needs an edge to travel along', () => {
  const l = base();
  l.nodes.push({ id: 'c', label: 'C', x: 700, y: 225 });
  l.steps[0].flows.push({ from: 'a', to: 'c' });
  assert.ok(has(errorsOf(l), /has no edge to travel along/));
});

test('flows may travel an edge in either direction', () => {
  const l = base();
  l.steps[0].flows.push({ from: 'b', to: 'a', kind: 'response' });
  assert.deepEqual(errorsOf(l), []);
});

test('nodes must stay on the canvas', () => {
  const l = base();
  l.nodes[0].x = 20;
  assert.ok(has(errorsOf(l), /extends past/));
});

test('overlapping nodes are rejected', () => {
  const l = base();
  l.nodes[1].x = 180;
  assert.ok(has(errorsOf(l), /overlap/));
});

test('text length limits are enforced', () => {
  const l = base();
  l.nodes[0].label = 'x'.repeat(30);
  l.steps[0].narration = 'y'.repeat(500);
  l.steps[0].flows[0].label = 'z'.repeat(50);
  const e = errorsOf(l);
  assert.ok(has(e, /label is longer than 24/));
  assert.ok(has(e, /narration is 500 characters/));
  assert.ok(has(e, /label is longer than 40/));
});

test('unknown kinds are rejected', () => {
  const l = base();
  l.nodes[0].kind = 'robot';
  l.steps[0].flows[0].kind = 'shout';
  const e = errorsOf(l);
  assert.ok(has(e, /unknown kind "robot"/));
  assert.ok(has(e, /unknown kind "shout"/));
});

test('metrics must be declared before steps set them', () => {
  const l = base();
  l.steps[0].metrics = { speed: '1 ms' };
  assert.ok(has(errorsOf(l), /unknown metric "speed"/));
  l.metrics = [{ id: 'speed', label: 'Speed' }];
  assert.deepEqual(errorsOf(l), []);
});

test('variants must name a declared mode and are checked too', () => {
  const l = base();
  l.modes = [{ id: 'safe', label: 'Safe' }, { id: 'unsafe', label: 'Unsafe' }];
  l.steps[0].variants = { unsafe: { flows: [{ from: 'a', to: 'nowhere' }] }, other: { narration: 'Something else here.' } };
  const e = errorsOf(l);
  assert.ok(has(e, /\(unsafe\) flow 1 references unknown node "nowhere"/));
  assert.ok(has(e, /unknown mode "other"/));
});

test('quiz answers must point at an option', () => {
  const l = base();
  l.quiz[0].answer = 5;
  assert.ok(has(errorsOf(l), /answer index is out of range/));
});

test('a lesson without a quiz gets a warning, not an error', () => {
  const l = base();
  delete l.quiz;
  const r = validateLesson(l);
  assert.deepEqual(r.errors, []);
  assert.ok(r.warnings.length);
});

test('every published lesson passes', () => {
  const dir = fileURLToPath(new URL('../../lessons/', import.meta.url));
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length > 0);
  const ids = new Set();
  for (const f of files) {
    const l = JSON.parse(readFileSync(dir + f, 'utf8'));
    assert.deepEqual(errorsOf(l, { fileId: f.replace(/\.json$/, '') }), [], f);
    assert.ok(!ids.has(l.id), `duplicate id ${l.id}`);
    ids.add(l.id);
  }
});

test('edges may not be drawn through another node', () => {
  const l = base();
  l.nodes.push({ id: 'c', label: 'C', x: 700, y: 225 });
  l.edges.push({ from: 'a', to: 'c' }); // passes straight through b
  assert.ok(has(errorsOf(l), /drawn through node "b"/));
});

test('nodeText must target real nodes and respect length limits', () => {
  const l = base();
  l.steps[0].nodeText = { b: { label: 'B2', sub: 'changed' } };
  assert.deepEqual(errorsOf(l), []);
  l.steps[0].nodeText = { ghost: { label: 'x' }, a: { label: 'y'.repeat(30) } };
  const e = errorsOf(l);
  assert.ok(has(e, /nodeText references unknown node "ghost"/));
  assert.ok(has(e, /nodeText "a" label/));
});


test('validates zones, scene cards, detail and practice notes', () => {
  const ok = base();
  ok.zones = [{ label: 'Edge', nodes: ['a'], tone: 'blue' }];
  ok.steps[0].card = { title: 'Numbers', rows: [{ label: 'Hit rate', value: '94%', bar: 0.94, tone: 'good' }] };
  ok.steps[0].detail = 'A deeper explanation that is long enough to pass.';
  ok.steps[0].practice = { label: 'On Azure', text: 'Something true about running this on Azure.' };
  assert.deepEqual(validateLesson(ok).errors, []);
  const bad = JSON.parse(JSON.stringify(ok));
  bad.zones[0].nodes = ['nope'];
  bad.zones[0].tone = 'pink';
  bad.steps[0].card.rows[0].bar = 3;
  bad.steps[0].practice = { label: '', text: 'x' };
  const errs = validateLesson(bad).errors.join('\n');
  assert.match(errs, /zone 1/);
  assert.match(errs, /tone must be one of/);
  assert.match(errs, /bar must be a number from 0 to 1/);
  assert.match(errs, /practice needs a label/);
});
