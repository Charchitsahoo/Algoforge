import mongoose from 'mongoose';
import { LANGUAGES } from '../problems/taxonomy.js';

// Submission history: verdicts only. No source code, no output, no test data. The newest entries per user and
// problem are kept (services/history.js trims on write), and a TTL index removes anything older than 90 days.
const schema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    problemSlug: { type: String, required: true },
    language: { type: String, enum: LANGUAGES, required: true },
    verdict: { type: String, required: true },
    passed: Number,
    total: Number,
    timeMs: Number,
    memoryKb: Number,
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false, collection: 'submissions' }
);
schema.index({ userId: 1, problemSlug: 1, createdAt: -1 });
schema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export const Submission = mongoose.models.Submission || mongoose.model('Submission', schema);
