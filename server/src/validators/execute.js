import { z } from 'zod';
import { ApiError } from '../middleware/error.js';
import { LANGUAGES } from '../problems/taxonomy.js';
import { isSlug } from './problems.js';

export function bodySchema(maxCodeBytes) {
  return z.object({
    slug: z.string().refine(isSlug, 'Unknown problem'),
    language: z.enum(LANGUAGES),
    code: z
      .string()
      .min(1, 'Write some code first')
      .refine((c) => Buffer.byteLength(c, 'utf8') <= maxCodeBytes, `Code is too long (limit ${Math.round(maxCodeBytes / 1000)} KB)`)
      .refine((c) => !c.includes('\u0000'), 'Code contains an invalid character'),
    // Custom runs only: the function arguments as a JSON array. Checked against the signature in the controller.
    args: z.array(z.any()).max(20).optional(),
  });
}

export function parseBody(schema, body) {
  const r = schema.safeParse(body ?? {});
  if (r.success) return r.data;
  const first = r.error.issues[0];
  throw new ApiError(400, first?.message || 'Invalid request', { code: 'bad_request', field: first?.path?.join('.') });
}
