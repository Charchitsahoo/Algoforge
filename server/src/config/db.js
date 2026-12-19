import mongoose from 'mongoose';

const isProd = process.env.NODE_ENV === 'production';

/**
 * Connect once at boot and reuse the pool for every request.
 * Low-latency settings:
 *  - minPoolSize keeps warm sockets open so the first query after idle skips the TLS handshake
 *  - autoIndex off in production (create indexes deliberately, not on every boot)
 *  - short serverSelectionTimeout so failures surface fast instead of hanging requests
 */
export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error('MONGODB_URI is not set');

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    maxPoolSize: 10,
    minPoolSize: 2,
    maxIdleTimeMS: 0, // never close idle pooled sockets
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 30000,
    heartbeatFrequencyMS: 10000,
    autoIndex: !isProd,
    compressors: ['zlib'],
  });

  mongoose.connection.on('disconnected', () => console.warn('[db] disconnected'));
  mongoose.connection.on('reconnected', () => console.info('[db] reconnected'));

  console.info(`[db] connected to ${mongoose.connection.host}`);
  return mongoose.connection;
}

/** Round-trip ping to the database. Returns latency in ms. */
export async function pingDB() {
  const start = performance.now();
  await mongoose.connection.db.admin().ping();
  return Math.round(performance.now() - start);
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
