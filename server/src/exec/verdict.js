// Turns what a program printed into a verdict. The driver reports return values; the comparison with expected
// values happens here, in the API process, so the sandbox never sees an expected answer.
import { compareValues } from '../problems/compare.js';
import { cleanErrorText } from './compose.js';

const SYNTAX = /SyntaxError|IndentationError|TabError/;
const TIME_RE = /time.?limit|timeout|timed.?out|\btle\b/i;
const MEM_RE = /memory|\bmle\b|\boom\b/i;

export function parseDriverOutput(stdout, marker) {
  const re = new RegExp(`\\n${marker}([BER])([^\\n]*)\\n`, 'g');
  const out = { begun: false, ended: false, records: new Map(), userStdout: '' };
  out.userStdout = String(stdout || '').replace(re, (_m, tag, payload) => {
    if (tag === 'B') out.begun = true;
    else if (tag === 'E') out.ended = true;
    else {
      try {
        const rec = JSON.parse(payload);
        if (rec && Number.isInteger(rec.i) && rec.i >= 0 && !out.records.has(rec.i)) out.records.set(rec.i, rec);
      } catch { /* a garbled record counts as missing */ }
    }
    return '';
  });
  return out;
}

const shorten = (v, n = 500) => {
  let s;
  try { s = JSON.stringify(v); } catch { s = String(v); }
  if (s === undefined) s = 'undefined';
  return s.length > n ? `${s.slice(0, n)}…` : s;
};

/**
 * raw:   normalised provider result {stdout, stderr, exitCode, signal, truncated, timeSec, memoryKb, status}
 * tests: [{hidden, args, expected}] in the order they were sent
 */
export function judge({ raw, marker, tests, compare, language, timeLimitSec, userLines }) {
  const parsed = parseDriverOutput(raw.stdout, marker);
  const statusText = `${raw.status || ''}`;
  const timedOut = TIME_RE.test(statusText) || raw.exitCode === 124 || (raw.timeSec != null && raw.timeSec >= timeLimitSec - 0.05 && !parsed.ended);
  const memoryOut = !timedOut && (MEM_RE.test(statusText) || raw.exitCode === 137);
  const stderrText = cleanErrorText(raw.stderr, language, { userLines });
  const base = {
    total: tests.length,
    passed: 0,
    results: [],
    timeMs: raw.timeSec == null ? null : Math.round(raw.timeSec * 1000),
    memoryKb: raw.memoryKb ?? null,
    userStdout: parsed.userStdout.slice(0, 2000),
    stderr: stderrText,
    raw: { status: statusText, exitCode: raw.exitCode, signal: raw.signal },
  };
  const skipped = (from) => tests.slice(from).map((t, k) => ({ index: from + k, hidden: t.hidden, status: 'skipped' }));

  if (!parsed.begun) {
    if (timedOut) return { ...base, verdict: 'time_limit', message: 'Time limit exceeded before the first test ran.', results: skipped(0) };
    if (memoryOut) return { ...base, verdict: 'memory_limit', message: 'Memory limit exceeded before the first test ran.', results: skipped(0) };
    const failedToRun = raw.exitCode !== 0 && !raw.signal;
    if (failedToRun && (language === 'cpp' || SYNTAX.test(raw.stderr))) {
      return { ...base, verdict: 'compile_error', message: stderrText || 'The code could not be compiled.', results: skipped(0) };
    }
    return { ...base, verdict: 'runtime_error', message: stderrText || 'The program stopped before running any test.', results: skipped(0) };
  }

  let firstBad = null;
  for (let i = 0; i < tests.length; i++) {
    const t = tests[i];
    const rec = parsed.records.get(i);
    if (!rec) {
      // The program ended before reporting this test: the limit it hit, or a crash.
      let verdict = 'runtime_error';
      let message = stderrText || 'The program stopped unexpectedly.';
      if (timedOut) { verdict = 'time_limit'; message = 'Time limit exceeded.'; }
      else if (memoryOut) { verdict = 'memory_limit'; message = 'Memory limit exceeded.'; }
      else if (raw.truncated) { message = 'The program printed too much output.'; }
      base.results.push({ index: i, hidden: t.hidden, status: 'error', error: message });
      base.results.push(...skipped(i + 1));
      firstBad ||= { verdict, message };
      break;
    }
    if (!rec.ok) {
      base.results.push({ index: i, hidden: t.hidden, status: 'error', error: String(rec.e || 'Runtime error').slice(0, 300) });
      firstBad ||= { verdict: 'runtime_error', message: String(rec.e || 'Runtime error').slice(0, 300) };
      continue;
    }
    let same = false;
    try { same = compare === 'none' ? true : compareValues(compare, rec.v, t.expected); } catch { same = false; }
    if (same) {
      base.passed++;
      base.results.push({ index: i, hidden: t.hidden, status: 'passed', actual: t.hidden ? undefined : shorten(rec.v), value: compare === 'none' ? rec.v : undefined });
    } else {
      base.results.push({ index: i, hidden: t.hidden, status: 'failed', actual: t.hidden ? undefined : shorten(rec.v) });
      firstBad ||= { verdict: 'wrong_answer', message: 'Your output did not match the expected output.' };
    }
  }
  if (!firstBad) return { ...base, verdict: 'accepted', message: '' };
  return { ...base, ...firstBad };
}

export { shorten };
