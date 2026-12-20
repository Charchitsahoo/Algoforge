// OnlineCompiler.io adapter. Endpoint, auth header, body fields and error shapes follow the provider's published
// OpenAPI document (https://api.onlinecompiler.io/openapi.json):
//   POST {base}/api/run-code-sync/    header  Authorization: <key>   (the bare key, no "Bearer ")
//   body {compiler, code, input, time_limit (seconds), memory_limit (MB)}
//   reply {output, error, status, exit_code, signal, truncated, time (seconds), memory (KB), total}
// Errors are {"error": "..."} with 400, 401/403, 429 (+ Retry-After) and 503.
import { ProviderError } from './errors.js';

// Compiler ids from GET /api/compilers/. If the provider retires one, change it here.
export const COMPILERS = { cpp: 'g++-15-cpp20', python: 'python-3.14', javascript: 'nodejs-24' };

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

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
      if (res.status === 401 || res.status === 403) throw new ProviderError('auth', `provider rejected the API key: ${detail}`, { httpStatus: res.status });
      if (res.status === 429) throw new ProviderError('rate_limited', detail || 'rate limited', { retryAfterSec, httpStatus: 429 });
      if (res.status === 400 || res.status === 413 || res.status === 422) throw new ProviderError('bad_request', detail || 'bad request', { httpStatus: res.status });
      throw new ProviderError('unavailable', detail || `provider error ${res.status}`, { retryAfterSec, httpStatus: res.status });
    }

    return {
      stdout: typeof body.output === 'string' ? body.output : '',
      stderr: typeof body.error === 'string' ? body.error : '',
      exitCode: num(body.exit_code),
      signal: num(body.signal),
      truncated: body.truncated === true,
      timeSec: num(body.time),
      memoryKb: num(body.memory),
      status: body.status == null ? '' : String(body.status),
    };
  }

  return { name: 'onlinecompiler', execute };
}
