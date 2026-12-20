// OnlineCompiler.io adapter. Endpoint, auth header, body fields and error shapes follow the provider's published
// OpenAPI document (https://api.onlinecompiler.io/openapi.json):
//   POST {base}/api/run-code-sync/    header  Authorization: <key>   (the bare key, no "Bearer ")
//   body {compiler, code, input, time_limit (seconds), memory_limit (MB)}
//   reply {output, error, status, exit_code, signal, truncated, time (seconds), memory (KB), total}
//   time, total and memory are decimal strings; status is "success" or "error"; exit_code 124 = time limit,
//   137 = memory limit, 153 = output flood, -1 = the service failed.
// Errors are {"error": "..."} with 400, 403, 404 (invalid or inactive key), 429 (+ Retry-After) and 503.
import { ProviderError } from './errors.js';

// Compiler ids from GET /api/compilers/. If the provider retires one, change it here.
export const COMPILERS = { cpp: 'g++-15-cpp20', python: 'python-3.14', javascript: 'nodejs-24' };

// The provider sends time, total and memory as decimal strings ("0.012"), and exit_code and signal as numbers.
// Plain numbers are accepted too; anything else (including "fast") becomes null.
const num = (v) => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(v)) return Number(v);
  return null;
};
// Integers only, for exit_code and signal: the provider documents them as integers, so a string is not trusted.
const int = (v) => (typeof v === 'number' && Number.isInteger(v) ? v : null);

export function createOnlineCompilerProvider({ apiKey, baseUrl = 'https://api.onlinecompiler.io', fetchFn = (...a) => fetch(...a) }) {
  const root = baseUrl.replace(/\/+$/, '');

  async function execute({ language, source, stdin, timeLimitSec, memoryLimitMb }) {
    const compiler = COMPILERS[language];
    if (!compiler) throw new ProviderError('bad_request', `unsupported language ${language}`);

    let res;
    try {
      res = await fetchFn(`${root}/api/run-code-sync/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: apiKey },
        body: JSON.stringify({ compiler, code: source, input: stdin, time_limit: timeLimitSec, memory_limit: memoryLimitMb }),
        signal: AbortSignal.timeout((timeLimitSec + 25) * 1000),
      });
    } catch (err) {
      const timedOut = err?.name === 'TimeoutError' || err?.name === 'AbortError';
      throw new ProviderError(timedOut ? 'timeout' : 'unavailable', timedOut ? 'provider did not answer in time' : 'could not reach the provider');
    }

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const retryAfter = Number.parseInt(res.headers?.get?.('retry-after') ?? '', 10);
      const retryAfterSec = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null;
      const detail = typeof body?.error === 'string' ? body.error.slice(0, 160) : '';
      // 404 is how this provider reports an invalid or inactive API key, so it is treated like 401 and 403
      if (res.status === 401 || res.status === 403 || res.status === 404) throw new ProviderError('auth', `provider rejected the API key: ${detail}`, { httpStatus: res.status });
      if (res.status === 429) throw new ProviderError('rate_limited', detail || 'rate limited', { retryAfterSec, httpStatus: 429 });
      if (res.status === 400 || res.status === 413 || res.status === 422) throw new ProviderError('bad_request', detail || 'bad request', { httpStatus: res.status });
      throw new ProviderError('unavailable', detail || `provider error ${res.status}`, { retryAfterSec, httpStatus: res.status });
    }

    // exit_code -1 means the run failed on the provider's side, not in the user's program: nothing was judged.
    if (body.exit_code === -1) throw new ProviderError('unavailable', 'the provider could not run the program');

    return {
      stdout: typeof body.output === 'string' ? body.output : '',
      stderr: typeof body.error === 'string' ? body.error : '',
      exitCode: int(body.exit_code),
      signal: int(body.signal),
      truncated: body.truncated === true,
      timeSec: num(body.time),
      memoryKb: num(body.memory),
      status: body.status == null ? '' : String(body.status),
    };
  }

  return { name: 'onlinecompiler', execute };
}
