import mongoose from 'mongoose';

// Generic hints (no student code) are the same for everyone, so they are stored once per problem, level and
// model. Student-specific answers are never stored.
const schema = new mongoose.Schema(
  {
    slug: { type: String, required: true },
    level: { type: Number, required: true },
    model: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false, collection: 'ai_hint_cache' }
);
schema.index({ slug: 1, level: 1, model: 1 }, { unique: true });
schema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export const AiHintCache = mongoose.models.AiHintCache || mongoose.model('AiHintCache', schema);
