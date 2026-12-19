import { COOKIE_NAME, verifyToken } from '../utils/token.js';
import { ApiError } from './error.js';

// Verifies the JWT only — no database lookup, so protected routes add ~0 ms.
export function requireAuth(req, _res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next(new ApiError(401, 'Not signed in'));
  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, name: payload.name };
    next();
  } catch {
    next(new ApiError(401, 'Session expired, please sign in again'));
  }
}
