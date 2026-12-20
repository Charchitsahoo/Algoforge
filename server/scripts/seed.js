// Loads data/problems.json into MongoDB.
//   npm run seed                 create or update only what changed (safe to run any number of times)
//   npm run seed -- --dry-run    show what would change, write nothing
//   npm run seed -- --prune      also delete problems that are no longer in the data file
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { connectWithRetry, disconnectDB } from '../src/config/db.js';
import { Problem } from '../src/models/Problem.js';
import { ProblemTests } from '../src/models/ProblemTests.js';
import { Progress } from '../src/models/Progress.js';
import { ExecUsage } from '../src/models/ExecUsage.js';
import { Submission } from '../src/models/Submission.js';
import { User } from '../src/models/User.js';
import { AiUsage } from '../src/models/AiUsage.js';
import { AiHintCache } from '../src/models/AiHintCache.js';
import { seedProblems, ensureIndexes } from '../src/services/seed.js';

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'problems.json');
const data = JSON.parse(readFileSync(file, 'utf8'));
const dryRun = process.argv.includes('--dry-run');
const prune = process.argv.includes('--prune');

if (!process.env.MONGODB_URI) { console.error('MONGODB_URI is not set (put it in server/.env).'); process.exit(1); }
if (/<|xxxxx/.test(process.env.MONGODB_URI)) { console.error('MONGODB_URI still contains a placeholder.'); process.exit(1); }

try {
  await connectWithRetry({ attempts: 3 });
  if (!dryRun) await ensureIndexes([Problem, ProblemTests, Progress, ExecUsage, Submission, User, AiUsage, AiHintCache]);
  const res = await seedProblems({ Problem, ProblemTests }, data, { dryRun, prune });
  const line = (n, s) => `${n.padEnd(14)} inserted ${s.inserted}, updated ${s.updated}, unchanged ${s.unchanged}${s.stale ? `, not in file ${s.stale}` : ''}`;
  console.log(dryRun ? 'DRY RUN (nothing written)' : 'Seed finished');
  console.log(line('problems', res.problems));
  console.log(line('problem_tests', res.tests));
  if (res.pruned) console.log(`pruned ${res.pruned}`);
  await disconnectDB();
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exit(1);
}
