import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import express from 'express';
import cookieParser from 'cookie-parser';

process.env.JWT_SECRET = 'x'.repeat(40);
const { createProblemsRouter } = await import('../src/routes/problems.js');
const { createProgressRouter } = await import('../src/routes/progress.js');
const { createCatalog } = await import('../src/services/catalog.js');
const { createProgressService } = await import('../src/services/progress.js');
const { seedProblems } = await import('../src/services/seed.js');
const { notFound, errorHandler } = await import('../src/middleware/error.js');
const { signToken } = await import('../src/utils/token.js');
const { fakeModel } = await import('./helpers/fakeDb.js');
const { generateStarters } = await import('../src/problems/starters.js');
const { compareValues } = await import('../src/problems/compare.js');
const { validateValue } = await import('../src/problems/types.js');
const { TOPICS } = await import('../src/problems/taxonomy.js');

const data = JSON.parse(readFileSync(new URL('../data/problems.json', import.meta.url), 'utf8'));
// Library size and mix are read from the data file, so adding problems never needs a test edit.
const N = data.problems.length;
const BY_DIFF = { easy: 0, medium: 0, hard: 0 };
for (const p of data.problems) BY_DIFF[p.difficulty]++;
const slugsOf = (pred) => data.problems.filter(pred).map((p) => p.slug);
const inOrder = (slugs) => data.problems.filter((p) => slugs.includes(p.slug)).sort((a, b) => a.order - b.order).map((p) => p.slug);
const stripId = (d) => d;

let server, base, Problem, ProblemTests, Progress, tokenA, tokenB;
const USER_A = '64b000000000000000000001';
const USER_B = '64b000000000000000000002';
const cookie = (t) => ({ cookie: `af_token=${t}` });
// Reads every page of a list request (the API caps a page at 50).
const getAll = async (p, headers = {}) => {
  const items = [];
  let last;
  for (let page = 1; ; page++) {
    last = await get(`${p}${p.includes('?') ? '&' : '?'}limit=50&page=${page}`, headers);
    items.push(...last.body.items);
    if (page >= last.body.pages) break;
  }
  return { ...last, body: { ...last.body, items } };
};
const get = async (p, headers = {}) => { const r = await fetch(base + p, { headers }); return { status: r.status, body: await r.json(), headers: r.headers }; };

before(async () => {
  Problem = fakeModel(); ProblemTests = fakeModel(); Progress = fakeModel();
  await seedProblems({ Problem, ProblemTests }, data);
  const catalog = createCatalog({ Problem });
  const service = createProgressService({ Progress });
  globalThis.__service = service;
  const app = express();
  app.use(cookieParser());
  app.use('/api/problems', createProblemsRouter({ Problem, Progress, catalog }));
  app.use('/api/progress', createProgressRouter({ Progress, catalog, service }));
  app.use(notFound); app.use(errorHandler);
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
  tokenA = signToken({ _id: USER_A, name: 'A' });
  tokenB = signToken({ _id: USER_B, name: 'B' });
});
after(() => server.close());

