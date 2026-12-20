import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../src/lib/api.js';

const json = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });
const noWait = async () => {};
const make = (responses, opts = {}) => {
  const calls = [];
  const fetchFn = async (url, init) => {
    calls.push({ url, init });
    const next = responses.shift();
    if (next instanceof Error) throw next;
    return next;
  };
  return { calls, ...createApi({ fetchFn, wait: noWait, ...opts }) };
};

test('GET goes to /api on the configured base, with cookies', async () => {
  const { api, calls } = make([json(200, { user: 1 })], { base: 'https://x.example/' });
  assert.deepEqual(await api('/auth/me'), { user: 1 });
  assert.equal(calls[0].url, 'https://x.example/api/auth/me');
  assert.equal(calls[0].init.credentials, 'include');
});

test('empty base means same-origin /api', async () => {
  const { api, calls } = make([json(200, {})]);
  await api('/health');
  assert.equal(calls[0].url, '/api/health');
});

test('GET retries 503 (server waking up) and then succeeds', async () => {
  const { api, calls } = make([json(503, {}), json(504, {}), json(200, { ok: true })]);
  assert.deepEqual(await api('/auth/me'), { ok: true });
  assert.equal(calls.length, 3);
});

test('GET retries network errors, then gives a friendly message', async () => {
  const { api, calls } = make(Array.from({ length: 6 }, () => new TypeError('Failed to fetch')));
  await assert.rejects(api('/auth/me'), /Can't reach the server/);
  assert.equal(calls.length, 6); // first try + 5 retries
});

test('POST is never retried', async () => {
  const { api, calls } = make([json(503, {}), json(200, {})]);
  await assert.rejects(api('/auth/register', { method: 'POST', body: { a: 1 } }), /starting up/);
  assert.equal(calls.length, 1);
  const { api: api2, calls: calls2 } = make([new TypeError('Failed to fetch')]);
  await assert.rejects(api2('/auth/login', { method: 'POST', body: {} }), /Can't reach the server/);
  assert.equal(calls2.length, 1);
});

test('server error messages are passed through (401, 409, 429)', async () => {
  for (const [status, message] of [[401, 'Incorrect email or password'], [409, 'An account with this email already exists'], [429, 'Too many attempts. Try again in a few minutes.']]) {
    const { api } = make([json(status, { error: { message } })]);
    await assert.rejects(api('/auth/login', { method: 'POST', body: {} }), (e) => e.message === message);
  }
});

test('non-JSON error body falls back to a status message', async () => {
  const { api } = make([{ status: 500, ok: false, json: async () => { throw new Error('not json'); } }]);
  await assert.rejects(api('/x'), /Request failed \(500\)/);
});

test('abort is not retried or rewritten', async () => {
  const err = Object.assign(new Error('aborted'), { name: 'AbortError' });
  const { api, calls } = make([err]);
  await assert.rejects(api('/auth/me'), (e) => e.name === 'AbortError');
  assert.equal(calls.length, 1);
});

test('warmUp pings the liveness route and never throws', async () => {
  const { warmUp, calls } = make([new TypeError('offline')], { base: 'https://x.example' });
  warmUp();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(calls[0].url, 'https://x.example/api/health/live');
});

test('errors carry the status and the server details', async () => {
  const { api } = make([json(429, { error: { message: 'Limit reached', details: { code: 'quota_user', resetsAt: '2026-01-01T00:00:00Z' } } })]);
  await assert.rejects(() => api('/execute/run', { method: 'POST', body: { a: 1 } }), (e) => e.message === 'Limit reached' && e.status === 429 && e.details.code === 'quota_user');
});

test('a coded 503 from the app keeps its message, a bare 503 stays generic', async () => {
  const a = make([json(503, { error: { message: 'Code execution is not set up.', details: { code: 'exec_not_configured' } } })]).api;
  await assert.rejects(() => a('/execute/run', { method: 'POST', body: { a: 1 } }), (e) => e.message === 'Code execution is not set up.' && e.details.code === 'exec_not_configured');
  const b = make([json(503, {})]).api;
  await assert.rejects(() => b('/execute/run', { method: 'POST', body: { a: 1 } }), /starting up/);
});
