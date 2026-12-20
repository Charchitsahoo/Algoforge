// All API calls go through here.
//
// Where requests go:
//  - VITE_API_URL empty (default)  -> same-origin "/api/...". In dev, Vite proxies it to localhost:5000.
//    In production, vercel.json forwards /api/* to the Render backend, so the login cookie stays
//    first-party and works in Safari/iPhone too.
//  - VITE_API_URL set (e.g. https://your-api.onrender.com) -> the browser calls that server directly.
//    This needs the cross-site cookie setup and does not work in Safari. Leave it empty on Vercel.
//
// Free-plan note: Render sleeps idle services and takes up to a minute to wake. GET requests are
// retried on 502/503/504 and network errors so the first visit after idle time still works.

const RETRY_STATUSES = new Set([502, 503, 504]);

export function createApi({
  base = '',
  fetchFn = (...args) => fetch(...args),
  wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  retries = 5,
  retryDelayMs = 4000,
} = {}) {
  const root = base.replace(/\/+$/, '');

  async function api(path, { method = 'GET', body, signal } = {}) {
    const canRetry = method === 'GET'; // never replay a POST: it could create things twice
    for (let attempt = 0; ; attempt++) {
      let res;
      try {
        res = await fetchFn(`${root}/api${path}`, {
          method,
          credentials: 'include',
          headers: body ? { 'Content-Type': 'application/json' } : undefined,
          body: body ? JSON.stringify(body) : undefined,
          signal,
        });
      } catch (err) {
        if (err?.name === 'AbortError') throw err;
        if (canRetry && attempt < retries) {
          await wait(retryDelayMs);
          continue;
        }
        throw new Error("Can't reach the server. Check your connection and try again.");
      }

      let data;
      if (RETRY_STATUSES.has(res.status)) {
        if (canRetry && attempt < retries) {
          await wait(retryDelayMs);
          continue;
        }
        // The app itself can answer 503 with a coded reason (for example code execution not set up).
        // Gateway errors from Render or Vercel carry no such code and get the generic start-up message.
        data = await res.json().catch(() => ({}));
        if (!data?.error?.details?.code) throw new Error('The server is starting up. Please try again in a few seconds.');
      } else {
        data = await res.json().catch(() => ({}));
      }
      if (!res.ok) {
        // status and details (for example {code, resetsAt}) let callers react to specific failures
        throw Object.assign(new Error(data?.error?.message || `Request failed (${res.status})`), { status: res.status, details: data?.error?.details });
      }
      return data;
    }
  }

  // Fire-and-forget request that wakes a sleeping backend while the visitor is still reading the page.
  function warmUp() {
    fetchFn(`${root}/api/health/live`, { method: 'GET', cache: 'no-store' }).catch(() => {});
  }

  return { api, warmUp };
}

const { api, warmUp } = createApi({ base: import.meta.env?.VITE_API_URL || '' });
export { api, warmUp };
