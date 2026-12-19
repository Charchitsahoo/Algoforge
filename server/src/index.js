import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function main() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
  if (!process.env.GOOGLE_CLIENT_ID) console.warn('[api] GOOGLE_CLIENT_ID not set — Google sign-in disabled');
  await connectDB();
  const app = createApp();
  const server = app.listen(PORT, () => console.info(`[api] listening on :${PORT}`));

  // Keep TCP connections from proxies alive longer than the proxy's idle timeout
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  const shutdown = async (signal) => {
    console.info(`[api] ${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[api] failed to start:', err.message);
  process.exit(1);
});
