import { ApiError } from './error.js';

/**
 * Parse CLIENT_URL (or the legacy CLIENT_ORIGIN) into a list of exact origins.
 * Accepts one URL or a comma-separated list. Trailing slashes and paths are dropped,
 * so "https://app.vercel.app/" matches the browser's Origin "https://app.vercel.app".
 */
export function getAllowedOrigins(env = process.env) {
  const raw = env.CLIENT_URL || env.CLIENT_ORIGIN || '';
  const list = raw.split(',').map((s) => s.trim()).filter(Boolean);

  if (list.length === 0) {
    if (env.NODE_ENV === 'production') throw new Error('CLIENT_URL is required in production');
    return ['http://localhost:5173']; // local dev default
  }

  return list.map((item) => {
    let url;
    try {
      url = new URL(item);
    } catch {
      throw new Error(`CLIENT_URL entry is not a valid URL (include https://): "${item}"`);
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error(`CLIENT_URL entry must start with http:// or https://: "${item}"`);
    }
    return url.origin;
  });
}

const STATE_CHANGING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * CSRF defence for cookie auth. Browsers always send an Origin header on cross-site
 * state-changing requests, so reject any whose Origin is not on the allow-list.
 * Requests with no Origin (curl, server-to-server, health checks) are not browser CSRF vectors.
 */
export function originGuard(allowedOrigins) {
  const allowed = new Set(allowedOrigins);
  return (req, _res, next) => {
    if (!STATE_CHANGING.has(req.method)) return next();
    const origin = req.get('origin');
    if (origin && !allowed.has(origin)) return next(new ApiError(403, 'Request origin not allowed'));
    next();
  };
}
