import jwt from 'jsonwebtoken';

export const COOKIE_NAME = 'af_token';
const isProd = () => process.env.NODE_ENV === 'production';

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || (isProd() && s.length < 32)) throw new Error('JWT_SECRET missing or too short');
  return s;
}

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), name: user.name }, secret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    algorithm: 'HS256',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, secret(), { algorithms: ['HS256'] });
}

export const SAMESITE_VALUES = ['lax', 'strict', 'none'];

// Production defaults to 'none': the Vercel frontend and Render API are different sites,
// so the browser only sends the cookie cross-site with SameSite=None; Secure.
export function getSameSite() {
  return (process.env.COOKIE_SAMESITE || (isProd() ? 'none' : 'lax')).toLowerCase();
}

function cookieOptions() {
  const sameSite = getSameSite();
  return {
    httpOnly: true, // JS can't read it → safe from XSS token theft
    secure: isProd() || sameSite === 'none',
    sameSite,
    path: '/',
  };
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}
