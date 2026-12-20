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

export function createAuthHandlers({ User, verifyGoogle }) {
async function register(req, res) {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email }).select('+passwordHash');

  if (existing?.passwordHash) throw new ApiError(409, 'An account with this email already exists');
  // A password is never added to an existing Google account here: nothing proves the caller owns the email,
  // so allowing it would let anyone take over that account.
  if (existing) throw new ApiError(409, 'This email already uses Google sign-in. Continue with Google instead.');

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    name, email, passwordHash, providers: ['password'], lastLoginAt: new Date(),
  });
  issueSession(res, user, 201);
}

async function login(req, res) {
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

async function googleLogin(req, res) {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) throw new ApiError(500, 'Google sign-in is not configured');

  let payload;
  try {
    payload = await verifyGoogle(req.body.credential, audience);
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

  // Link Google to an existing email/password account (Google has verified the email). The password on such an
  // account was never verified, so anyone could have registered this email first. Drop it: the real owner now
  // holds the account through Google, and a pre-registered password cannot survive the link.
  if (!user.googleId) {
    const hadPassword = await User.exists({ _id: user._id, passwordHash: { $exists: true, $ne: null } });
    if (hadPassword) {
      await User.updateOne({ _id: user._id }, { $unset: { passwordHash: 1 }, $pull: { providers: 'password' } });
      user.providers.pull('password'); // keep the in-memory document in step with the update above
    }
    user.googleId = payload.sub;
  }
  if (!user.avatar && payload.picture) user.avatar = payload.picture;
  user.providers.addToSet('google');
  user.lastLoginAt = new Date();
  await user.save();
  issueSession(res, user);
}

async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) {
    clearAuthCookie(res);
    throw new ApiError(401, 'Account not found');
  }
  res.json({ user: user.toPublic() });
}

function logout(_req, res) {
  clearAuthCookie(res);
  res.json({ ok: true });
}

return { register, login, googleLogin, me, logout };
}

const defaultHandlers = createAuthHandlers({
  User,
  verifyGoogle: async (idToken, audience) => (await googleClient.verifyIdToken({ idToken, audience })).getPayload(),
});
export const { register, login, googleLogin, me, logout } = defaultHandlers;
