import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';

process.env.JWT_SECRET = 'x'.repeat(40);
const { createProblemsRouter } = await import('../src/routes/problems.js');
const { createProgressRouter } = await import('../src/routes/progress.js');
const { createCatalog } = await import('../src/services/catalog.js');
const { createProgressService } = await import('../src/services/progress.js');
const { createStatsService } = await import('../src/services/stats.js');
const { seedProblems } = await import('../src/services/seed.js');
const { notFound, errorHandler } = await import('../src/middleware/error.js');
const { fakeModel } = await import('./helpers/fakeDb.js');
const { runChecks, formatReport } = await import('../scripts/check-deploy.js');
const { requireAuth } = await import('../src/middleware/auth.js');

const data = JSON.parse(readFileSync(new URL('../data/problems.json', import.meta.url), 'utf8'));
let server, base;

before(async () => {
  const Problem = fakeModel(); const ProblemTests = fakeModel(); const Progress = fakeModel(); const Submission = fakeModel();
  await seedProblems({ Problem, ProblemTests }, data);
  const catalog = createCatalog({ Problem });
  const app = express();
  app.use(cookieParser());
  app.get('/api/health/live', (_q, r) => r.json({ status: 'ok' }));
  app.get('/api/health', (_q, r) => r.json({ status: 'ok', db: 'connected', dbLatencyMs: 3 }));
  app.use('/api/problems', createProblemsRouter({ Problem, Progress, catalog }));
  app.use('/api/progress', createProgressRouter({ Progress, catalog, service: createProgressService({ Progress }), stats: createStatsService({ Progress, Submission, Problem, catalog }) }));
  app.use('/api/submissions', requireAuth);
  app.use('/api/execute', requireAuth);
  app.use('/api/ai', requireAuth);
  app.get('/', (_q, r) => r.set({ 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY' }).send('<div id="root"></div>'));
  app.use(notFound); app.use(errorHandler);
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('the deploy check passes against a correct deployment', async () => {
  const results = await runChecks(base);
  const failed = results.filter((r) => !r.ok);
  assert.deepEqual(failed, [], formatReport(results));
  assert.ok(results.length >= 18);
  assert.match(formatReport(results), /All \d+ checks passed/);
});

test('the deploy check reports a wrong library size and an unreachable host', async () => {
  const wrong = await runChecks(base, { fetchFn: (url, init) => (String(url).endsWith('/api/problems/meta') ? Promise.resolve(new Response(JSON.stringify({ total: 7, topics: [] }), { status: 200 })) : fetch(url, init)) });
  assert.equal(wrong.find((r) => r.name === 'Problem library is loaded').ok, false);
  const down = await runChecks('http://127.0.0.1:1');
  assert.ok(down.every((r) => !r.ok));
  assert.match(formatReport(down), /checks failed/);
});

test('public problem pages can be cached at the edge, the list and signed-in data cannot', async () => {
  const get = (p) => fetch(base + p);
  assert.match((await get('/api/problems/meta')).headers.get('cache-control'), /s-maxage/);
  assert.match((await get('/api/problems/pair-with-target-sum')).headers.get('cache-control'), /s-maxage/);
  const list = await get('/api/problems?limit=5');
  assert.doesNotMatch(list.headers.get('cache-control'), /s-maxage/);
  assert.match(list.headers.get('vary') || '', /Cookie/i);
});
