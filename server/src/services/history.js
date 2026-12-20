// Submission history: one small verdict record per Submit, newest N kept per user and problem.
export function createHistory({ Submission, keep = 20 }) {
  let ready = null;
  const ensureReady = () => (ready ||= Submission.createIndexes?.().catch((err) => { ready = null; throw err; }) ?? Promise.resolve());

  const present = (d) => ({
    id: String(d._id),
    language: d.language,
    verdict: d.verdict,
    passed: d.passed ?? null,
    total: d.total ?? null,
    timeMs: d.timeMs ?? null,
    memoryKb: d.memoryKb ?? null,
    createdAt: d.createdAt,
  });

  async function record({ userId, problemSlug, language, verdict, passed, total, timeMs, memoryKb }) {
    await ensureReady();
    const doc = await Submission.create({ userId, problemSlug, language, verdict, passed, total, timeMs, memoryKb, createdAt: new Date() });
    const extra = await Submission.find({ userId, problemSlug }).sort({ createdAt: -1 }).skip(keep).select('_id').lean();
    if (extra.length) await Submission.deleteMany({ _id: { $in: extra.map((d) => d._id) } });
    return present(doc.toObject ? doc.toObject() : doc);
  }

  async function list(userId, problemSlug) {
    const rows = await Submission.find({ userId, problemSlug }).sort({ createdAt: -1 }).limit(keep).lean();
    return rows.map(present);
  }

  return { record, list };
}
