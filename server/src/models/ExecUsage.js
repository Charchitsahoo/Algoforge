import mongoose from 'mongoose';

// Daily execution counters: one document per key ("u:<userId>" or "global") per UTC day.
// The unique (key, day) index is what makes the atomic reservation in services/quota.js correct, and a TTL index
// removes old days, so this collection stays tiny.
const schema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    day: { type: String, required: true }, // YYYY-MM-DD, UTC
    count: Number, // no schema default: written only through $inc
    expiresAt: Date,
  },
  { versionKey: false, collection: 'exec_usage' }
);
schema.index({ key: 1, day: 1 }, { unique: true });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ExecUsage = mongoose.models.ExecUsage || mongoose.model('ExecUsage', schema);
