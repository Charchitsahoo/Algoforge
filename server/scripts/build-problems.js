// Builds data/problems.json from the problem sources in data/src.
//   node scripts/build-problems.js          write the file
//   node scripts/build-problems.js --check  fail if the committed file is out of date
//
// For every problem: expected outputs come from the reference solution `solve`, and an independent
// `brute` solution must agree on every test. Nothing is guessed. Output is deterministic (seeded tests).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { z } from 'zod';
import { TOPICS, TOPIC_KEYS, DIFFICULTIES, DIFFICULTY_RANK } from '../src/problems/taxonomy.js';
import { TYPES, validateValue } from '../src/problems/types.js';
import { COMPARE_MODES, compareValues } from '../src/problems/compare.js';
import { generateStarters } from '../src/problems/starters.js';
import { clone } from '../data/lib.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(root, '..', 'data', 'src');
const OUT = path.join(root, '..', 'data', 'problems.json');
const MAX_TEST_BYTES = 200 * 1024;
const MAX_OUTPUT_BYTES = 30000;

const sourceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
  title: z.string().min(3).max(80),
  topic: z.enum(TOPIC_KEYS),
  difficulty: z.enum(DIFFICULTIES),
  tags: z.array(z.string().min(1)).min(1).max(8),
  description: z.string().min(40),
  constraints: z.array(z.string().min(1)).min(1),
  signature: z.object({
    name: z.string().regex(/^[a-z][A-Za-z0-9]*$/),
    params: z.array(z.object({ name: z.string().regex(/^[a-z][A-Za-z0-9]*$/), type: z.enum(TYPES) })).min(1),
    returns: z.enum(TYPES),
  }),
  compare: z.enum(COMPARE_MODES),
  examples: z.array(z.object({ args: z.array(z.any()), explanation: z.string().min(5) })).min(1).max(4),
  hints: z.array(z.string().min(10)).min(2).max(6),
  approach: z.string().min(60),
  timeComplexity: z.string().min(3),
  spaceComplexity: z.string().min(3),
  referenceUrl: z.string().optional(),
});

const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const errors = [];
const fail = (slug, msg) => errors.push(`${slug}: ${msg}`);

const files = readdirSync(SRC).filter((f) => f.endsWith('.js')).sort();
const sources = [];
for (const f of files) sources.push((await import(pathToFileURL(path.join(SRC, f)).href)).default);

