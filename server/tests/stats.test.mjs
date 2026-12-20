import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';

process.env.JWT_SECRET = 'x'.repeat(40);
const { createProgressRouter } = await import('../src/routes/progress.js');
const { createCatalog } = await import('../src/services/catalog.js');
const { createProgressService } = await import('../src/services/progress.js');
const { createStatsService, computeActivity, computeWeakTopics, dayKey } = await import('../src/services/stats.js');
const { seedProblems } = await import('../src/services/seed.js');
const { notFound, errorHandler } = await import('../src/middleware/error.js');
const { signToken } = await import('../src/utils/token.js');
const { fakeModel } = await import('./helpers/fakeDb.js');

const data = JSON.parse(readFileSync(new URL('../data/problems.json', import.meta.url), 'utf8'));
const NOW = new Date('2026-12-20T10:00:00Z');
const at = (daysAgo, hour = 8) => new Date(Date.UTC(2026, 11, 20 - daysAgo, hour));

test('dayKey follows the user time zone', () => {
  const d = new Date('2026-12-20T20:00:00Z');
  assert.equal(dayKey(d, 0), '2026-12-20');
  assert.equal(dayKey(d, 330), '2026-12-21'); // IST is past midnight already
  assert.equal(dayKey(d, -300), '2026-12-20');
});

test('streaks: current counts back from today or yesterday, longest is the best run', () => {
  const a = computeActivity([at(0), at(1), at(1, 12), at(2), at(10), at(11), at(12), at(13), at(14)], NOW);
  assert.equal(a.currentStreak, 3);
  assert.equal(a.longestStreak, 5);
  assert.equal(a.activeDays, 8);
  assert.equal(a.practicedToday, true);

  // nothing today yet: yesterday keeps the streak alive
  const b = computeActivity([at(1), at(2)], NOW);
  assert.equal(b.currentStreak, 2); assert.equal(b.practicedToday, false);
  // a gap of a full day breaks it
  assert.equal(computeActivity([at(2), at(3)], NOW).currentStreak, 0);
  assert.deepEqual(computeActivity([], NOW).days.every((d) => d.count === 0), true);
});

test('calendar covers 12 whole weeks ending today, with counts and weekdays', () => {
  const a = computeActivity([at(0), at(0, 3), at(83)], NOW);
  assert.equal(a.days.length, 84);
  assert.equal(a.days.at(-1).date, '2026-12-20'); assert.equal(a.days.at(-1).count, 2);
  assert.equal(a.days[0].date, '2026-09-28'); assert.equal(a.days[0].count, 1);
  assert.equal(a.days.at(-1).dow, 0); // 2026-12-20 is a Sunday
  assert.equal(computeActivity([at(84)], NOW).days.reduce((n, d) => n + d.count, 0), 0, 'older than the calendar is not drawn');
});

test('time zone shifts which day a submission belongs to', () => {
  const late = new Date('2026-12-20T20:30:00Z'); // 02:00 on the 21st in IST
  const now = new Date('2026-12-20T21:00:00Z');
  assert.equal(computeActivity([late], now, 0).days.at(-1).date, '2026-12-20');
  const ist = computeActivity([late], now, 330);
  assert.equal(ist.days.at(-1).date, '2026-12-21'); assert.equal(ist.days.at(-1).count, 1);
});

test('weak topics rank unsolved attempts and ignore topics with nothing unsolved', () => {
  const docs = [
    { topic: 'graphs', solved: false, attempts: 4 }, { topic: 'graphs', solved: false, attempts: 2 }, { topic: 'graphs', solved: true, attempts: 1 },
    { topic: 'strings', solved: false, attempts: 5 }, { topic: 'strings', solved: true, attempts: 1 },
    { topic: 'sorting', solved: true, attempts: 1 },
  ];
  const w = computeWeakTopics(docs);
  assert.deepEqual(w.map((t) => t.key), ['graphs', 'strings']);
  assert.deepEqual({ ...w[0] }, { key: 'graphs', name: 'Graphs', attempted: 3, solved: 1, attempts: 7, unsolved: 2, solveRate: 33 });
  assert.equal(computeWeakTopics(docs, 1).length, 1);
});

let server, base, Problem, Progress, Submission, tokenA, tokenB, tokenC;
const A = '64b000000000000000000001', B = '64b000000000000000000002', C = '64b000000000000000000003';
const cookie = (t) => ({ cookie: `af_token=${t}` });
const get = async (p, h = {}) => { const r = await fetch(base + p, { headers: h }); return { status: r.status, body: await r.json(), headers: r.headers }; };

