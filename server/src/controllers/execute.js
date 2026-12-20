import { ApiError } from '../middleware/error.js';
import { validateValue } from '../problems/types.js';
import { runTests, planBatches } from '../exec/runner.js';
import { shorten } from '../exec/verdict.js';
import { bodySchema, parseBody } from '../validators/execute.js';

// Progress ranks have no memory-limit entry, so that verdict is stored as a runtime error.
const PROGRESS_STATUS = { accepted: 'accepted', wrong_answer: 'wrong_answer', time_limit: 'time_limit', memory_limit: 'runtime_error', runtime_error: 'runtime_error', compile_error: 'compile_error' };

export function createExecuteHandlers({ Problem, ProblemTests, provider, config, quota, history, progressService, logger = console }) {
  const schema = bodySchema(config.maxCodeBytes);
  const inFlight = new Set(); // one execution at a time per user

  const samplesOf = (problem) => problem.examples.map((e) => ({ hidden: false, args: e.args, expected: e.expected }));

  async function loadProblem(slug, { withTests }) {
    const [problem, tests] = await Promise.all([
      Problem.findOne({ slug }).select('slug difficulty topic examples signature').lean(),
      ProblemTests.findOne({ slug }).select(withTests ? 'compare tests' : 'compare').lean(),
    ]);
    if (!problem || !tests) throw new ApiError(404, 'Problem not found');
    return { problem, tests };
  }

  function providerFailure(err) {
    logger.error(`[exec] provider failure kind=${err?.kind || 'unknown'} http=${err?.httpStatus ?? '-'} ${err?.kind ? err.message : String(err?.message || err)}`);
    if (err?.kind === 'rate_limited') {
      const e = new ApiError(503, 'The code runner is busy right now. Please try again in a moment.', { code: 'exec_busy', retryAfterSec: err.retryAfterSec });
      return e;
    }
    return new ApiError(503, 'The code runner is temporarily unavailable. Please try again shortly.', { code: 'exec_unavailable' });
  }

  // Shared wrapper: configuration check, per-user lock, quota reservation and refunds.
  function endpoint(mode, work) {
    return async (req, res) => {
      const body = parseBody(schema, req.body);
      if (!provider) throw new ApiError(503, 'Code execution is not set up on this server yet.', { code: 'exec_not_configured' });
      const userId = req.user.id;
      if (inFlight.has(userId)) throw new ApiError(429, 'Your previous run is still in progress.', { code: 'exec_in_progress' });
      inFlight.add(userId);
      let reservation = null;
      try {
        const ctx = await work.prepare(body);
        reservation = await quota.reserve(userId, ctx.units);
        if (!reservation.ok) {
          const who = reservation.scope === 'user' ? "You've used today's code runs." : 'The site has reached its daily code-run limit.';
          throw new ApiError(429, `${who} Limits reset at midnight UTC.`, { code: reservation.scope === 'user' ? 'quota_user' : 'quota_global', resetsAt: reservation.resetsAt });
        }
        let result;
        try {
          result = await work.run({ body, ctx, userId });
        } catch (err) {
          if (err instanceof ApiError) { await reservation.release().catch(() => {}); throw err; }
          // Provider failed: nothing was judged, so nothing is charged for the calls that did not finish.
          await reservation.release(ctx.units - (err.batchesRun || 0)).catch(() => {});
          throw providerFailure(err);
        }
        await reservation.release(ctx.units - result.batchesRun).catch(() => {}); // batches that never ran
        res.set('Cache-Control', 'no-store');
        res.json({ mode, ...result.body, quota: reservation.quota() });
      } finally {
        inFlight.delete(userId);
      }
    };
  }

  const timeFor = (mode) => (mode === 'submit' ? config.submitTimeSec : config.runTimeSec);

  function sampleRows(problem, outcome) {
    return outcome.results.filter((r) => !r.hidden).map((r) => {
      const ex = problem.examples[r.index];
      return { index: r.index, status: r.status, input: ex.inputText, expected: ex.outputText, actual: r.actual, error: r.error };
    });
  }

  const run = endpoint('run', {
    async prepare(body) {
      const { problem, tests } = await loadProblem(body.slug, { withTests: false });
      return { problem, compare: tests.compare, units: 1 };
    },
    async run({ body, ctx }) {
      const { outcome, batchesRun } = await runTests({
        provider, language: body.language, code: body.code, signature: ctx.problem.signature,
        tests: samplesOf(ctx.problem), compare: ctx.compare, timeLimitSec: timeFor('run'), memoryLimitMb: config.memoryMb,
      });
      return {
        batchesRun,
        body: {
          verdict: outcome.verdict, message: outcome.message, passed: outcome.passed, total: outcome.total,
          results: sampleRows(ctx.problem, outcome), stdout: outcome.userStdout, timeMs: outcome.timeMs, memoryKb: outcome.memoryKb,
        },
      };
    },
  });

  const custom = endpoint('custom', {
    async prepare(body) {
      const { problem } = await loadProblem(body.slug, { withTests: false });
      const params = problem.signature.params;
      if (!Array.isArray(body.args) || body.args.length !== params.length) {
        throw new ApiError(400, `Enter ${params.length} argument${params.length === 1 ? '' : 's'}: ${params.map((p) => `${p.name} (${p.type})`).join(', ')}.`, { code: 'bad_args' });
      }
      if (JSON.stringify(body.args).length > config.maxCustomInputBytes) throw new ApiError(400, 'That input is too large.', { code: 'bad_args' });
      params.forEach((p, i) => {
        const err = validateValue(p.type, body.args[i]);
        if (err) throw new ApiError(400, `Argument ${p.name} (${p.type}) is not valid: ${err}`, { code: 'bad_args' });
      });
      return { problem, units: 1 };
    },
    async run({ body, ctx }) {
      const { outcome, batchesRun } = await runTests({
        provider, language: body.language, code: body.code, signature: ctx.problem.signature,
        tests: [{ hidden: false, args: body.args, expected: null }], compare: 'none', timeLimitSec: timeFor('run'), memoryLimitMb: config.memoryMb,
      });
      const r = outcome.results[0];
      const ran = r?.status === 'passed';
      return {
        batchesRun,
        body: {
          verdict: ran ? 'ran' : outcome.verdict, message: ran ? '' : outcome.message,
          output: ran ? shorten(r.value, 2000) : undefined, error: r?.status === 'error' ? r.error : undefined,
          stdout: outcome.userStdout, timeMs: outcome.timeMs, memoryKb: outcome.memoryKb,
        },
      };
    },
  });

  const submit = endpoint('submit', {
    async prepare(body) {
      const { problem, tests } = await loadProblem(body.slug, { withTests: true });
      const all = [...samplesOf(problem), ...tests.tests.map((t) => ({ hidden: true, args: t.args, expected: t.expected }))];
      const batches = planBatches(all, config.batchOutputBytes);
      return { problem, compare: tests.compare, all, batches, units: batches.length };
    },
    async run({ body, ctx, userId }) {
      const { outcome, batchesRun } = await runTests({
        provider, language: body.language, code: body.code, signature: ctx.problem.signature,
        tests: ctx.all, compare: ctx.compare, timeLimitSec: timeFor('submit'), memoryLimitMb: config.memoryMb, batches: ctx.batches,
      });
      // The verdict is final: record progress and history. A failure here must not hide the verdict from the user.
      const status = PROGRESS_STATUS[outcome.verdict];
      let submission = null;
      try {
        await progressService.recordSubmission({ userId, problem: ctx.problem, status, language: body.language });
        submission = await history.record({
          userId, problemSlug: body.slug, language: body.language, verdict: outcome.verdict,
          passed: outcome.passed, total: outcome.total, timeMs: outcome.timeMs, memoryKb: outcome.memoryKb,
        });
      } catch (err) {
        logger.error(`[exec] could not record a submission: ${err?.message || err}`);
      }
      let hiddenNo = 0;
      const results = outcome.results.map((r) => {
        if (!r.hidden) {
          const ex = ctx.problem.examples[r.index];
          return { index: r.index, kind: 'sample', status: r.status, input: ex.inputText, expected: ex.outputText, actual: r.actual, error: r.error };
        }
        hiddenNo += 1; // hidden tests expose a number and a status, nothing else
        return { index: r.index, kind: 'hidden', label: `Hidden test ${hiddenNo}`, status: r.status === 'error' ? 'failed' : r.status };
      });
      return {
        batchesRun,
        body: {
          verdict: outcome.verdict,
          message: submitMessage(outcome),
          passed: outcome.passed, total: outcome.total, results, timeMs: outcome.timeMs, memoryKb: outcome.memoryKb,
          submission,
        },
      };
    },
  });

  return { run, custom, submit };
}

// What the user may read after a Submit. Compile errors and limit messages are about the program, not about
// test data. A message about one particular test is shown only when that test is a public example.
function submitMessage(outcome) {
  if (['accepted', 'compile_error', 'time_limit', 'memory_limit'].includes(outcome.verdict)) return outcome.message;
  const firstBad = outcome.results.find((r) => r.status !== 'passed' && r.status !== 'skipped');
  if (firstBad && !firstBad.hidden) return outcome.message;
  return outcome.verdict === 'wrong_answer' ? 'Your output did not match on a hidden test.' : 'Your program crashed on a hidden test.';
}
