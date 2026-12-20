// Runs a list of tests through a provider, splitting them into as few calls as the 64 KB output cap allows,
// and merges the verdicts. Stops at the first batch that is not fully accepted.
import { composeProgram, buildStdin, newMarker } from './compose.js';
import { judge } from './verdict.js';

export function planBatches(tests, maxBytes) {
  const batches = [];
  let cur = [];
  let size = 0;
  tests.forEach((t, i) => {
    // The program prints each return value back, so an expected value is a good estimate of the output size.
    const cost = (t.expected === undefined ? 0 : JSON.stringify(t.expected).length) * 1.3 + 80;
    if (cur.length && size + cost > maxBytes) { batches.push(cur); cur = []; size = 0; }
    cur.push({ ...t, globalIndex: i });
    size += cost;
  });
  if (cur.length) batches.push(cur);
  return batches;
}

export async function runTests({ provider, language, code, signature, tests, compare, timeLimitSec, memoryLimitMb, batches }) {
  const plan = batches || planBatches(tests, Infinity);
  const userLines = code.split('\n').length;
  const merged = { verdict: 'accepted', message: '', total: tests.length, passed: 0, results: [], timeMs: 0, memoryKb: null, userStdout: '', stderr: '', raw: null };
  let batchesRun = 0;

  for (const batch of plan) {
    const marker = newMarker();
    const source = composeProgram({ language, userCode: code, signature });
    let raw;
    try {
      raw = await provider.execute({ language, source, stdin: buildStdin(marker, batch.map((t) => t.args)), timeLimitSec, memoryLimitMb });
    } catch (err) {
      err.batchesRun = batchesRun;
      throw err;
    }
    batchesRun++;
    const j = judge({ raw, marker, tests: batch, compare, language, timeLimitSec, userLines });
    for (const r of j.results) merged.results.push({ ...r, index: batch[r.index].globalIndex });
    merged.passed += j.passed;
    merged.timeMs += j.timeMs ?? 0;
    if (j.memoryKb != null) merged.memoryKb = Math.max(merged.memoryKb ?? 0, j.memoryKb);
    if (batchesRun === 1) { merged.userStdout = j.userStdout; merged.stderr = j.stderr; merged.raw = j.raw; }
    if (j.verdict !== 'accepted') {
      merged.verdict = j.verdict;
      merged.message = j.message;
      if (batchesRun > 1) { merged.stderr = j.stderr; merged.raw = j.raw; }
      break;
    }
  }
  // Tests in batches that never ran are reported as skipped
  const seen = new Set(merged.results.map((r) => r.index));
  tests.forEach((t, i) => { if (!seen.has(i)) merged.results.push({ index: i, hidden: t.hidden, status: 'skipped' }); });
  merged.results.sort((a, b) => a.index - b.index);
  return { outcome: merged, batchesRun, batchesPlanned: plan.length };
}
