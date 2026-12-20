// The execution API end to end: real Express routers, real compilers and interpreters through the test provider,
// in-memory stand-ins for MongoDB. Covers auth, validation, quotas, refunds, secrecy of hidden tests and history.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';
import { fakeModel } from './helpers/fakeDb.js';
import { createLocalProvider, needs } from './helpers/localProvider.js';

process.env.JWT_SECRET = 'x'.repeat(40);
const { createExecuteRouter } = await import('../src/routes/execute.js');
const { createSubmissionsRouter } = await import('../src/routes/submissions.js');
const { createQuota } = await import('../src/services/quota.js');
const { createHistory } = await import('../src/services/history.js');
const { createProgressService } = await import('../src/services/progress.js');
const { seedProblems } = await import('../src/services/seed.js');
const { getExecConfig } = await import('../src/exec/config.js');
const { planBatches } = await import('../src/exec/runner.js');
const { ProviderError } = await import('../src/exec/providers/errors.js');
const { notFound, errorHandler } = await import('../src/middleware/error.js');
const { signToken } = await import('../src/utils/token.js');

const data = JSON.parse(readFileSync(new URL('../data/problems.json', import.meta.url), 'utf8'));
const fx = (slug, ext) => readFileSync(new URL(`./fixtures/solutions/${slug}.${ext}`, import.meta.url), 'utf8');
const silent = { error() {}, warn() {}, info() {} };
const U = ['64b000000000000000000001', '64b000000000000000000002', '64b000000000000000000003', '64b000000000000000000004'];
const tok = (id) => signToken({ _id: id, name: 'T' });

function fakeUsage() {
  const rows = [];
  const dup = () => Object.assign(new Error('E11000 duplicate key'), { code: 11000 });
  return {
    rows,
    async createIndexes() {},
    findOneAndUpdate(filter, update) {
      return { lean: async () => {
        let doc = rows.find((d) => d.key === filter.key && d.day === filter.day);
        if (doc) { if (!((doc.count || 0) <= filter.count.$lte)) throw dup(); }
        else { doc = { key: filter.key, day: filter.day, count: 0 }; rows.push(doc); }
        doc.count += update.$inc.count;
        return { count: doc.count };
      } };
    },
    async updateOne(filter, update) {
      const d = rows.find((r) => r.key === filter.key && r.day === filter.day && r.count >= filter.count.$gte);
      if (d) d.count += update.$inc.count;
    },
    count: (key) => rows.find((r) => r.key === key)?.count ?? 0,
  };
}

async function boot({ provider, config = {}, keep } = {}) {
  const cfg = { ...getExecConfig({}), ...config };
  const Problem = fakeModel(); const ProblemTests = fakeModel(); const Progress = fakeModel(); const Submission = fakeModel();
  await seedProblems({ Problem, ProblemTests }, data);
  const usage = fakeUsage();
  const history = createHistory({ Submission, keep: keep ?? cfg.historyPerProblem });
  const progressService = createProgressService({ Progress });
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use('/api/execute', createExecuteRouter({ Problem, ProblemTests, progressService, provider, config: cfg, logger: silent, history, quota: createQuota({ Usage: usage, config: cfg }) }));
  app.use('/api/submissions', createSubmissionsRouter({ history }));
  app.use(notFound); app.use(errorHandler);
  const server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, { user, body, method = 'POST' } = {}) => {
    const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(user ? { cookie: `af_token=${tok(user)}` } : {}) }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
    const text = await r.text();
    return { status: r.status, body: JSON.parse(text), text, headers: r.headers };
  };
  return { call, usage, Progress, Submission, Problem, ProblemTests, close: () => server.close() };
}

const SLUG = 'pair-with-target-sum';
const EXT = { cpp: 'cpp', python: 'py', javascript: 'js' };
const payload = (language, code = EXT[language] ? fx(SLUG, EXT[language]) : 'x', extra = {}) => ({ slug: SLUG, language, code, ...extra });
const hiddenArgsText = () => data.tests.find((t) => t.slug === SLUG).tests.map((t) => JSON.stringify(t.args));

let env;
before(async () => { env = await boot({ provider: createLocalProvider(), config: { burstPerMin: 1000 } }); });
after(() => env.close());

