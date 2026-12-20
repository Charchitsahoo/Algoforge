// Daily execution quotas, enforced in MongoDB so a Render restart can never reset them.
// A reservation is one atomic update that only increments while the counter is still under the limit.
const DAY_MS = 24 * 60 * 60 * 1000;
const dayOf = (d) => d.toISOString().slice(0, 10);
const nextReset = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1));

export function createQuota({ Usage, config, globalKey = 'global', now = () => new Date() }) {
  // The unique (key, day) index is what turns "over the limit" into a duplicate-key error. Production runs with
  // autoIndex off, so make sure it exists before the first reservation instead of trusting a deploy step.
  let ready = null;
  const ensureReady = () => (ready ||= Usage.createIndexes?.().catch((err) => { ready = null; throw err; }) ?? Promise.resolve());

  async function reserveOne(key, units, limit) {
    if (units > limit) return null;
    const t = now();
    const filter = { key, day: dayOf(t), count: { $lte: limit - units } };
    const update = { $inc: { count: units }, $setOnInsert: { expiresAt: new Date(t.getTime() + 3 * DAY_MS) } };
    // Two requests creating the first document at the same moment can make one of them hit a duplicate key even
    // though it is under the limit. A second try sees the document; a real limit hits the duplicate again.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const doc = await Usage.findOneAndUpdate(filter, update, { upsert: true, returnDocument: 'after', projection: { count: 1 } }).lean();
        return doc.count;
      } catch (err) {
        if (err?.code !== 11000) throw err;
      }
    }
    return null;
  }

  async function refundOne(key, units) {
    if (units <= 0) return;
    await Usage.updateOne({ key, day: dayOf(now()), count: { $gte: units } }, { $inc: { count: -units } });
  }

  /** Returns { ok: true, release(n), quota } or { ok: false, scope: 'user' | 'global', resetsAt } */
  async function reserve(userId, units) {
    await ensureReady();
    const t = now();
    const resetsAt = nextReset(t);
    const userKey = `u:${userId}`;
    const userCount = await reserveOne(userKey, units, config.userDaily);
    if (userCount === null) return { ok: false, scope: 'user', resetsAt };
    const globalCount = await reserveOne(globalKey, units, config.globalDaily);
    if (globalCount === null) {
      await refundOne(userKey, units);
      return { ok: false, scope: 'global', resetsAt };
    }
    let held = units;
    let used = userCount;
    return {
      ok: true,
      // Give back units that were reserved but never used (a failed provider call, or batches that did not run).
      async release(n = held) {
        const give = Math.min(n, held);
        if (give <= 0) return;
        held -= give;
        used -= give;
        await refundOne(userKey, give);
        await refundOne(globalKey, give);
      },
      quota: () => ({ limit: config.userDaily, used, remaining: Math.max(0, config.userDaily - used), resetsAt }),
    };
  }

  return { reserve };
}
