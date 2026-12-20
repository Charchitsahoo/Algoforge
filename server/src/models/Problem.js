import mongoose from 'mongoose';
import { DIFFICULTIES, TOPIC_KEYS } from '../problems/taxonomy.js';

// Everything a visitor may see. Hidden tests live in a different collection (ProblemTests) on purpose,
// so no normal query on this one can ever return them.
const exampleSchema = new mongoose.Schema(
  {
    inputText: String,
    outputText: String,
    explanation: String,
    args: { type: [mongoose.Schema.Types.Mixed], default: undefined },
    expected: mongoose.Schema.Types.Mixed,
  },
  { _id: false }
);

const problemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true },
    title: { type: String, required: true },
    titleLower: { type: String, required: true },
    difficulty: { type: String, enum: DIFFICULTIES, required: true },
    difficultyRank: { type: Number, required: true },
    topic: { type: String, enum: TOPIC_KEYS, required: true },
    tags: [String],
    order: { type: Number, required: true },
    description: { type: String, required: true },
    constraints: [String],
    examples: [exampleSchema],
    signature: {
      name: String,
      // `type` is a field name here, so it must be declared as { type: { type: String } }; a bare `type: String`
      // makes Mongoose read the whole array as [String] and every document fails to cast.
      params: [{ _id: false, name: String, type: { type: String } }],
      returns: String,
    },
    starters: { cpp: String, python: String, javascript: String },
    hints: [String],
    approach: String,
    timeComplexity: String,
    spaceComplexity: String,
    referenceUrl: { type: String, default: '' },
    contentHash: { type: String, required: true },
  },
  { versionKey: false }
);

// Indexes. Production has autoIndex off, so `npm run seed` creates them explicitly.
problemSchema.index({ slug: 1 }, { unique: true });
problemSchema.index({ topic: 1, difficultyRank: 1, order: 1 });
problemSchema.index({ difficultyRank: 1, order: 1 });
problemSchema.index({ order: 1 });
problemSchema.index({ titleLower: 1 });

export const Problem = mongoose.models.Problem || mongoose.model('Problem', problemSchema);
