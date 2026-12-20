import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, googleLogin, me, logout } from '../controllers/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, registerSchema, loginSchema, googleSchema } from '../validators/auth.js';

const router = Router();

// Express 5 forwards rejected promises to the error handler, so no try/catch wrappers needed.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true, // only failed attempts count, so normal use never gets blocked
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { message: 'Too many attempts. Try again in a few minutes.' } },
});

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/google', authLimiter, validate(googleSchema), googleLogin);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

export default router;
