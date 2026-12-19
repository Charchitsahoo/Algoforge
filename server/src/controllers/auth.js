import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { ApiError } from '../middleware/error.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/token.js';

const BCRYPT_ROUNDS = 10; // ~60–80 ms per hash: secure without slowing login noticeably
const googleClient = new OAuth2Client(); // caches Google's public keys after first use

// Precomputed hash so a login with an unknown email takes as long as a wrong password
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_ROUNDS);

function issueSession(res, user, status = 200) {
  setAuthCookie(res, signToken(user));
  res.status(status).json({ user: user.toPublic() });
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email }).select('+passwordHash');

  if (existing?.passwordHash) throw new ApiError(409, 'An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  if (existing) {
    // Google-only account adding a password
    existing.passwordHash = passwordHash;
    existing.providers.addToSet('password');
    existing.lastLoginAt = new Date();
    await existing.save();
    return issueSession(res, existing);
  }

  const user = await User.create({
    name, email, passwordHash, providers: ['password'], lastLoginAt: new Date(),
  });
  issueSession(res, user, 201);
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');

  const ok = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);
  if (!user || !ok) {
    if (user && !user.passwordHash) {
      throw new ApiError(401, 'This account uses Google sign-in. Continue with Google instead.');
    }
    throw new ApiError(401, 'Incorrect email or password');
  }

  user.lastLoginAt = new Date();
  await user.save();
  issueSession(res, user);
}

export async function googleLogin(req, res) {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) throw new ApiError(500, 'Google sign-in is not configured');

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: req.body.credential, audience });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Google sign-in failed. Please try again.');
  }
  if (!payload?.email || !payload.email_verified) {
    throw new ApiError(401, 'Your Google email is not verified');
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });

  if (!user) {
    user = await User.create({
      name: payload.name || email.split('@')[0],
      email,
      googleId: payload.sub,
      avatar: payload.picture,
      providers: ['google'],
      lastLoginAt: new Date(),
    });
    return issueSession(res, user, 201);
  }

  // Link Google to an existing email/password account (Google has verified the email)
  if (!user.googleId) user.googleId = payload.sub;
  if (!user.avatar && payload.picture) user.avatar = payload.picture;
  user.providers.addToSet('google');
  user.lastLoginAt = new Date();
  await user.save();
  issueSession(res, user);
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) {
    clearAuthCookie(res);
    throw new ApiError(401, 'Account not found');
  }
  res.json({ user: user.toPublic() });
}

export function logout(_req, res) {
  clearAuthCookie(res);
  res.json({ ok: true });
}
