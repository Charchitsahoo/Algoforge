import { ApiError } from '../middleware/error.js';
import { buildPrompt, limitCode } from '../ai/prompt.js';
import { aiBodySchema } from '../validators/ai.js';
import { parseBody } from '../validators/execute.js';

export function createAiHandlers({ Problem, AiHintCache, provider, config, quota, logger = console }) {
  const schema = aiBodySchema(config.maxCodeBytes);
  const inFlight = new Set(); // one AI request at a time per user

  function providerFailure(err) {
    // Only the failure kind is logged: never the key, the prompt or the student's code.
    logger.error(`[ai] provider failure kind=${err?.kind || 'unknown'} http=${err?.httpStatus ?? '-'}`);
    if (err?.kind === 'rate_limited') return new ApiError(503, 'The AI tutor is busy right now. Please try again in a moment.', { code: 'ai_busy' });
    return new ApiError(503, 'The AI tutor is temporarily unavailable. Please try again shortly.', { code: 'ai_unavailable' });
  }

  async function hint(req, res) {
    const body = parseBody(schema, req.body);
    if (!provider) throw new ApiError(503, 'AI hints are not set up on this server yet.', { code: 'ai_not_configured' });
    const userId = req.user.id;
    res.set('Cache-Control', 'private, no-store');

    // Only public problem fields are read. Hidden tests live in another collection and are never loaded here.
    const problem = await Problem.findOne({ slug: body.slug })
      .select('slug title difficulty topic description constraints examples signature approach timeComplexity spaceComplexity')
      .lean();
    if (!problem) throw new ApiError(404, 'Problem not found');

    // Generic hints (no code) are shared through the cache and cost nothing.
    const cacheable = body.mode === 'hint' && !body.code;
    if (cacheable) {
      const hit = await AiHintCache.findOne({ slug: body.slug, level: body.level, model: config.model }).select('text').lean();
      if (hit) return res.json({ hint: hit.text, mode: body.mode, level: body.level, cached: true, quota: null });
    }

    if (inFlight.has(userId)) throw new ApiError(429, 'Your previous request is still in progress.', { code: 'ai_in_progress' });
    inFlight.add(userId);
    let reservation = null;
    try {
      reservation = await quota.reserve(userId, 1);
      if (!reservation.ok) {
        const who = reservation.scope === 'user' ? "You've used today's AI hints." : 'The site has reached its daily AI limit.';
        throw new ApiError(429, `${who} Limits reset at midnight UTC.`, { code: reservation.scope === 'user' ? 'quota_user' : 'quota_global', resetsAt: reservation.resetsAt });
      }
      let out;
      try {
        out = await provider.complete(buildPrompt({ problem, mode: body.mode, level: body.level, language: body.language, code: body.code, verdict: body.verdict }));
      } catch (err) {
        await reservation.release().catch(() => {});
        throw providerFailure(err);
      }
      const text = limitCode(out.text);
      if (cacheable) {
        await AiHintCache.updateOne({ slug: body.slug, level: body.level, model: config.model }, { $setOnInsert: { text, createdAt: new Date() } }, { upsert: true }).catch(() => {});
      }
      return res.json({ hint: text, mode: body.mode, level: body.level, cached: false, quota: reservation.quota() });
    } finally {
      inFlight.delete(userId);
    }
  }

  return { hint };
}
