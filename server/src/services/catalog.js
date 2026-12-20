import { TOPICS, DIFFICULTIES } from '../problems/taxonomy.js';

// Topic and difficulty counts, computed from one tiny projection and cached in memory.
// The problem set changes only when you run the seed script, so a 10 minute cache saves nearly all reads.
const TTL_MS = 10 * 60 * 1000;

export function createCatalog({ Problem }) {
  let cached = null;
  let at = 0;

  async function getMeta() {
    if (cached && Date.now() - at < TTL_MS) return cached;
    const docs = await Problem.find({}).select('topic difficulty').lean();
    const topics = TOPICS.map((t) => ({ key: t.key, name: t.name, total: 0, easy: 0, medium: 0, hard: 0 }));
    const byKey = Object.fromEntries(topics.map((t) => [t.key, t]));
    const difficulty = { easy: 0, medium: 0, hard: 0 };
    for (const d of docs) {
      const t = byKey[d.topic];
      if (!t || !DIFFICULTIES.includes(d.difficulty)) continue;
      t.total += 1;
      t[d.difficulty] += 1;
      difficulty[d.difficulty] += 1;
    }
    cached = { total: docs.length, difficulty, topics };
    at = Date.now();
    return cached;
  }

  return { getMeta, invalidate: () => { cached = null; } };
}
