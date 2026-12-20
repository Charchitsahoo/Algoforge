import { Router } from 'express';
import { Progress } from '../models/Progress.js';
import { requireAuth } from '../middleware/auth.js';
import { catalog, progressService } from '../services/shared.js';
import { createProgressHandlers } from '../controllers/progress.js';

// Everything here needs a signed-in user, enforced on the server.
export function createProgressRouter(deps = { Progress, catalog, service: progressService }) {
  const h = createProgressHandlers(deps);
  const router = Router();
  router.use(requireAuth);
  router.get('/summary', h.summary); // must come before /:slug
  router.get('/:slug', h.forProblem);
  return router;
}
export default createProgressRouter();
