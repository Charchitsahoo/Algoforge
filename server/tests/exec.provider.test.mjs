// The OnlineCompiler adapter against a fake fetch: the request it builds and how it maps every kind of reply.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOnlineCompilerProvider, COMPILERS } from '../src/exec/providers/onlinecompiler.js';
import { createProvider } from '../src/exec/providers/index.js';
import { getExecConfig } from '../src/exec/config.js';
import { ProviderError } from '../src/exec/providers/errors.js';

const KEY = 'test-key-123';
const reply = (status, body, headers = {}) => ({ ok: status >= 200 && status < 300, status, headers: { get: (k) => headers[k.toLowerCase()] ?? null }, json: async () => body });
const make = (responder) => {
  const calls = [];
  const fetchFn = async (url, init) => { calls.push({ url, init, body: JSON.parse(init.body) }); return responder(calls.length); };
  return { calls, provider: createOnlineCompilerProvider({ apiKey: KEY, baseUrl: 'https://api.example.test/', fetchFn }) };
};
const args = { language: 'python', source: 'print(1)', stdin: 'in', timeLimitSec: 5, memoryLimitMb: 256 };

test('request: documented endpoint, bare key in Authorization, documented body fields', async () => {
  const { provider, calls } = make(() => reply(200, { output: 'o', error: '', status: 'finished', exit_code: 0, signal: null, truncated: false, time: 0.12, memory: 4096 }));
  await provider.execute(args);
  assert.equal(calls[0].url, 'https://api.example.test/api/run-code-sync/');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.headers.Authorization, KEY); // raw key, no "Bearer "
  assert.deepEqual(calls[0].body, { compiler: COMPILERS.python, code: 'print(1)', input: 'in', time_limit: 5, memory_limit: 256 });
});

test('each supported language maps to its compiler id', async () => {
  const seen = [];
  const { provider } = make((n) => reply(200, { output: '', exit_code: 0 }));
  for (const language of ['cpp', 'python', 'javascript']) {
    const { calls, provider: p } = make(() => reply(200, { output: '', exit_code: 0 }));
    await p.execute({ ...args, language });
    seen.push(calls[0].body.compiler);
  }
  assert.deepEqual(seen, ['g++-15-cpp20', 'python-3.14', 'nodejs-24']);
  await assert.rejects(() => provider.execute({ ...args, language: 'ruby' }), (e) => e.kind === 'bad_request');
});

test('reply is normalised to one shape', async () => {
  const { provider } = make(() => reply(200, { output: 'out', error: 'err', status: 'finished', exit_code: 3, signal: 9, truncated: true, time: 1.5, memory: 2048 }));
  assert.deepEqual(await provider.execute(args), { stdout: 'out', stderr: 'err', exitCode: 3, signal: 9, truncated: true, timeSec: 1.5, memoryKb: 2048, status: 'finished' });
});

test('the documented reply shape works: time, total and memory arrive as decimal strings', async () => {
  const { provider } = make(() => reply(200, { output: 'o', error: '', status: 'success', exit_code: 0, signal: null, truncated: false, time: '0.012', total: '0.150', memory: '5120' }));
  const r = await provider.execute(args);
  assert.deepEqual([r.timeSec, r.memoryKb, r.exitCode, r.signal, r.status], [0.012, 5120, 0, null, 'success']);
});

test('exit code -1 means the provider failed, so it is reported as unavailable, not as a bad program', async () => {
  const { provider } = make(() => reply(200, { output: '', error: 'sandbox error', status: 'error', exit_code: -1, signal: null, truncated: false, time: '0', memory: '0' }));
  await assert.rejects(() => provider.execute(args), (e) => e.kind === 'unavailable');
});

test('a sparse or odd reply does not crash the adapter', async () => {
  const { provider } = make(() => reply(200, { output: null, time: 'fast', exit_code: '0' }));
  const r = await provider.execute(args);
  assert.deepEqual([r.stdout, r.stderr, r.timeSec, r.exitCode, r.status], ['', '', null, null, '']);
});

test('errors map to kinds, with Retry-After', async () => {
  const kinds = {};
  for (const [status, body, headers] of [[401, { error: 'Invalid or inactive API key' }], [404, { error: 'Invalid or inactive API key' }], [403, { error: 'wrong key type' }], [429, { error: 'slow down' }, { 'retry-after': '7' }], [429, { error: 'monthly allowance used' }], [503, { error: 'Execution queue unavailable' }, { 'retry-after': '3' }], [400, { error: 'bad time_limit' }], [500, {}]]) {
    const { provider } = make(() => reply(status, body, headers));
    try { await provider.execute(args); } catch (e) { kinds[`${status}${headers?.['retry-after'] ? 'r' : ''}`] = [e.kind, e.retryAfterSec]; }
  }
  assert.deepEqual(kinds, { 401: ['auth', null], 404: ['auth', null], 403: ['auth', null], '429r': ['rate_limited', 7], 429: ['rate_limited', null], '503r': ['unavailable', 3], 400: ['bad_request', null], 500: ['unavailable', null] });
});

test('network failure and timeout are reported without leaking the key', async () => {
  for (const [name, kind] of [['TypeError', 'unavailable'], ['TimeoutError', 'timeout']]) {
    const provider = createOnlineCompilerProvider({ apiKey: KEY, fetchFn: async () => { const e = new Error(`connect failed ${KEY}`); e.name = name; throw e; } });
    await assert.rejects(() => provider.execute(args), (e) => e instanceof ProviderError && e.kind === kind && !e.message.includes(KEY));
  }
});

test('config: provider is created only when a key is set, with safe defaults', () => {
  assert.equal(createProvider(getExecConfig({})), null);
  assert.equal(createProvider(getExecConfig({ ONLINECOMPILER_API_KEY: '   ' })), null);
  assert.equal(createProvider(getExecConfig({ EXEC_PROVIDER: 'other', ONLINECOMPILER_API_KEY: 'k' })), null);
  assert.equal(createProvider(getExecConfig({ ONLINECOMPILER_API_KEY: 'k' })).name, 'onlinecompiler');
  const c = getExecConfig({ EXEC_USER_DAILY_LIMIT: 'abc', EXEC_MEMORY_MB: '99999', EXEC_RUN_TIME_SEC: '0', ONLINECOMPILER_BASE_URL: 'https://x.test///' });
  assert.deepEqual([c.userDaily, c.globalDaily, c.burstPerMin, c.memoryMb, c.runTimeSec, c.baseUrl], [100, 3000, 6, 512, 1, 'https://x.test']);
});
