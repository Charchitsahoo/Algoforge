import mongoose from 'mongoose';
import { LANGUAGES } from '../problems/taxonomy.js';

// One small document per user and problem. Never stores code, output or logs.
// Fields carry no schema defaults on purpose: the single upsert in services/progress.js uses
// $inc/$max/$setOnInsert, and defaults on the same paths would conflict with those operators.
const progressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    problemSlug: { type: String, required: true },
    difficulty: String, // copied from the problem so the summary needs no join
    topic: String,
    solved: Boolean,
    bestRank: Number, // see STATUS_RANK
    language: { type: String, enum: LANGUAGES }, // language of the latest attempt
    attempts: Number,
    lastAttemptAt: Date,
  },
  { versionKey: false, collection: 'progress' }
);
progressSchema.index({ userId: 1, problemSlug: 1 }, { unique: true });
progressSchema.index({ userId: 1, solved: 1 });

export const Progress = mongoose.models.Progress || mongoose.model('Progress', progressSchema);