test('every execution route needs sign-in', { skip: needs('python') }, async () => {
  for (const p of ['/api/execute/run', '/api/execute/custom', '/api/execute/submit']) {
    const r = await env.call(p, { body: payload('python') });
    assert.equal(r.status, 401, p);
  }
  assert.equal((await env.call(`/api/submissions/${SLUG}`, { method: 'GET' })).status, 401);
  assert.equal(env.usage.rows.length, 0, 'nothing is counted for signed-out requests');
});

test('bad requests are rejected before anything runs or is counted', { skip: needs('python') }, async () => {
  const cases = [
    payload('ruby'), { ...payload('python'), slug: '../etc/passwd' }, { ...payload('python'), code: '' },
    { ...payload('python'), code: 'x'.repeat(30000) }, { slug: SLUG }, { ...payload('python'), code: 'a\u0000b' },
  ];
  for (const body of cases) {
    const r = await env.call('/api/execute/run', { user: U[0], body });
    assert.equal(r.status, 400, JSON.stringify(body).slice(0, 80));
  }
  assert.equal((await env.call('/api/execute/run', { user: U[0], body: '{not json' })).status, 400);
  assert.equal((await env.call('/api/execute/run', { user: U[0], body: { ...payload('python'), slug: 'no-such-problem' } })).status, 404);
  assert.equal(env.usage.count(`u:${U[0]}`), 0);
});

for (const language of ['cpp', 'python', 'javascript']) {
  test(`run (${language}): examples only, nothing recorded`, { skip: needs(language) }, async () => {
    const r = await env.call('/api/execute/run', { user: U[1], body: payload(language) });
    assert.equal(r.status, 200, r.text);
    assert.equal(r.body.mode, 'run');
    assert.equal(r.body.verdict, 'accepted');
    assert.equal(r.body.passed, r.body.total);
    assert.equal(r.body.results.length, r.body.total);
    assert.ok(r.body.results.every((x) => x.input && x.expected && x.status === 'passed'));
    assert.equal(r.headers.get('cache-control'), 'no-store');
    assert.equal(env.Progress.rows.filter((p) => String(p.userId) === U[1]).length, 0, 'Run writes no progress');
  });
}

test('run: wrong answer shows the actual value for examples', { skip: needs('python') }, async () => {
  const r = await env.call('/api/execute/run', { user: U[1], body: payload('python', 'class Solution:\n    def pairWithTargetSum(self, nums, target):\n        return [0, 0]\n') });
  assert.equal(r.body.verdict, 'wrong_answer');
  assert.equal(r.body.results[0].actual, '[0,0]');
});

test('run: user output is returned, and the marker never is', { skip: needs('python') }, async () => {
  const code = 'class Solution:\n    def pairWithTargetSum(self, nums, target):\n        print("debug line")\n        return [0, 1]\n';
  const r = await env.call('/api/execute/run', { user: U[1], body: payload('python', code) });
  assert.match(r.body.stdout, /debug line/);
  assert.doesNotMatch(r.text, /AF[0-9a-f]{24}/);
});

test('submit: accepted records progress and history, and exposes nothing about hidden tests', { skip: needs('python') }, async () => {
  const r = await env.call('/api/execute/submit', { user: U[2], body: payload('python') });
  assert.equal(r.status, 200, r.text);
  assert.equal(r.body.verdict, 'accepted');
  assert.equal(r.body.passed, r.body.total);
  assert.ok(r.body.total > 12);
  const hidden = r.body.results.filter((x) => x.kind === 'hidden');
  assert.ok(hidden.length >= 12);
  for (const h of hidden) assert.deepEqual(Object.keys(h).sort(), ['index', 'kind', 'label', 'status']);
  for (const argsText of hiddenArgsText()) assert.ok(!r.text.includes(argsText), 'a hidden input leaked');
  assert.doesNotMatch(r.text, /"expected":\[[^\]]*\]/, 'no expected arrays beyond example text');
  const prog = env.Progress.rows.find((p) => String(p.userId) === U[2]);
  assert.deepEqual([prog.solved, prog.attempts], [true, 1]);
  assert.equal(r.body.submission.verdict, 'accepted');
  const h = await env.call(`/api/submissions/${SLUG}`, { user: U[2], method: 'GET' });
  assert.equal(h.body.submissions.length, 1);
  assert.deepEqual(Object.keys(h.body.submissions[0]).sort(), ['createdAt', 'id', 'language', 'memoryKb', 'passed', 'timeMs', 'total', 'verdict']);
});

