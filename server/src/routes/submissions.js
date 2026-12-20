import { Router } from 'express';
import { Submission } from '../models/Submission.js';
import { requireAuth } from '../middleware/auth.js';
import { createHistory } from '../services/history.js';
import { getExecConfig } from '../exec/config.js';
import { createSubmissionHandlers } from '../controllers/submissions.js';

export function createSubmissionsRouter(deps = {}) {
  const history = deps.history || createHistory({ Submission, keep: getExecConfig().historyPerProblem });
  const h = createSubmissionHandlers({ history });
  const router = Router();
  router.use(requireAuth);
  router.get('/:slug', h.list);
  return router;
}
export default createSubmissionsRouter();