before(async () => {
  Problem = fakeModel(); Progress = fakeModel(); Submission = fakeModel();
  await seedProblems({ Problem, ProblemTests: fakeModel() }, data);
  const catalog = createCatalog({ Problem });
  const service = createProgressService({ Progress });
  const stats = createStatsService({ Progress, Submission, Problem, catalog });
  const app = express();
  app.use(cookieParser());
  app.use('/api/progress', createProgressRouter({ Progress, catalog, service, stats }));
  app.use(notFound); app.use(errorHandler);
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
  tokenA = signToken({ _id: A, name: 'A' }); tokenB = signToken({ _id: B, name: 'B' }); tokenC = signToken({ _id: C, name: 'C' });

  const slug = (s) => data.problems.find((p) => p.slug === s);
  const p1 = slug('pair-with-target-sum'), p2 = slug('longest-unique-substring');
  await service.recordSubmission({ userId: A, problem: p1, status: 'wrong_answer', language: 'python' });
  await service.recordSubmission({ userId: A, problem: p1, status: 'accepted', language: 'python' });
  await service.recordSubmission({ userId: A, problem: p2, status: 'wrong_answer', language: 'cpp' });
  await service.recordSubmission({ userId: A, problem: p2, status: 'time_limit', language: 'cpp' });
  const sub = (userId, problemSlug, verdict, createdAt) => Submission.rows.push({ _id: `s${Submission.rows.length}`, userId, problemSlug, language: 'python', verdict, passed: 3, total: 12, createdAt });
  const now = new Date();
  sub(A, p1.slug, 'wrong_answer', new Date(now - 3000)); sub(A, p1.slug, 'accepted', new Date(now - 2000));
  sub(A, p2.slug, 'time_limit', new Date(now - 1000));
  sub(B, p1.slug, 'accepted', new Date(now - 500)); // another user's data must never show up for A
});
after(() => server.close());

test('stats need sign-in', async () => {
  assert.equal((await get('/api/progress/stats')).status, 401);
  assert.equal((await get('/api/progress/stats', cookie('garbage'))).status, 401);
});

test('stats for a user with activity', async () => {
  const r = await get('/api/progress/stats?tz=330', cookie(tokenA));
  assert.equal(r.status, 200);
  assert.match(r.headers.get('cache-control'), /no-store/);
  const b = r.body;
  assert.equal(b.activity.currentStreak, 1); assert.equal(b.activity.practicedToday, true);
  assert.equal(b.activity.days.length, 84);
  assert.deepEqual(b.submissions, { total: 3, accepted: 1 });
  assert.deepEqual(b.recent.map((x) => x.verdict), ['time_limit', 'accepted', 'wrong_answer']); // newest first, only A's
  assert.equal(b.recent[0].title, data.problems.find((p) => p.slug === 'longest-unique-substring').title);
  assert.deepEqual(b.weakTopics.map((t) => t.key), ['strings']);
  assert.equal(b.next.slug, 'longest-unique-substring'); // started, not solved
  assert.match(b.next.reason, /tried this 2 times/);
  // verdicts only: no code, no test data anywhere in the payload
  const text = JSON.stringify(b);
  for (const k of ['code', 'stdout', 'expected', 'hidden']) assert.ok(!text.includes(`"${k}"`), k);
});

test('stats for a brand-new user: empty history, a starter suggestion', async () => {
  const b = (await get('/api/progress/stats', cookie(tokenC))).body;
  assert.equal(b.activity.currentStreak, 0); assert.equal(b.activity.longestStreak, 0);
  assert.deepEqual(b.recent, []); assert.deepEqual(b.weakTopics, []);
  assert.equal(b.next.difficulty, 'easy'); assert.match(b.next.reason, /first problem/);
});

test('bad tz values fall back to UTC instead of failing', async () => {
  for (const tz of ['abc', '99999', '-5000', '']) assert.equal((await get(`/api/progress/stats?tz=${tz}`, cookie(tokenA))).status, 200);
});

test('suggestion skips solved problems and picks the least-practised topic when nothing is open', async () => {
  const slugs = data.problems.filter((p) => p.topic === 'graphs').map((p) => p.slug);
  for (const s of slugs) Progress.rows.push({ _id: `g${s}`, userId: B, problemSlug: s, topic: 'graphs', difficulty: 'easy', solved: true, attempts: 1 });
  const first = data.problems.find((p) => p.topic === 'strings' && p.difficulty === 'easy');
  const b = (await get('/api/progress/stats', cookie(tokenB))).body;
  assert.notEqual(b.next.topic, 'graphs', 'a fully solved topic is never suggested');
  assert.match(b.next.reason, /least-practised/);
  assert.ok(first);
});
