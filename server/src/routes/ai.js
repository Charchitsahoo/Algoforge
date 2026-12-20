import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Problem } from '../models/Problem.js';
import { AiUsage } from '../models/AiUsage.js';
import { AiHintCache } from '../models/AiHintCache.js';
import { requireAuth } from '../middleware/auth.js';
import { createQuota } from '../services/quota.js';
import { createAiProvider } from '../ai/providers/index.js';
import { getAiConfig } from '../ai/config.js';
import { createAiHandlers } from '../controllers/ai.js';
import { ApiError } from '../middleware/error.js';

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Sign-in required, enforced here. Limits are per user (and a site-wide cap), never per IP.
export function createAiRouter(deps = {}) {
  const config = deps.config || getAiConfig();
  const provider = 'provider' in deps ? deps.provider : createAiProvider(config);
  const h = createAiHandlers({
    Problem, AiHintCache,
    quota: createQuota({ Usage: AiUsage, config }),
    ...deps,
    provider, config,
  });
  const burst = rateLimit({
    windowMs: 60 * 1000,
    limit: config.burstPerMin,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => `u:${req.user.id}`,
    handler: (_req, _res, next) => next(new ApiError(429, 'You are asking too quickly. Wait a few seconds and try again.', { code: 'ai_rate_limited' })),
  });
  const router = Router();
  router.use(requireAuth);
  router.use(burst);
  router.post('/hint', wrap(h.hint));
  return router;
}
export default createAiRouter();
