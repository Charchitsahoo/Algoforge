import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import { notFound, errorHandler } from './middleware/error.js';
import { getAllowedOrigins, originGuard } from './middleware/origin.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1); // behind Render/Railway/Nginx

  const origins = getAllowedOrigins(); // from CLIENT_URL (falls back to CLIENT_ORIGIN, then localhost in dev)

  app.use(helmet());
  app.use(cors({ origin: origins, credentials: true, maxAge: 86400 })); // cache preflight for 24h
  app.use(originGuard(origins)); // block cross-site POST/PUT/PATCH/DELETE from unknown origins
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

  app.use('/api/auth', authRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
