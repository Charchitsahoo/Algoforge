import { Router } from 'express';
import mongoose from 'mongoose';
import { pingDB } from '../config/db.js';

const router = Router();

// Liveness: is the process up? (no DB call — instant)
router.get('/live', (_req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
});

// Readiness + keep-alive: pings MongoDB, which counts as activity on the Atlas cluster.
router.get('/', async (_req, res) => {
  const state = mongoose.connection.readyState; // 1 = connected
  if (state !== 1) {
    return res.status(503).json({ status: 'degraded', db: 'disconnected' });
  }
  try {
    const dbLatencyMs = await pingDB();
    res.set('Cache-Control', 'no-store').json({ status: 'ok', db: 'connected', dbLatencyMs });
  } catch (err) {
    res.status(503).json({ status: 'degraded', db: 'error', message: err.message });
  }
});

export default router;
