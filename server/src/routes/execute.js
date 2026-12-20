import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Problem } from '../models/Problem.js';
import { ProblemTests } from '../models/ProblemTests.js';
import { ExecUsage } from '../models/ExecUsage.js';
import { Submission } from '../models/Submission.js';
import { requireAuth } from '../middleware/auth.js';
import { progressService } from '../services/shared.js';
import { createQuota } from '../services/quota.js';
import { createHistory } from '../services/history.js';
import { createProvider } from '../exec/providers/index.js';
import { getExecConfig } from '../exec/config.js';
import { createExecuteHandlers } from '../controllers/execute.js';
import { ApiError } from '../middleware/error.js';

// Wraps async handlers so a rejected promise reaches the error handler (Express 5 does this itself, kept explicit).
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Everything here needs a signed-in user, enforced on the server. Limits are per user, never per IP.
export function createExecuteRouter(deps = {}) {
  const config = deps.config || getExecConfig();
  const provider = 'provider' in deps ? deps.provider : createProvider(config);
  const usage = {
    Problem, ProblemTests, progressService,
    quota: createQuota({ Usage: ExecUsage, config }),
    history: createHistory({ Submission, keep: config.historyPerProblem }),
    ...deps,
    provider, config,
  };
  const h = createExecuteHandlers(usage);

  const burst = rateLimit({
    windowMs: 60 * 1000,
    limit: config.burstPerMin,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => `u:${req.user.id}`,
    handler: (_req, _res, next) => next(new ApiError(429, 'You are running code too quickly. Wait a few seconds and try again.', { code: 'exec_rate_limited' })),
  });

  const router = Router();
  router.use(requireAuth);
  router.use(burst);
  router.post('/run', wrap(h.run));
  router.post('/custom', wrap(h.custom));
  router.post('/submit', wrap(h.submit));
  return router;
}
export default createExecuteRouter();
