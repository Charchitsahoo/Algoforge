import { createApp } from './app.js';
import { connectWithRetry, disconnectDB } from './config/db.js';
import { getAllowedOrigins } from './middleware/origin.js';
import { SAMESITE_VALUES } from './utils/token.js';

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 5000; // Render injects PORT
const HOST = '0.0.0.0'; // required so Render's proxy can reach the container

/** Fail fast with a clear message instead of a confusing crash later. Never prints values. */
function checkEnv() {
  const missing = ['MONGODB_URI', 'JWT_SECRET'].filter((k) => !process.env[k]);
  if (isProd && !(process.env.CLIENT_URL || process.env.CLIENT_ORIGIN)) missing.push('CLIENT_URL');
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  if (isProd && process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }

  const uri = process.env.MONGODB_URI;
  if (!/^mongodb(\+srv)?:\/\//.test(uri)) throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  if (/[<>]/.test(uri)) throw new Error('MONGODB_URI still contains a <placeholder>: replace it with your real value');

  const sameSite = process.env.COOKIE_SAMESITE;
  if (sameSite && !SAMESITE_VALUES.includes(sameSite.toLowerCase())) {
    throw new Error('COOKIE_SAMESITE must be one of: lax, strict, none');
  }

  const tp = process.env.TRUST_PROXY;
  if (tp !== undefined && tp !== '' && !(Number.isInteger(+tp) && +tp >= 0 && +tp <= 5)) {
    throw new Error('TRUST_PROXY must be a whole number from 0 to 5');
  }
  if (process.env.DEBUG_CLIENT_IP === '1') console.warn('[api] DEBUG_CLIENT_IP is on: /debug/ip is exposed. Turn it off after checking.');

  const origins = getAllowedOrigins(); // throws a clear error on a malformed CLIENT_URL
  if (isProd && origins.some((o) => /localhost|127\.0\.0\.1/.test(o))) {
    console.warn('[api] CLIENT_URL contains localhost in production. Is that intended?');
  }
  console.info(`[api] CORS allows: ${origins.join(', ')}`);

  if (!process.env.GOOGLE_CLIENT_ID) console.warn('[api] GOOGLE_CLIENT_ID not set: Google sign-in disabled');
}

async function main() {
  checkEnv();

  const app = createApp();

  // Listen first: Render needs the port bound quickly. /health answers while the DB connects.
  const server = app.listen(PORT, HOST, () => console.info(`[api] listening on ${HOST}:${PORT}`));

  // Keep proxy connections alive longer than Render's proxy idle timeout
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.info(`[api] ${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (err) => console.error('[api] unhandled rejection:', err));
  // Last resort: the process may be in an unknown state, so log, drain quickly and let Render restart it.
  process.on('uncaughtException', (err) => {
    console.error('[api] uncaught exception:', err);
    shutdown('uncaughtException');
  });

  // If every retry fails, exit non-zero so Render restarts the service
  await connectWithRetry().catch((err) => {
    console.error('[api] could not connect to MongoDB, exiting:', err.message);
    process.exit(1);
  });
}

main().catch((err) => {
  console.error('[api] failed to start:', err.message);
  process.exit(1);
});
