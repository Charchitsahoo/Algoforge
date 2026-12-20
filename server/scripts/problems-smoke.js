// End-to-end check of the problem library against the REAL database in .env.
//   npm run smoke:problems
// It seeds (twice, to prove no duplicates), exercises the API over HTTP, records progress for a throwaway
// user id, and deletes that progress afterwards. It never touches the users collection or the debug route.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import mongoose from 'mongoose';
import { connectWithRetry, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { Problem } from '../src/models/Problem.js';
import { ProblemTests } from '../src/models/ProblemTests.js';
import { Progress } from '../src/models/Progress.js';
import { seedProblems, ensureIndexes } from '../src/services/seed.js';
import { progressService } from '../src/services/shared.js';
import { signToken } from '../src/utils/token.js';

const data = JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'problems.json'), 'utf8'));
let failures = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); if (!ok) failures++; };

if (!process.env.MONGODB_URI || /<|xxxxx/.test(process.env.MONGODB_URI)) { console.error('Set a real MONGODB_URI in server/.env first.'); process.exit(1); }
if (!process.env.JWT_SECRET) { console.error('Set JWT_SECRET in server/.env first.'); process.exit(1); }

const userId = new mongoose.Types.ObjectId();
let server;
try {
  await connectWithRetry({ attempts: 3 });
  await ensureIndexes([Problem, ProblemTests, Progress]);

  // --- seeding
  const first = await seedProblems({ Problem, ProblemTests }, data);
  const second = await seedProblems({ Problem, ProblemTests }, data);
  const total = data.problems.length;
  check('seed: second run changes nothing', second.problems.inserted + second.problems.updated === 0 && second.tests.inserted + second.tests.updated === 0, JSON.stringify(second.problems));
  check('seed: no duplicate problems', (await Problem.countDocuments({})) === total, `${await Problem.countDocuments({})} in db, ${total} in file`);
  check('seed: tests stored separately', (await ProblemTests.countDocuments({})) === total);
  void first;

  // --- indexes
  const idx = async (M) => (await M.collection.indexes()).map((i) => i.name);
  const pi = await idx(Problem);
  check('index: unique slug', (await Problem.collection.indexes()).some((i) => i.key.slug === 1 && i.unique));
  check('index: topic+difficulty+order', pi.some((n) => n.startsWith('topic_1_difficultyRank_1_order_1')), pi.join(', '));
  check('index: progress unique (userId, problemSlug)', (await Progress.collection.indexes()).some((i) => i.unique && i.key.userId === 1 && i.key.problemSlug === 1));

  // --- API over HTTP
  const app = createApp();
  await new Promise((r) => { server = app.listen(0, r); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async (p, token) => { const r = await fetch(base + p, { headers: token ? { cookie: `af_token=${token}` } : {} }); return { status: r.status, body: await r.json() }; };

  const list = await get('/api/problems?limit=5');
  check('list: 200, 5 items, total matches', list.status === 200 && list.body.items.length === 5 && list.body.total === total, `total ${list.body.total}`);
  check('list: light fields only', !('description' in list.body.items[0]) && !('starters' in list.body.items[0]));
  check('list: topic filter', (await get('/api/problems?topic=graphs')).body.items.every((p) => p.topic === 'graphs'));
  check('list: search', (await get('/api/problems?q=subset')).body.items.some((p) => p.slug === 'all-subsets'));
  check('list: sort by difficulty desc', (await get('/api/problems?sort=difficulty&dir=desc&limit=1')).body.items[0].difficulty === 'hard');
  const detail = await get('/api/problems/pair-with-target-sum');
  check('detail: hints, approach, complexity public', detail.status === 200 && detail.body.problem.hints.length > 1 && !!detail.body.problem.approach && !!detail.body.problem.timeComplexity);
  check('detail: no hidden tests or internals', !('tests' in detail.body.problem) && !('contentHash' in detail.body.problem));
  check('detail: unknown slug is 404', (await get('/api/problems/nope')).status === 404);
  const meta = await get('/api/problems/meta');
  check('meta: totals', meta.status === 200 && meta.body.total === total);

  // --- progress with the real upsert operators
  const token = signToken({ _id: userId, name: 'Smoke Test' });
  check('progress: signed out is 401', (await get('/api/progress/summary')).status === 401);
  const problem = data.problems.find((p) => p.slug === 'pair-with-target-sum');
  for (const [status, lang] of [['wrong_answer', 'python'], ['time_limit', 'cpp'], ['accepted', 'javascript'], ['wrong_answer', 'python']]) {
    await progressService.recordSubmission({ userId, problem, status, language: lang });
  }
  const mine = await get('/api/progress/pair-with-target-sum', token);
  check('progress: attempts counted, solved sticks, best is accepted', mine.body.progress?.attempts === 4 && mine.body.progress.solved === true && mine.body.progress.bestStatus === 'accepted', JSON.stringify(mine.body.progress));
  check('progress: one document for the problem', (await Progress.countDocuments({ userId })) === 1);
  const sum = await get('/api/progress/summary', token);
  check('summary: 1 solved (easy)', sum.body.solved?.total === 1 && sum.body.solved.easy === 1, JSON.stringify(sum.body.solved));
  check('list: status filter solved', (await get('/api/problems?status=solved', token)).body.items.map((p) => p.slug).join() === 'pair-with-target-sum');
  check('list: status flag on items', (await get('/api/problems?limit=50', token)).body.items.find((p) => p.slug === 'pair-with-target-sum')?.status === 'solved');
  check('list: status filter needs sign-in', (await get('/api/problems?status=solved')).status === 401);
} catch (err) {
  console.error('Smoke test crashed:', err);
  failures++;
} finally {
  try { await Progress.deleteMany({ userId }); } catch { /* ignore */ }
  server?.close();
  await disconnectDB().catch(() => {});
}
console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed. Temporary progress data removed.');
process.exit(failures ? 1 : 0);
