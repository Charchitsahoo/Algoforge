import { STATUS_RANK, RANK_STATUS, LANGUAGES } from '../problems/taxonomy.js';

export function createProgressService({ Progress }) {
  /**
   * Records one Submit outcome with a single upsert (one write, no read).
   * Called only by the execution service after the server has judged a submission. There is deliberately
   * no HTTP route that lets a client mark a problem solved.
   */
  async function recordSubmission({ userId, problem, status, language }) {
    const rank = STATUS_RANK[status];
    if (!rank) throw new Error(`unknown submission status: ${status}`);
    if (!LANGUAGES.includes(language)) throw new Error(`unknown language: ${language}`);

    const update = {
      $inc: { attempts: 1 },
      $set: { lastAttemptAt: new Date(), language, difficulty: problem.difficulty, topic: problem.topic },
      $max: { bestRank: rank },
    };
    // solved only ever goes false -> true: $max on booleans, and only written when accepted
    if (status === 'accepted') update.$max.solved = true;
    else update.$setOnInsert = { solved: false };

    await Progress.updateOne({ userId, problemSlug: problem.slug }, update, { upsert: true, setDefaultsOnInsert: false });
  }

  const present = (doc) =>
    doc && {
      solved: !!doc.solved,
      bestStatus: RANK_STATUS[doc.bestRank] || null,
      language: doc.language || null,
      attempts: doc.attempts || 0,
      lastAttemptAt: doc.lastAttemptAt || null,
    };

  return { recordSubmission, present };
}
