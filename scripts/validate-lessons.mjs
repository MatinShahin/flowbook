#!/usr/bin/env node
// Validates every lesson in /lessons with the shared rules in src/validate.js,
// plus checks that need all lessons at once (duplicate ids).
// Zero dependencies: `npm run validate`.

import { readdirSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateLesson } from '../src/validate.js';

const DIR = fileURLToPath(new URL('../lessons/', import.meta.url));
const files = readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
const errors = [];
const warnings = [];
const seen = new Map();
let scenes = 0;
let questions = 0;

for (const file of files) {
  let lesson;
  try {
    lesson = JSON.parse(readFileSync(join(DIR, file), 'utf8'));
  } catch (e) {
    errors.push(`${file}: invalid JSON (${e.message})`);
    continue;
  }
  const r = validateLesson(lesson, { fileId: basename(file, '.json') });
  errors.push(...r.errors.map((m) => `${file}: ${m}`));
  warnings.push(...r.warnings.map((m) => `${file}: ${m}`));
  if (seen.has(lesson.id)) errors.push(`${file}: duplicate id, also used in ${seen.get(lesson.id)}`);
  seen.set(lesson.id, file);
  scenes += lesson.steps?.length ?? 0;
  questions += lesson.quiz?.length ?? 0;
}

if (warnings.length) console.warn(`! ${warnings.length} warning(s):\n  ` + warnings.join('\n  '));
if (errors.length) {
  console.error(`✗ ${errors.length} problem(s) in lessons:\n  ` + errors.join('\n  '));
  process.exit(1);
}
// Quiz questions must be unique across all lessons, so a mixed exam never shows the same question twice.
{
  const seenQ = new Map();
  for (const f of files) {
    const L = JSON.parse(readFileSync(join(DIR, f), 'utf8'));
    for (const q of L.quiz ?? []) {
      const k = q.question.trim().toLowerCase();
      if (seenQ.has(k)) { console.error(`✗ duplicate quiz question in ${f} and ${seenQ.get(k)}: "${q.question}"`); process.exit(1); }
      seenQ.set(k, f);
    }
  }
}
console.log(`✓ ${files.length} lessons valid (${scenes} scenes, ${questions} quiz questions)`);
