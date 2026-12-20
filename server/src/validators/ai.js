import { z } from 'zod';
import { LANGUAGES } from '../problems/taxonomy.js';
import { isSlug } from './problems.js';

export function aiBodySchema(maxCodeBytes) {
  const code = z
    .string()
    .refine((c) => Buffer.byteLength(c, 'utf8') <= maxCodeBytes, `Code is too long (limit ${Math.round(maxCodeBytes / 1000)} KB)`)
    .refine((c) => !c.includes('\u0000'), 'Code contains an invalid character');
  return z
    .object({
      slug: z.string().refine(isSlug, 'Unknown problem'),
      mode: z.enum(['hint', 'debug']).default('hint'),
      level: z.number().int().min(1).max(3).default(1),
      language: z.enum(LANGUAGES).optional(),
      code: code.optional(),
      verdict: z.enum(['wrong_answer', 'time_limit', 'memory_limit', 'runtime_error', 'compile_error']).optional(),
    })
    .superRefine((b, ctx) => {
      if (b.mode === 'debug' && !b.code?.trim()) ctx.addIssue({ code: 'custom', path: ['code'], message: 'Write some code first so there is something to look at' });
      if (b.code && !b.language) ctx.addIssue({ code: 'custom', path: ['language'], message: 'Language is required with code' });
    });
}
