import { ApiError } from '../middleware/error.js';
import { isSlug } from '../validators/problems.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LIST_FIELDS = 'slug title difficulty topic tags order';
// Detail: every field a visitor may see (hints, approach and complexity are public by decision).
const DETAIL_EXCLUDE = '-contentHash -titleLower -difficultyRank';

export function createProblemsHandlers({ Problem, Progress, catalog }) {
  async function userProgress(userId, slugs) {
    const filter = { userId };
    if (slugs) filter.problemSlug = { $in: slugs };
    return Progress.find(filter).select('problemSlug solved').lean();
  }
  const statusOf = (p) => (!p ? 'unsolved' : p.solved ? 'solved' : 'attempted');

  async function list(req, res) {
    const { topic, difficulty, q, status, sort, dir, page, limit } = res.locals.query;
    const filter = {};
    if (topic) filter.topic = topic;
    if (difficulty) filter.difficulty = difficulty;
    if (q) filter.titleLower = { $regex: escapeRegex(q.toLowerCase()) };

    let allProgress = null;
    if (status) {
      if (!req.user) throw new ApiError(401, 'Sign in to filter by progress');
      allProgress = await userProgress(req.user.id); // at most one small document per problem
      const solved = allProgress.filter((p) => p.solved).map((p) => p.problemSlug);
      const attempted = allProgress.filter((p) => !p.solved).map((p) => p.problemSlug);
      if (status === 'solved') filter.slug = { $in: solved };
      else if (status === 'attempted') filter.slug = { $in: attempted };
      else filter.slug = { $nin: solved };
    }

    const dirNum = dir === 'desc' ? -1 : 1;
    const sortSpec =
      sort === 'difficulty' ? { difficultyRank: dirNum, order: 1 }
      : sort === 'title' ? { titleLower: dirNum }
      : { order: dirNum };

    const [items, total] = await Promise.all([
      Problem.find(filter).select(LIST_FIELDS).sort(sortSpec).skip((page - 1) * limit).limit(limit).lean(),
      Problem.countDocuments(filter),
    ]);

    let out = items.map(({ _id, ...rest }) => rest);
    if (req.user) {
      const slugs = out.map((p) => p.slug);
      const mine = allProgress || (slugs.length ? await userProgress(req.user.id, slugs) : []);
      const bySlug = new Map(mine.map((p) => [p.problemSlug, p]));
      out = out.map((p) => ({ ...p, status: statusOf(bySlug.get(p.slug)) }));
      res.set('Cache-Control', 'private, no-store');
    } else {
      // Browsers may reuse it for a minute. It is not given to Vercel's edge cache (no s-maxage), because the
      // same URL answers differently for a signed-in person (it carries their solved/attempted marks).
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=600');
    }
    res.vary('Cookie');
    res.json({ items: out, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });
  }

  async function detail(req, res) {
    const { slug } = req.params;
    const problem = isSlug(slug) ? await Problem.findOne({ slug }).select(DETAIL_EXCLUDE).lean() : null;
    if (!problem) throw new ApiError(404, 'Problem not found');
    const { _id, ...rest } = problem;
    // Same for everyone, so the edge may keep it: it can then be served while the API is waking up.
    res.set('Cache-Control', 'public, max-age=300, s-maxage=300, stale-while-revalidate=3600');
    res.json({ problem: rest });
  }

  async function meta(_req, res) {
    res.set('Cache-Control', 'public, max-age=300, s-maxage=300, stale-while-revalidate=3600');
    res.json(await catalog.getMeta());
  }

  return { list, detail, meta };
}