test('submit: wrong answer counts as an attempt, never solves, and gives only a generic hidden-test message', { skip: needs('python') }, async () => {
  // Correct on the public examples (all tiny), wrong on the larger hidden tests
  const code = fx(SLUG, 'py').replace('        seen = {}', '        if len(nums) > 4:\n            return [9, 9]\n        seen = {}');
  const r = await env.call('/api/execute/submit', { user: U[3], body: payload('python', code) });
  assert.equal(r.body.verdict, 'wrong_answer');
  assert.ok(r.body.passed >= 1 && r.body.passed < r.body.total);
  assert.equal(r.body.message, 'Your output did not match on a hidden test.');
  const prog = env.Progress.rows.find((p) => String(p.userId) === U[3]);
  assert.deepEqual([prog.solved, prog.attempts], [false, 1]);
  // A later Accepted solves it, and a later failure cannot un-solve it
  await env.call('/api/execute/submit', { user: U[3], body: payload('javascript') });
  await env.call('/api/execute/submit', { user: U[3], body: payload('python', code) });
  const after = env.Progress.rows.find((p) => String(p.userId) === U[3]);
  assert.deepEqual([after.solved, after.attempts], [true, 3]);
});

test('submit: compile errors are recorded and shown', { skip: needs('python') }, async () => {
  const r = await env.call('/api/execute/submit', { user: U[3], body: payload('python', 'class Solution:\n    def pairWithTargetSum(self nums, target):\n        return []\n') });
  assert.equal(r.body.verdict, 'compile_error');
  assert.match(r.body.message, /SyntaxError/);
  assert.ok(r.body.results.every((x) => x.status === 'skipped'));
});

test('submit: a crash on a hidden test does not reveal its message', { skip: needs('python') }, async () => {
  const code = fx(SLUG, 'py').replace('        seen = {}', '        if len(nums) > 4:\n            raise ValueError("secret " + str(nums))\n        seen = {}');
  const r = await env.call('/api/execute/submit', { user: U[2], body: payload('python', code) });
  assert.equal(r.body.verdict, 'runtime_error');
  assert.equal(r.body.message, 'Your program crashed on a hidden test.');
  assert.ok(!r.text.includes('secret'), r.text);
});

test('custom input: validated against the signature and returns the actual result', { skip: needs('python') }, async () => {
  const ok = await env.call('/api/execute/custom', { user: U[1], body: payload('python', undefined, { args: [[1, 5, 9], 14] }) });
  assert.equal(ok.status, 200, ok.text);
  assert.deepEqual([ok.body.verdict, ok.body.output], ['ran', '[1,2]']);
  const bads = [[[1, 5, 9]], [[1, 5, 9], 'x'], ['no', 3], [[1, 5, 9], 99999999999], [[1.5], 2]];
  for (const args of bads) {
    const r = await env.call('/api/execute/custom', { user: U[1], body: payload('python', undefined, { args }) });
    assert.equal(r.status, 400, JSON.stringify(args));
    assert.equal(r.body.error.details.code, 'bad_args');
  }
  const crash = await env.call('/api/execute/custom', { user: U[1], body: payload('python', 'class Solution:\n    def pairWithTargetSum(self, n, t):\n        return n[99]\n', { args: [[1], 1] }) });
  assert.equal(crash.body.verdict, 'runtime_error');
  assert.match(crash.body.error, /IndexError/);
  assert.equal(env.Progress.rows.filter((p) => String(p.userId) === U[1]).length, 0, 'custom runs record nothing');
});

test('history is private to each user', { skip: needs('python') }, async () => {
  const other = await env.call(`/api/submissions/${SLUG}`, { user: U[1], method: 'GET' });
  assert.deepEqual(other.body.submissions, []);
  assert.equal((await env.call('/api/submissions/..%2Fx', { user: U[1], method: 'GET' })).status, 404);
});

