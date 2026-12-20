// All execution settings, read from the environment. Nothing here is secret except the API key, which only the
// server process ever sees: it is never put in a response, a log line or the client bundle.
const int = (v, d, { min = 1, max = Number.MAX_SAFE_INTEGER } = {}) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};

export function getExecConfig(env = process.env) {
  return {
    provider: (env.EXEC_PROVIDER || 'onlinecompiler').trim().toLowerCase(),
    apiKey: (env.ONLINECOMPILER_API_KEY || '').trim(),
    baseUrl: (env.ONLINECOMPILER_BASE_URL || 'https://api.onlinecompiler.io').trim().replace(/\/+$/, ''),
    // Quotas (UTC days). 100 a day per user and 3000 a day overall keeps a free plan of 100,000 a month safe.
    userDaily: int(env.EXEC_USER_DAILY_LIMIT, 100),
    globalDaily: int(env.EXEC_GLOBAL_DAILY_LIMIT, 3000),
    burstPerMin: int(env.EXEC_BURST_PER_MIN, 6),
    // Limits sent with every provider call
    runTimeSec: int(env.EXEC_RUN_TIME_SEC, 5, { min: 1, max: 30 }),
    submitTimeSec: int(env.EXEC_SUBMIT_TIME_SEC, 10, { min: 1, max: 30 }),
    memoryMb: int(env.EXEC_MEMORY_MB, 256, { min: 16, max: 512 }),
    maxCodeBytes: int(env.EXEC_MAX_CODE_BYTES, 20000, { min: 1000, max: 100000 }),
    maxCustomInputBytes: 20000,
    // One provider call may return at most 64 KB. Tests are split into batches whose expected results fit.
    batchOutputBytes: 40000,
    historyPerProblem: 20,
    historyTtlDays: 90,
  };
}

export const LANGUAGE_LABEL = { cpp: 'C++', python: 'Python', javascript: 'JavaScript' };
