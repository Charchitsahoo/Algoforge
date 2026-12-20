import mongoose from 'mongoose';
import { COMPARE_MODES } from '../problems/compare.js';

// Hidden test suite per problem. Only the execution service reads this collection (Phase D).
// No route in the public API selects from it.
const testsSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true },
    compare: { type: String, enum: COMPARE_MODES, default: 'exact' },
    tests: [{ _id: false, args: [mongoose.Schema.Types.Mixed], expected: mongoose.Schema.Types.Mixed }],
    contentHash: { type: String, required: true },
  },
  { versionKey: false, collection: 'problem_tests' }
);
testsSchema.index({ slug: 1 }, { unique: true });

export const ProblemTests = mongoose.models.ProblemTests || mongoose.model('ProblemTests', testsSchema);
