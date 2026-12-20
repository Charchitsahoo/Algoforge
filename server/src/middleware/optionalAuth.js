import { COOKIE_NAME, verifyToken } from '../utils/token.js';

// Like requireAuth, but never rejects: signed-out visitors simply get no req.user.
export function optionalAuth(req, _res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    try {
      const payload = verifyToken(token);
      req.user = { id: payload.sub, name: payload.name };
    } catch {
      /* expired or invalid cookie: treat as signed out */
    }
  }
  next();
}
