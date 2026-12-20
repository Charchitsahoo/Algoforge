// AI hint settings, read from the environment. The API key is secret: only the server process sees it, and it is
// never put in a response, a log line, a database document or the client bundle.
const int = (v, d, { min = 1, max = Number.MAX_SAFE_INTEGER } = {}) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};

export function getAiConfig(env = process.env) {
  return {
    provider: (env.AI_PROVIDER || 'gemini').trim().toLowerCase(),
    apiKey: (env.GEMINI_API_KEY || '').trim(),
    baseUrl: (env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com').trim().replace(/\/+$/, ''),
    model: (env.AI_MODEL || 'gemini-flash-lite-latest').trim(),
    // Limits (UTC days). Cached generic hints are free and do not count.
    userDaily: int(env.AI_USER_DAILY_LIMIT, 20),
    globalDaily: int(env.AI_GLOBAL_DAILY_LIMIT, 300),
    burstPerMin: int(env.AI_BURST_PER_MIN, 4),
    maxCodeBytes: int(env.AI_MAX_CODE_BYTES, 20000, { min: 1000, max: 100000 }),
    maxOutputTokens: int(env.AI_MAX_OUTPUT_TOKENS, 700, { min: 100, max: 2000 }),
    timeoutMs: int(env.AI_TIMEOUT_MS, 30000, { min: 5000, max: 120000 }),
    cacheDays: 30,
  };
}
