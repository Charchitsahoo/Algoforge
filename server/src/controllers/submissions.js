import { ApiError } from '../middleware/error.js';
import { isSlug } from '../validators/problems.js';

export function createSubmissionHandlers({ history }) {
  async function list(req, res) {
    if (!isSlug(req.params.slug)) throw new ApiError(404, 'Problem not found');
    res.set('Cache-Control', 'private, no-store');
    res.json({ submissions: await history.list(req.user.id, req.params.slug) });
  }
  return { list };
}