test('generated data file is current and complete', () => {
  const r = spawnSync(process.execPath, ['scripts/build-problems.js', '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(N >= 20);
  assert.equal(data.tests.length, N);
  assert.equal(new Set(data.problems.map((p) => p.slug)).size, N);
});

test('every problem has what the spec requires', () => {
  for (const p of data.problems) {
    for (const f of ['title', 'description', 'difficulty', 'topic', 'approach', 'timeComplexity', 'spaceComplexity']) assert.ok(p[f], `${p.slug}.${f}`);
    assert.ok(p.tags.length && p.constraints.length && p.hints.length >= 2 && p.examples.length >= 1, p.slug);
    for (const lang of ['cpp', 'python', 'javascript']) assert.ok(p.starters[lang].includes(p.signature.name), `${p.slug} ${lang} starter`);
    p.examples.forEach((e) => p.signature.params.forEach((pr, i) => assert.equal(validateValue(pr.type, e.args[i]), null)));
  }
});

test('hidden tests live only in problem_tests, never in problems', () => {
  for (const p of data.problems) {
    assert.equal(p.tests, undefined);
    assert.ok(!JSON.stringify(p).includes('"hidden"'));
  }
  assert.ok(ProblemTests.rows.every((t) => t.tests.length >= 12));
});

test('starter templates are generated from the signature', () => {
  const s = generateStarters({ name: 'f', params: [{ name: 'head', type: 'ListNode' }, { name: 'grid', type: 'char[][]' }, { name: 'k', type: 'long' }], returns: 'TreeNode' });
  assert.match(s.cpp, /TreeNode\* f\(ListNode\* head, vector<vector<char>>& grid, long long k\)/);
  assert.match(s.cpp, /struct ListNode/); assert.match(s.cpp, /struct TreeNode/);
  assert.match(s.python, /def f\(self, head: Optional\[ListNode\], grid: List\[List\[str\]\], k: int\) -> Optional\[TreeNode\]/);
  assert.match(s.javascript, /var f = function\(head, grid, k\)/);
  assert.match(s.javascript, /@param \{number\} k/);
});

test('comparison modes', () => {
  assert.ok(compareValues('exact', [1, [2]], [1, [2]]));
  assert.ok(!compareValues('exact', [1, 2], [2, 1]));
  assert.ok(compareValues('unordered', [2, 1], [1, 2]));
  assert.ok(compareValues('unordered_nested', [[3, 1], [2]], [[2], [1, 3]]));
  assert.ok(!compareValues('unordered_nested', [[1], [2]], [[1], [3]]));
  assert.ok(compareValues('float', 0.1 + 0.2, 0.3));
  assert.ok(!compareValues('exact', null, undefined));
});

test('seed is idempotent: second run writes nothing, no duplicates', async () => {
  const before = Problem.writes + ProblemTests.writes;
  const again = await seedProblems({ Problem, ProblemTests }, data);
  assert.deepEqual(again.problems, { inserted: 0, updated: 0, unchanged: N, stale: 0 });
  assert.deepEqual(again.tests, { inserted: 0, updated: 0, unchanged: N, stale: 0 });
  assert.equal(Problem.writes + ProblemTests.writes, before);
  assert.equal(Problem.rows.length, N);
});

test('seed updates only the changed problem', async () => {
  const changed = structuredClone(data);
  changed.problems[3].title = 'Changed Title';
  changed.problems[3].contentHash = 'new-hash';
  const res = await seedProblems({ Problem, ProblemTests }, changed);
  assert.deepEqual(res.problems, { inserted: 0, updated: 1, unchanged: N - 1, stale: 0 });
  assert.equal(Problem.rows.length, N);
  await seedProblems({ Problem, ProblemTests }, data); // restore
  assert.ok(Problem.rows.every((r) => r.title !== 'Changed Title'));
});

test('dry run writes nothing', async () => {
  const empty = { Problem: fakeModel(), ProblemTests: fakeModel() };
  const res = await seedProblems(empty, data, { dryRun: true });
  assert.equal(res.problems.inserted, N);
  assert.equal(empty.Problem.rows.length, 0);
});

test('list: public, paged, light fields only', async () => {
  const { status, body, headers } = await get('/api/problems?limit=5');
  assert.equal(status, 200);
  assert.equal(body.items.length, 5);
  assert.equal(body.total, N); assert.equal(body.pages, Math.ceil(N / 5)); assert.equal(body.page, 1);
  assert.deepEqual(Object.keys(body.items[0]).sort(), ['difficulty', 'order', 'slug', 'tags', 'title', 'topic']);
  assert.match(headers.get('cache-control'), /public/);
  const p2 = await get('/api/problems?limit=5&page=2');
  assert.notEqual(p2.body.items[0].slug, body.items[0].slug);
  const lastPage = Math.ceil(N / 5);
  const last = await get(`/api/problems?limit=5&page=${lastPage}`);
  assert.equal(last.body.items.length, N - 5 * (lastPage - 1));
  assert.equal((await get(`/api/problems?limit=5&page=${lastPage + 1}`)).body.items.length, 0);
});

test('list: filters, search and sorting', async () => {
  const t = await get('/api/problems?topic=linked-lists');
  assert.equal(t.body.total, data.problems.filter((p) => p.topic === 'linked-lists').length);
  assert.ok(t.body.items.every((p) => p.topic === 'linked-lists'));
  const d = await get('/api/problems?difficulty=hard');
  assert.equal(d.body.total, BY_DIFF.hard); assert.ok(d.body.items.every((p) => p.difficulty === 'hard'));
  const q = await get('/api/problems?q=SUBSET');
  assert.deepEqual(q.body.items.map((p) => p.slug), slugsOf((p) => p.title.toLowerCase().includes('subset')));
  assert.equal((await get('/api/problems?q=.*')).body.total, 0); // regex characters are escaped
  const byTitle = await getAll('/api/problems?sort=title');
  const titles = byTitle.body.items.map((p) => p.title.toLowerCase());
  assert.deepEqual(titles, [...titles].sort());
  const byDiff = await getAll('/api/problems?sort=difficulty&dir=desc');
  assert.equal(byDiff.body.items[0].difficulty, 'hard');
  assert.equal(byDiff.body.items.at(-1).difficulty, 'easy');
  const combo = await get('/api/problems?topic=arrays-hashing&difficulty=medium');
  assert.deepEqual(combo.body.items.map((p) => p.slug).sort(), slugsOf((p) => p.topic === 'arrays-hashing' && p.difficulty === 'medium').sort());
  assert.equal((await get('/api/problems?topic=&difficulty=&q=&page=')).body.total, N); // blanks ignored
});

test('list: bad query values are rejected', async () => {
  for (const qs of ['topic=nope', 'difficulty=extreme', 'page=0', 'limit=500', 'sort=random', 'q=' + 'a'.repeat(61)]) {
    const r = await get('/api/problems?' + qs);
    assert.equal(r.status, 400, qs);
  }
});

test('detail: full public content, no hidden tests or internals', async () => {
  const { status, body, headers } = await get('/api/problems/pair-with-target-sum');
  assert.equal(status, 200);
  const p = body.problem;
  assert.ok(p.hints.length >= 2 && p.approach && p.timeComplexity && p.spaceComplexity); // public by decision
  assert.ok(p.starters.cpp && p.starters.python && p.starters.javascript);
  assert.equal(p.contentHash, undefined); assert.equal(p.titleLower, undefined); assert.equal(p.tests, undefined); assert.equal(p._id, undefined);
  assert.ok(!JSON.stringify(body).includes('hiddenTests'));
  assert.match(headers.get('cache-control'), /public/);
  assert.equal((await get('/api/problems/does-not-exist')).status, 404);
  assert.equal((await get('/api/problems/BAD_SLUG!')).status, 404);
});

test('meta: counts per topic and difficulty', async () => {
  const { body } = await get('/api/problems/meta');
  assert.equal(body.total, N);
  assert.deepEqual(body.difficulty, BY_DIFF);
  assert.equal(body.topics.length, TOPICS.length);
  assert.equal(body.topics.find((t) => t.key === 'strings').total, data.problems.filter((p) => p.topic === 'strings').length);
});

test('progress endpoints need sign-in; status filter needs sign-in', async () => {
  assert.equal((await get('/api/progress/summary')).status, 401);
  assert.equal((await get('/api/progress/pair-with-target-sum')).status, 401);
  assert.equal((await get('/api/problems?status=solved')).status, 401);
  assert.equal((await get('/api/progress/summary', cookie('garbage'))).status, 401);
});

test('signed-in flow: record submissions, flags, filters, summary', async () => {
  const service = globalThis.__service;
  const problem = data.problems.find((p) => p.slug === 'pair-with-target-sum');
  const other = data.problems.find((p) => p.slug === 'longest-unique-substring');
  const rec = (status, language = 'python', p = problem) => service.recordSubmission({ userId: USER_A, problem: p, status, language });

  await rec('compile_error'); await rec('wrong_answer'); await rec('time_limit', 'cpp');
  let { body } = await get('/api/progress/pair-with-target-sum', cookie(tokenA));
  assert.deepEqual({ ...body.progress, lastAttemptAt: 'x' }, { solved: false, bestStatus: 'wrong_answer', language: 'cpp', attempts: 3, lastAttemptAt: 'x' });

  await rec('accepted', 'javascript'); await rec('wrong_answer'); // solved never reverts, best never drops
  body = (await get('/api/progress/pair-with-target-sum', cookie(tokenA))).body;
  assert.equal(body.progress.solved, true); assert.equal(body.progress.bestStatus, 'accepted'); assert.equal(body.progress.attempts, 5);

  await rec('runtime_error', 'python', other); // attempted only
  assert.equal(Progress.rows.filter((r) => r.userId === USER_A).length, 2); // one document per problem

  const list = await getAll('/api/problems', cookie(tokenA));
  const st = Object.fromEntries(list.body.items.map((p) => [p.slug, p.status]));
  assert.equal(st['pair-with-target-sum'], 'solved'); assert.equal(st['longest-unique-substring'], 'attempted'); assert.equal(st['all-subsets'], 'unsolved');
  assert.match(list.headers.get('cache-control'), /no-store/);

  assert.deepEqual((await get('/api/problems?status=solved', cookie(tokenA))).body.items.map((p) => p.slug), ['pair-with-target-sum']);
  assert.deepEqual((await get('/api/problems?status=attempted', cookie(tokenA))).body.items.map((p) => p.slug), ['longest-unique-substring']);
  const unsolved = await get('/api/problems?status=unsolved', cookie(tokenA));
  assert.equal(unsolved.body.total, N - 1);

  const sum = (await get('/api/progress/summary', cookie(tokenA))).body;
  assert.deepEqual(sum.solved, { total: 1, easy: 1, medium: 0, hard: 0 });
  assert.deepEqual(sum.totals, { total: N, ...BY_DIFF });
  assert.ok(Math.abs(sum.completionPercent - 100 / N) < 0.1, String(sum.completionPercent));
  assert.equal(sum.byTopic.find((t) => t.key === 'arrays-hashing').solved, 1);
  assert.equal(sum.byTopic.length, 13);

  // another user sees none of it
  const b = (await get('/api/progress/summary', cookie(tokenB))).body;
  assert.equal(b.solved.total, 0);
  assert.equal((await get('/api/progress/pair-with-target-sum', cookie(tokenB))).body.progress, null);
});

test('progress stores no code or output, only small fields', () => {
  const keys = new Set(Progress.rows.flatMap((r) => Object.keys(r)));
  assert.deepEqual([...keys].sort(), ['_id', 'attempts', 'bestRank', 'difficulty', 'language', 'lastAttemptAt', 'problemSlug', 'solved', 'topic', 'userId']);
});

test('recordSubmission rejects bad input', async () => {
  const service = globalThis.__service;
  const problem = data.problems[0];
  await assert.rejects(() => service.recordSubmission({ userId: USER_A, problem, status: 'bogus', language: 'cpp' }));
  await assert.rejects(() => service.recordSubmission({ userId: USER_A, problem, status: 'accepted', language: 'ruby' }));
});

test('no public route can mark a problem solved', async () => {
  for (const m of ['POST', 'PUT', 'PATCH']) {
    const r = await fetch(`${base}/api/progress/pair-with-target-sum`, { method: m, headers: { 'content-type': 'application/json', ...cookie(tokenA) }, body: '{"solved":true}' });
    assert.equal(r.status, 404, m);
  }
});

test('list uses few database reads per request', async () => {
  const before = Problem.reads + Progress.reads;
  await get('/api/problems?limit=20');
  assert.equal(Problem.reads + Progress.reads - before, 2); // page + count, nothing else for visitors
  const b2 = Problem.reads + Progress.reads;
  await get('/api/problems?limit=20', cookie(tokenA));
  assert.equal(Problem.reads + Progress.reads - b2, 3); // page + count + one progress lookup
});

// Runs every seed document through the real Mongoose schema (casting + validation). The fake DB used elsewhere in
// this file skips the schema, which is how a bad `signature.params` definition once got through unnoticed.
test('every problem and test document passes the real Mongoose schema', async () => {
  const { Problem } = await import('../src/models/Problem.js');
  const { ProblemTests } = await import('../src/models/ProblemTests.js');
  const data = JSON.parse(readFileSync(new URL('../data/problems.json', import.meta.url), 'utf8'));
  for (const doc of data.problems) {
    const m = new Problem(doc);
    const err = m.validateSync();
    assert.equal(err, undefined, `${doc.slug}: ${err?.message}`);
    assert.equal(m.signature.params[0].type, doc.signature.params[0].type, `${doc.slug}: param type lost in cast`);
  }
  for (const doc of data.tests) assert.equal(new ProblemTests(doc).validateSync(), undefined, doc.slug);
});
