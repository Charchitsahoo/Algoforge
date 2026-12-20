import { ApiError } from '../middleware/error.js';
import { isSlug } from '../validators/problems.js';

export function createProgressHandlers({ Progress, catalog, service, stats }) {
  async function summary(req, res) {
    const [meta, solvedDocs] = await Promise.all([
      catalog.getMeta(),
      Progress.find({ userId: req.user.id, solved: true }).select('difficulty topic').lean(),
    ]);
    const solved = { total: solvedDocs.length, easy: 0, medium: 0, hard: 0 };
    const perTopic = {};
    for (const d of solvedDocs) {
      if (d.difficulty in solved) solved[d.difficulty] += 1;
      perTopic[d.topic] = (perTopic[d.topic] || 0) + 1;
    }
    res.set('Cache-Control', 'private, no-store');
    res.json({
      solved,
      totals: { total: meta.total, ...meta.difficulty },
      byTopic: meta.topics.map((t) => ({ key: t.key, name: t.name, solved: perTopic[t.key] || 0, total: t.total })),
      completionPercent: meta.total ? Math.round((solved.total / meta.total) * 1000) / 10 : 0,
    });
  }

  async function forProblem(req, res) {
    const { slug } = req.params;
    if (!isSlug(slug)) throw new ApiError(404, 'Problem not found');
    const doc = await Progress.findOne({ userId: req.user.id, problemSlug: slug })
      .select('solved bestRank language attempts lastAttemptAt')
      .lean();
    res.set('Cache-Control', 'private, no-store');
    res.json({ progress: service.present(doc) || null });
  }

  // Streaks, calendar, recent submissions, weak topics and a suggested next problem.
  // `tz` is the browser's offset from UTC in minutes (east positive), so "today" matches the user's day.
  async function statsHandler(req, res) {
    let tzMin = Number.parseInt(req.query.tz, 10);
    if (!Number.isInteger(tzMin) || tzMin < -840 || tzMin > 840) tzMin = 0;
    res.set('Cache-Control', 'private, no-store');
    res.json(await stats.getStats(req.user.id, { tzMin }));
  }

  return { summary, forProblem, stats: statsHandler };
}
