import { z } from 'zod';
import { ApiError } from '../middleware/error.js';
import { DIFFICULTIES, TOPIC_KEYS } from '../problems/taxonomy.js';

const blankToUndefined = (v) => (v === '' ? undefined : v);
const opt = (schema) => z.preprocess(blankToUndefined, schema.optional());

export const listQuerySchema = z.object({
  topic: opt(z.enum(TOPIC_KEYS)),
  difficulty: opt(z.enum(DIFFICULTIES)),
  q: opt(z.string().trim().max(60)),
  status: opt(z.enum(['solved', 'unsolved', 'attempted'])),
  sort: z.preprocess(blankToUndefined, z.enum(['order', 'difficulty', 'title']).default('order')),
  dir: z.preprocess(blankToUndefined, z.enum(['asc', 'desc']).default('asc')),
  page: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(1000).default(1)),
  limit: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(50).default(20)),
});

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isSlug = (s) => typeof s === 'string' && s.length <= 80 && SLUG_RE.test(s);

// Express 5 makes req.query read-only, so the parsed values go to res.locals.query.
export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new ApiError(400, `Invalid query: ${details[0].field} ${details[0].message}`, details));
  }
  res.locals.query = result.data;
  next();
};
