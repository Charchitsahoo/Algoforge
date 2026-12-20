import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import problemsRouter from './routes/problems.js';
import progressRouter from './routes/progress.js';
import executeRouter from './routes/execute.js';
import submissionsRouter from './routes/submissions.js';
import aiRouter from './routes/ai.js';
import { notFound, errorHandler } from './middleware/error.js';
import { getAllowedOrigins, originGuard } from './middleware/origin.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Number of proxy hops in front of the app (Render's edge). Express then takes req.ip from the
  // matching X-Forwarded-For entry, which the rate limiter relies on. Adjustable without a code
  // change: set TRUST_PROXY in the dashboard (see DEPLOYMENT.md, "Verify client IP detection").
  app.set('trust proxy', Number.isInteger(+process.env.TRUST_PROXY) && process.env.TRUST_PROXY !== '' ? +process.env.TRUST_PROXY : 1);

  const origins = getAllowedOrigins(); // from CLIENT_URL (falls back to CLIENT_ORIGIN, then localhost in dev)

  app.use(helmet());
  app.use(cors({ origin: origins, credentials: true, maxAge: 86400 })); // cache preflight for 24h
  app.use(originGuard(origins)); // block cross-site POST/PUT/PATCH/DELETE from unknown origins
  // Broad per-IP ceiling for every route, including ones without their own limiter (health, 404s, auth/me).
  // Route-specific limiters below are stricter. Generous enough that normal use never reaches it.
  app.use(rateLimit({
    windowMs: 60 * 1000,
    limit: Number(process.env.GLOBAL_RATE_LIMIT) || 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: (req) => req.path === '/health' || req.path === '/api/health/live', // keep uptime pings and warm-ups unblocked
    message: { error: { message: 'Too many requests. Slow down a little.' } },
  }));
  app.use(compression({ threshold: 1024 })); // gzip responses > 1KB
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  // Request timing header — handy for watching latency in DevTools
  app.use((req, res, next) => {
    const start = process.hrtime.bigint();
    const end = res.end;
    res.end = function (...args) {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      if (!res.headersSent) res.setHeader('Server-Timing', `app;dur=${ms.toFixed(1)}`);
      return end.apply(this, args);
    };
    next();
  });

  app.get('/', (_req, res) => res.json({ name: 'AlgoForge API', version: '0.2.0' }));
  // Render health check: no DB call, always 200 while the process is up, so a brief Atlas
  // hiccup doesn't make Render restart the service. Reports DB state for visibility.
  app.get('/health', (_req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    res.set('Cache-Control', 'no-store').json({
      status: 'ok',
      uptime: Math.round(process.uptime()),
      db: states[mongoose.connection.readyState] ?? 'unknown',
    });
  });
  // Deeper check that pings MongoDB (also counts as activity for Atlas)
  app.use('/api/health', healthRouter);

  // Auth responses are per-user: never let a CDN (Vercel's proxy) or the browser cache them
  app.use('/api/auth', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/auth', authRouter);

  // Problem library (public reads) and progress (sign-in required, enforced in the router)
  app.use('/api/problems', problemsRouter);
  app.use('/api/progress', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/progress', progressRouter);

  // Code execution and submission history (sign-in required; per-user limits live in the routers)
  app.use(['/api/execute', '/api/submissions'], (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/execute', executeRouter);
  app.use('/api/submissions', submissionsRouter);

  // AI hints (sign-in required; per-user limits live in the router)
  app.use('/api/ai', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/ai', aiRouter);

  // TEMPORARY diagnostic, off unless DEBUG_CLIENT_IP=1. Shows what the proxy chain delivers so you
  // can pick the right TRUST_PROXY, and whether the Origin header survives the Vercel proxy.
  // Lives under /api so it is reachable through Vercel too. Reveals only the caller's own request
  // details. Turn it off afterwards.
  if (process.env.DEBUG_CLIENT_IP === '1') {
    const report = (req, res) =>
      res.set('Cache-Control', 'no-store').json({
        ip: req.ip,
        trustProxy: app.get('trust proxy'),
        xForwardedFor: req.get('x-forwarded-for') || null,
        xRealIp: req.get('x-real-ip') || null,
        xVercelForwardedFor: req.get('x-vercel-forwarded-for') || null,
        cfConnectingIp: req.get('cf-connecting-ip') || null,
        origin: req.get('origin') || null,
        socketAddress: req.socket.remoteAddress,
      });
    app.get(['/debug/ip', '/api/debug/ip'], report);
    app.post(['/debug/ip', '/api/debug/ip'], report); // lets you check the Origin header on a POST
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
