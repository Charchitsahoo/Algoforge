// Exports the data that cannot be rebuilt from the repo (users, progress, submissions) to a JSON file.
//   npm run backup                    writes backups/algoforge-YYYY-MM-DD.json next to the server folder
// Read-only: it only runs find queries, never writes to or deletes anything in the database.
// Password hashes are left out. Keep the file private: it contains emails. backups/ is in .gitignore.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { connectWithRetry, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Progress } from '../src/models/Progress.js';
import { Submission } from '../src/models/Submission.js';

if (!process.env.MONGODB_URI) { console.error('MONGODB_URI is not set (put it in server/.env).'); process.exit(1); }

try {
  await connectWithRetry({ attempts: 3 });
  const [users, progress, submissions] = await Promise.all([
    User.find({}).select('-passwordHash').lean(),
    Progress.find({}).lean(),
    Submission.find({}).lean(),
  ]);
  const dir = path.resolve(process.cwd(), '..', 'backups');
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `algoforge-${new Date().toISOString().slice(0, 10)}.json`);
  writeFileSync(file, JSON.stringify({ exportedAt: new Date().toISOString(), users, progress, submissions }), { mode: 0o600 });
  console.log(`Saved ${users.length} users, ${progress.length} progress rows, ${submissions.length} submissions to ${file}`);
  await disconnectDB();
} catch (err) {
  console.error('Backup failed:', err.message);
  process.exit(1);
}
