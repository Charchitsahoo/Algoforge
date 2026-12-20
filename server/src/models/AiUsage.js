import mongoose from 'mongoose';

// Daily AI counters, same shape and rules as ExecUsage (see services/quota.js), kept in their own collection so
// AI limits and code-run limits never share a budget.
const schema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    day: { type: String, required: true },
    count: Number,
    expiresAt: Date,
  },
  { versionKey: false, collection: 'ai_usage' }
);
schema.index({ key: 1, day: 1 }, { unique: true });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AiUsage = mongoose.models.AiUsage || mongoose.model('AiUsage', schema);
