import { TOPICS } from '../problems/taxonomy.js';

// Dashboard statistics, built only from data we already keep: Progress (one doc per problem) and Submission
// (verdict records, kept 90 days). Nothing here reads code, output or hidden tests.
export const CALENDAR_WEEKS = 12;
const DAY = 24 * 60 * 60 * 1000;
const HISTORY_DAYS = 90;
const TOPIC_NAME = Object.fromEntries(TOPICS.map((t) => [t.key, t.name]));

/** The calendar date ("YYYY-MM-DD") of an instant in the user's time zone, given as minutes east of UTC. */
export function dayKey(date, tzMin = 0) {
  return new Date(new Date(date).getTime() + tzMin * 60000).toISOString().slice(0, 10);
}
const keyToDay = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / DAY);
const dayToKey = (n) => new Date(n * DAY).toISOString().slice(0, 10);

/** Streaks and the practice calendar from submission timestamps. Pure function. */
export function computeActivity(dates, now = new Date(), tzMin = 0, weeks = CALENDAR_WEEKS) {
  const counts = new Map();
  for (const d of dates) {
    const k = dayKey(d, tzMin);
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const today = keyToDay(dayKey(now, tzMin));
  const active = new Set([...counts.keys()].map(keyToDay));

  // current streak: consecutive active days ending today, or yesterday if today has no submission yet
  let cur = 0;
  let day = active.has(today) ? today : today - 1;
  while (active.has(day)) { cur += 1; day -= 1; }

  let longest = 0;
  let run = 0;
  let prev = null;
  for (const d of [...active].sort((a, b) => a - b)) {
    run = prev !== null && d === prev + 1 ? run + 1 : 1;
    if (run > longest) longest = run;
    prev = d;
  }

  const days = [];
  for (let i = weeks * 7 - 1; i >= 0; i--) {
    const n = today - i;
    const date = dayToKey(n);
    days.push({ date, count: counts.get(date) || 0, dow: new Date(n * DAY).getUTCDay() });
  }
  return { currentStreak: cur, longestStreak: longest, activeDays: active.size, practicedToday: active.has(today), days };
}

/** Topics where the user has attempted problems but not solved them, worst first. Pure function. */
export function computeWeakTopics(progressDocs, limit = 3) {
  const by = {};
  for (const p of progressDocs) {
    if (!p.topic) continue;
    const t = (by[p.topic] ||= { key: p.topic, attempted: 0, solved: 0, attempts: 0 });
    t.attempted += 1;
    t.attempts += p.attempts || 0;
    if (p.solved) t.solved += 1;
  }
  return Object.values(by)
    .map((t) => ({ ...t, name: TOPIC_NAME[t.key] || t.key, unsolved: t.attempted - t.solved, solveRate: Math.round((t.solved / t.attempted) * 100) }))
    .filter((t) => t.unsolved > 0)
    .sort((a, b) => b.unsolved - a.unsolved || a.solveRate - b.solveRate || b.attempts - a.attempts)
    .slice(0, limit);
}

export function createStatsService({ Progress, Submission, Problem, catalog }) {
  const PROBLEM_FIELDS = 'slug title difficulty topic';
  const brief = (p, extra = {}) => ({ slug: p.slug, title: p.title, difficulty: p.difficulty, topic: p.topic, topicName: TOPIC_NAME[p.topic] || p.topic, ...extra });

  async function suggest(progressDocs, meta, userId) {
    // 1. something started but not finished, most recent first
    const open = progressDocs.filter((p) => !p.solved).sort((a, b) => new Date(b.lastAttemptAt || 0) - new Date(a.lastAttemptAt || 0))[0];
    if (open) {
      const p = await Problem.findOne({ slug: open.problemSlug }).select(PROBLEM_FIELDS).lean();
      if (p) return brief(p, { reason: `You have tried this ${open.attempts || 1} time${open.attempts === 1 ? '' : 's'} without solving it yet.` });
    }
    // 2. otherwise the easiest unsolved problem in the topic with the lowest completion
    const solvedSlugs = progressDocs.filter((p) => p.solved).map((p) => p.problemSlug);
    const solvedByTopic = {};
    for (const p of progressDocs) if (p.solved) solvedByTopic[p.topic] = (solvedByTopic[p.topic] || 0) + 1;
    const topics = meta.topics
      .filter((t) => t.total > 0 && (solvedByTopic[t.key] || 0) < t.total)
      .sort((a, b) => (solvedByTopic[a.key] || 0) / a.total - (solvedByTopic[b.key] || 0) / b.total);
    for (const t of topics) {
      const p = await Problem.find({ topic: t.key, slug: { $nin: solvedSlugs } }).sort({ difficultyRank: 1, order: 1 }).limit(1).select(PROBLEM_FIELDS).lean();
      if (p[0]) return brief(p[0], { reason: solvedSlugs.length ? `${t.name} is your least-practised topic.` : 'A good first problem.' });
    }
    return null; // everything solved
  }

  async function getStats(userId, { now = new Date(), tzMin = 0 } = {}) {
    const since = new Date(now.getTime() - HISTORY_DAYS * DAY);
    const [meta, progressDocs, subs, recent] = await Promise.all([
      catalog.getMeta(),
      Progress.find({ userId }).select('problemSlug topic solved attempts lastAttemptAt').lean(),
      Submission.find({ userId, createdAt: { $gte: since } }).select('createdAt verdict').lean(),
      Submission.find({ userId }).sort({ createdAt: -1 }).limit(10).select('problemSlug language verdict passed total createdAt').lean(),
    ]);

    const titles = {};
    const slugs = [...new Set(recent.map((r) => r.problemSlug))];
    if (slugs.length) for (const p of await Problem.find({ slug: { $in: slugs } }).select(PROBLEM_FIELDS).lean()) titles[p.slug] = p;

    return {
      activity: { ...computeActivity(subs.map((s) => s.createdAt), now, tzMin), windowDays: HISTORY_DAYS },
      submissions: { total: subs.length, accepted: subs.filter((s) => s.verdict === 'accepted').length },
      recent: recent.map((r) => ({
        slug: r.problemSlug,
        title: titles[r.problemSlug]?.title || r.problemSlug,
        difficulty: titles[r.problemSlug]?.difficulty || null,
        language: r.language,
        verdict: r.verdict,
        passed: r.passed ?? null,
        total: r.total ?? null,
        createdAt: r.createdAt,
      })),
      weakTopics: computeWeakTopics(progressDocs),
      next: await suggest(progressDocs, meta, userId),
    };
  }

  return { getStats };
}
