import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Problem } from '../models/Problem.js';
import { Progress } from '../models/Progress.js';
import { optionalAuth } from '../middleware/optionalAuth.js';
import { validateQuery, listQuerySchema } from '../validators/problems.js';
import { catalog } from '../services/shared.js';
import { createProblemsHandlers } from '../controllers/problems.js';

// Public reads cost database operations on the free tier, so they get a generous per-IP cap.
const readLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many requests. Slow down a little.' } },
});

export function createProblemsRouter(deps = { Problem, Progress, catalog }) {
  const h = createProblemsHandlers(deps);
  const router = Router();
  router.use(readLimiter);
  router.get('/meta', h.meta); // must come before /:slug
  router.get('/', optionalAuth, validateQuery(listQuerySchema), h.list);
  router.get('/:slug', h.detail);
  return router;
}
export default createProblemsRouter();