const seen = new Set();
const entries = [];
for (const src of sources) {
  const slug = src?.slug ?? '(no slug)';
  const parsed = sourceSchema.safeParse(src);
  if (!parsed.success) { fail(slug, parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')); continue; }
  if (seen.has(slug)) fail(slug, 'duplicate slug');
  seen.add(slug);
  if (typeof src.solve !== 'function' || typeof src.brute !== 'function' || typeof src.hidden !== 'function') { fail(slug, 'needs solve, brute and hidden'); continue; }

  const { signature: sig } = src;
  const checkArgs = (args, where) => {
    if (args.length !== sig.params.length) return fail(slug, `${where}: expected ${sig.params.length} args`);
    args.forEach((a, i) => { const e = validateValue(sig.params[i].type, a); if (e) fail(slug, `${where} arg ${sig.params[i].name}: ${e}`); });
  };

  const run = (args, where) => {
    checkArgs(args, where);
    const expected = src.solve(clone(args));
    const err = validateValue(sig.returns, expected);
    if (err) fail(slug, `${where}: expected output invalid (${err})`);
    const other = src.brute(clone(args));
    if (other === undefined) fail(slug, `${where}: brute-force solver rejected the input (input breaks a stated guarantee)`);
    else if (!compareValues(src.compare, other, expected)) fail(slug, `${where}: solve and brute DISAGREE: ${JSON.stringify(expected)} vs ${JSON.stringify(other)}`);
    return expected;
  };

  const examples = src.examples.map((ex, i) => {
    const expected = run(ex.args, `example ${i + 1}`);
    return {
      inputText: sig.params.map((p, k) => `${p.name} = ${JSON.stringify(ex.args[k])}`).join(', '),
      outputText: JSON.stringify(expected),
      explanation: ex.explanation,
      args: ex.args,
      expected,
    };
  });

  const hiddenArgs = src.hidden();
  const unique = new Set();
  const tests = [];
  for (const [i, args] of hiddenArgs.entries()) {
    const key = JSON.stringify(args);
    if (unique.has(key)) continue; // drop accidental duplicates
    unique.add(key);
    tests.push({ args, expected: run(args, `hidden test ${i + 1}`) });
  }
  if (tests.length < 12) fail(slug, `only ${tests.length} hidden tests (need at least 12)`);
  // The execution provider caps a program's output at 64 KB, so a single test's printed result must stay well below that.
  const bigOut = tests.findIndex((t) => JSON.stringify(t.expected).length > MAX_OUTPUT_BYTES);
  if (bigOut >= 0) fail(slug, `hidden test ${bigOut + 1} prints ${JSON.stringify(tests[bigOut].expected).length} bytes (limit ${MAX_OUTPUT_BYTES}, the provider cuts output at 64 KB)`);
  const bytes = Buffer.byteLength(JSON.stringify(tests));
  if (bytes > MAX_TEST_BYTES) fail(slug, `hidden tests are ${Math.round(bytes / 1024)} KB (limit ${MAX_TEST_BYTES / 1024} KB)`);

  entries.push({ src, examples, tests, bytes });
}

// Stable order: topic order, then difficulty, then title.
const topicIndex = Object.fromEntries(TOPICS.map((t, i) => [t.key, i]));
entries.sort((a, b) =>
  topicIndex[a.src.topic] - topicIndex[b.src.topic] ||
  DIFFICULTY_RANK[a.src.difficulty] - DIFFICULTY_RANK[b.src.difficulty] ||
  a.src.slug.localeCompare(b.src.slug));
const perTopic = {};

const problems = [];
const tests = [];
for (const { src, examples, tests: t } of entries) {
  perTopic[src.topic] = (perTopic[src.topic] || 0) + 1;
  const doc = {
    slug: src.slug,
    title: src.title,
    titleLower: src.title.toLowerCase(),
    difficulty: src.difficulty,
    difficultyRank: DIFFICULTY_RANK[src.difficulty],
    topic: src.topic,
    tags: src.tags,
    order: topicIndex[src.topic] * 1000 + perTopic[src.topic],
    description: src.description,
    constraints: src.constraints,
    examples,
    signature: src.signature,
    starters: generateStarters(src.signature),
    hints: src.hints,
    approach: src.approach,
    timeComplexity: src.timeComplexity,
    spaceComplexity: src.spaceComplexity,
    referenceUrl: src.referenceUrl || '',
  };
  problems.push({ ...doc, contentHash: sha(doc) });
  const testDoc = { slug: src.slug, compare: src.compare, tests: t };
  tests.push({ ...testDoc, contentHash: sha(testDoc) });
}

if (errors.length) {
  console.error(`\nBuild failed with ${errors.length} problem(s):\n - ${errors.join('\n - ')}\n`);
  process.exit(1);
}

// One line per document keeps the file compact and makes git diffs readable.
const lines = (docs) => docs.map((d) => JSON.stringify(d)).join(',\n');
const output = `{"problems":[\n${lines(problems)}\n],"tests":[\n${lines(tests)}\n]}\n`;
if (process.argv.includes('--check')) {
  let current = '';
  try { current = readFileSync(OUT, 'utf8'); } catch { /* missing */ }
  if (current !== output) { console.error('data/problems.json is out of date. Run: npm run build:problems'); process.exit(1); }
  console.log(`problems.json is up to date (${problems.length} problems).`);
} else {
  writeFileSync(OUT, output);
  const byDiff = { easy: 0, medium: 0, hard: 0 };
  for (const p of problems) byDiff[p.difficulty]++;
  console.log(`Built ${problems.length} problems (${JSON.stringify(byDiff)}), ${tests.reduce((n, t) => n + t.tests.length, 0)} hidden tests.`);
  for (const e of entries) console.log(`  ${e.src.slug.padEnd(28)} ${String(e.tests.length).padStart(3)} hidden tests  ${(e.bytes / 1024).toFixed(1)} KB`);
}