test('batching: tests are split so each call stays under the output cap', () => {
  const tests = Array.from({ length: 10 }, (_, i) => ({ hidden: true, args: [], expected: Array.from({ length: 3000 }, (_, k) => k + i) }));
  const batches = planBatches(tests, 40000);
  assert.ok(batches.length > 1);
  assert.equal(batches.flat().length, 10);
  assert.deepEqual(batches.flat().map((t) => t.globalIndex), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(planBatches(tests.slice(0, 1), 40000).length, 1);
});

test('submit across several provider calls merges results and charges one unit per call', { skip: needs('python') }, async () => {
  const e = await boot({ provider: createLocalProvider(), config: { batchOutputBytes: 1500 } });
  try {
    const slug = 'all-subsets';
    const body = { slug, language: 'python', code: fx(slug, 'py') };
    const r = await e.call('/api/execute/submit', { user: U[0], body });
    assert.equal(r.status, 200, r.text);
    assert.equal(r.body.verdict, 'accepted');
    assert.equal(r.body.passed, r.body.total);
    const calls = e.usage.count(`u:${U[0]}`);
    assert.ok(calls > 1, `expected several provider calls, used ${calls}`);
    assert.equal(e.usage.count('global'), calls);
    assert.deepEqual(r.body.results.map((x) => x.index), r.body.results.map((_, i) => i));
    // A compile error stops after the first call and the unused calls are given back
    const before = e.usage.count(`u:${U[0]}`);
    const bad = await e.call('/api/execute/submit', { user: U[0], body: { ...body, code: 'class Solution:\n    def allSubsets(self nums):\n        pass\n' } });
    assert.equal(bad.body.verdict, 'compile_error');
    assert.equal(e.usage.count(`u:${U[0]}`) - before, 1);
  } finally { e.close(); }
});

// ---- Configuration, quotas and failure handling use their own app instances
test('no provider configured: 503 exec_not_configured, nothing counted, auth still required first', { skip: needs('python') }, async () => {
  const e = await boot({ provider: null });
  try {
    assert.equal((await e.call('/api/execute/run', { body: payload('python') })).status, 401);
    const r = await e.call('/api/execute/run', { user: U[0], body: payload('python') });
    assert.equal(r.status, 503);
    assert.equal(r.body.error.details.code, 'exec_not_configured');
    assert.equal(e.usage.rows.length, 0);
  } finally { e.close(); }
});

test('per-user daily quota: counted, refused with a reset time, other users unaffected', { skip: needs('python') }, async () => {
  const e = await boot({ provider: createLocalProvider(), config: { userDaily: 3, globalDaily: 100, burstPerMin: 100 } });
  try {
    for (let i = 0; i < 3; i++) {
      const r = await e.call('/api/execute/run', { user: U[0], body: payload('python') });
      assert.equal(r.status, 200);
      assert.deepEqual([r.body.quota.used, r.body.quota.remaining, r.body.quota.limit], [i + 1, 2 - i, 3]);
    }
    const over = await e.call('/api/execute/run', { user: U[0], body: payload('python') });
    assert.equal(over.status, 429);
    assert.equal(over.body.error.details.code, 'quota_user');
    assert.ok(new Date(over.body.error.details.resetsAt) > new Date());
    assert.equal(e.usage.count(`u:${U[0]}`), 3, 'a refused request is not counted');
    assert.equal((await e.call('/api/execute/run', { user: U[1], body: payload('python') })).status, 200);
  } finally { e.close(); }
});

test('global daily cap: stops everyone, and the user is not charged for the refused request', { skip: needs('python') }, async () => {
  const e = await boot({ provider: createLocalProvider(), config: { userDaily: 10, globalDaily: 2, burstPerMin: 100 } });
  try {
    assert.equal((await e.call('/api/execute/run', { user: U[0], body: payload('python') })).status, 200);
    assert.equal((await e.call('/api/execute/run', { user: U[1], body: payload('python') })).status, 200);
    const r = await e.call('/api/execute/run', { user: U[2], body: payload('python') });
    assert.equal(r.status, 429);
    assert.equal(r.body.error.details.code, 'quota_global');
    assert.equal(e.usage.count(`u:${U[2]}`), 0);
  } finally { e.close(); }
});

test('provider failures: friendly 503, quota refunded, no progress, no key in the response', { skip: needs('python') }, async () => {
  const KEY = 'sk-secret-key-value';
  for (const [err, code] of [[new ProviderError('unavailable', 'down'), 'exec_unavailable'], [new ProviderError('timeout', 'slow'), 'exec_unavailable'], [new ProviderError('auth', `bad key ${KEY}`, { httpStatus: 401 }), 'exec_unavailable'], [new ProviderError('rate_limited', 'busy', { retryAfterSec: 9 }), 'exec_busy']]) {
    const e = await boot({ provider: { name: 'broken', execute: async () => { throw err; } }, config: { burstPerMin: 100 } });
    try {
      for (const path of ['run', 'submit']) {
        const r = await e.call(`/api/execute/${path}`, { user: U[0], body: payload('python') });
        assert.equal(r.status, 503, path);
        assert.equal(r.body.error.details.code, code);
        assert.ok(!r.text.includes(KEY));
      }
      assert.equal(e.usage.count(`u:${U[0]}`), 0, 'failed provider calls are refunded');
      assert.equal(e.usage.count('global'), 0);
      assert.equal(e.Progress.rows.length, 0);
      assert.equal(e.Submission.rows.length, 0);
    } finally { e.close(); }
  }
});

test('one execution at a time per user', { skip: needs('python') }, async () => {
  const slow = { name: 'slow', execute: async (a) => { await new Promise((r) => setTimeout(r, 400)); return createLocalProvider().execute(a); } };
  const e = await boot({ provider: slow, config: { burstPerMin: 100 } });
  try {
    const [a, b] = await Promise.all([
      e.call('/api/execute/run', { user: U[0], body: payload('python') }),
      new Promise((r) => setTimeout(r, 100)).then(() => e.call('/api/execute/run', { user: U[0], body: payload('python') })),
    ]);
    assert.deepEqual([a.status, b.status], [200, 429]);
    assert.equal(b.body.error.details.code, 'exec_in_progress');
    assert.equal((await e.call('/api/execute/run', { user: U[0], body: payload('python') })).status, 200, 'lock is released afterwards');
    assert.equal(e.usage.count(`u:${U[0]}`), 2);
  } finally { e.close(); }
});

test('burst limit: per user, counts every attempt', { skip: needs('python') }, async () => {
  const e = await boot({ provider: createLocalProvider(), config: { burstPerMin: 3 } });
  try {
    for (let i = 0; i < 3; i++) assert.equal((await e.call('/api/execute/run', { user: U[0], body: { slug: 'x' } })).status, 400);
    const r = await e.call('/api/execute/run', { user: U[0], body: payload('python') });
    assert.equal(r.status, 429);
    assert.equal(r.body.error.details.code, 'exec_rate_limited');
    assert.equal((await e.call('/api/execute/run', { user: U[1], body: payload('python') })).status, 200, 'another user is unaffected');
  } finally { e.close(); }
});

test('history keeps only the newest entries per user and problem', { skip: needs('python') }, async () => {
  const e = await boot({ provider: createLocalProvider(), config: { burstPerMin: 100 }, keep: 3 });
  try {
    for (let i = 0; i < 5; i++) await e.call('/api/execute/submit', { user: U[0], body: payload('python') });
    const h = await e.call(`/api/submissions/${SLUG}`, { user: U[0], method: 'GET' });
    assert.equal(h.body.submissions.length, 3);
    assert.equal(e.Submission.rows.length, 3);
  } finally { e.close(); }
});

test('a database failure while recording does not hide the verdict', { skip: needs('python') }, async () => {
  const e = await boot({ provider: createLocalProvider() });
  try {
    e.Progress.updateOne = async () => { throw new Error('db down'); };
    const r = await e.call('/api/execute/submit', { user: U[0], body: payload('python') });
    assert.equal(r.status, 200);
    assert.equal(r.body.verdict, 'accepted');
    assert.equal(r.body.submission, null);
  } finally { e.close(); }
});
