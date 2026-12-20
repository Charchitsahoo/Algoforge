// Checks a live deployment from the outside. Usage:
//   node scripts/check-deploy.js https://algoforge-bay.vercel.app
// It only sends ordinary requests (reads, plus a few that must be refused when signed out). It creates nothing,
// uses no account, and never touches the debug route.
const SLUG_PROBE = 'pair-with-target-sum';

export async function runChecks(base, { fetchFn = fetch, now = () => Date.now() } = {}) {
  const root = base.replace(/\/+$/, '');
  const results = [];
  const record = (name, ok, detail = '') => results.push({ name, ok, detail });

  async function call(path, init = {}) {
    const t0 = now();
    try {
      const res = await fetchFn(`${root}${path}`, { redirect: 'manual', ...init, signal: AbortSignal.timeout(60000) });
      const text = await res.text();
      let body = null;
      try { body = JSON.parse(text); } catch { /* not JSON */ }
      return { status: res.status, headers: res.headers, text, body, ms: now() - t0 };
    } catch (err) {
      return { status: 0, headers: new Headers(), text: '', body: null, ms: now() - t0, error: err?.message || String(err) };
    }
  }

  // 1. The first call may wake a sleeping API, so it is timed on its own.
  const first = await call('/api/health/live');
  record('API answers', first.status === 200, `${first.status || first.error}, ${first.ms} ms (first call, may include a cold start)`);
  const second = await call('/api/health/live');
  record('Warm response is quick', second.status === 200 && second.ms < 3000, `${second.ms} ms`);

  const health = await call('/api/health');
  record('Database connected', health.status === 200 && health.body?.db === 'connected', health.body ? `db ${health.body.db}, ping ${health.body.dbLatencyMs ?? '?'} ms` : `status ${health.status}`);

  // 2. Problem library
  const meta = await call('/api/problems/meta');
  const total = meta.body?.total;
  record('Problem library is loaded', meta.status === 200 && total === 220, `total = ${total ?? 'missing'} (expected 220)`);
  const topics = meta.body?.topics?.length;
  record('All 13 topics present', topics === 13, `${topics ?? 0} topics`);
  record('Meta can be cached at the edge', /s-maxage/.test(meta.headers.get('cache-control') || ''), meta.headers.get('cache-control') || 'no header');

  const list = await call('/api/problems?limit=20&page=1');
  record('Problem list works', list.status === 200 && list.body?.items?.length === 20 && list.body?.total === 220, `${list.body?.items?.length ?? 0} items, ${list.ms} ms`);
  record('Signed-out list is not marked per user', list.body?.items?.every((p) => !('status' in p)) ?? false);

  const detail = await call(`/api/problems/${SLUG_PROBE}`);
  const p = detail.body?.problem;
  record('Problem page data', detail.status === 200 && !!p?.description && p?.starters?.python && p?.starters?.cpp && p?.starters?.javascript, `${detail.ms} ms`);
  const leaks = detail.text.match(/"(tests|hiddenTests|compare|contentHash)"/);
  record('Hidden tests are not in the response', detail.status === 200 && !leaks, leaks ? `found ${leaks[0]}` : '');

  // 3. Everything that needs sign-in must say so, not quietly work
  for (const [method, path] of [['GET', '/api/progress/summary'], ['GET', '/api/progress/stats'], ['GET', `/api/submissions/${SLUG_PROBE}`], ['POST', '/api/execute/run'], ['POST', '/api/execute/submit'], ['POST', '/api/ai/hint']]) {
    const r = await call(path, method === 'POST' ? { method, headers: { 'content-type': 'application/json' }, body: '{}' } : {});
    record(`${method} ${path} needs sign-in`, r.status === 401, `status ${r.status}`);
  }

  // 4. Headers on the page itself
  const page = await call('/');
  record('Home page loads', page.status === 200 && /<div id="root"/.test(page.text), `${page.ms} ms`);
  record('Security headers on the page', page.headers.get('x-content-type-options') === 'nosniff' && page.headers.get('x-frame-options') === 'DENY', '');

  return results;
}

export function formatReport(results) {
  const lines = results.map((r) => `${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
  const failed = results.filter((r) => !r.ok).length;
  lines.push('', failed ? `${failed} of ${results.length} checks failed.` : `All ${results.length} checks passed.`);
  return lines.join('\n');
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('check-deploy.js')) {
  const base = process.argv[2];
  if (!base || !/^https?:\/\//.test(base)) {
    console.error('Usage: node scripts/check-deploy.js https://your-site.vercel.app');
    process.exit(2);
  }
  const results = await runChecks(base);
  console.log(formatReport(results));
  process.exit(results.every((r) => r.ok) ? 0 : 1);
}
