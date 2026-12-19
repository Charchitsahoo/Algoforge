// Opens a real connection to MongoDB Atlas and runs a ping + tiny write.
// Atlas pauses Free clusters after 30 days with zero connections; running this
// every few days (see .github/workflows/keepalive.yml) keeps the cluster alive forever.
import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is not set');
  process.exit(1);
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;
  await db.admin().ping();
  await db
    .collection('_keepalive')
    .updateOne({ _id: 'heartbeat' }, { $set: { at: new Date() }, $inc: { count: 1 } }, { upsert: true });
  console.log(`[keepalive] ok at ${new Date().toISOString()}`);
  await mongoose.disconnect();
} catch (err) {
  console.error('[keepalive] failed:', err.message);
  process.exit(1);
}
