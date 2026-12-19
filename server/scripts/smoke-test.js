// End-to-end check of the backend against YOUR real MongoDB, using your server/.env.
//   npm run smoke
// Production-mode check (PowerShell):  $env:NODE_ENV="production"; npm run smoke
//
// It creates ONE temporary test user (smoketest-<timestamp>@algoforge.invalid) and deletes it at the end.
// It never prints secrets. Exit code 0 = all checks passed, 1 = something failed.
import { createApp } from '../src/app.js';
import { connectDB, pingDB, disconnectDB } from '../src/config/db.js';
import { getAllowedOrigins } from '../src/middleware/origin.js';
import { getSameSite } from '../src/utils/token.js';
import { User } from '../src/models/User.js';

const isProd = process.env.NODE_ENV === 'production';
let failed = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failed++;
  console.log(`${ok ? '  PASS' : '  FAIL'}  ${name}${extra ? '  ' + extra : ''}`);
};

for (const k of ['MONGODB_URI', 'JWT_SECRET']) {
  if (!process.env[k]) {
    console.error(`Missing ${k}. Create server/.env from .env.example first.`);
    process.exit(1);
  }
}
if (/[<>]/.test(process.env.MONGODB_URI) || /xxxxx|your-cluster|<cluster>/i.test(process.env.MONGODB_URI)) {
  console.error('MONGODB_URI still contains a <placeholder>. Put your real Atlas values in server/.env.');
  process.exit(1);
}

const email = `smoketest-${Date.now()}@algoforge.invalid`;
const password = 'Smoke1234Test';
let server;

try {
  console.log(`Mode: ${isProd ? 'production' : 'development'}\n`);

  console.log('1. MongoDB');
  try {
    await connectDB();
    check('connected to Atlas', true);
  } catch (err) {
    check('connected to Atlas', false, err.message);
    if (/ENOTFOUND/.test(err.message)) {
      console.log('\n  Hint: that cluster hostname does not exist. Copy the real connection string from');
      console.log('        Atlas > your cluster > Connect > Drivers (the host looks like cluster0.ab1cd.mongodb.net).');
    } else {
      console.log('\n  Hints: wrong password? special characters in it must be URL-encoded.');
      console.log('         Atlas > Network Access must allow your IP (or 0.0.0.0/0).');
    }
    throw new Error('cannot continue without a database');
  }
  const ms = await pingDB();
  check('ping', true, `${ms} ms` + (ms > 150 ? ' (slow: is the cluster far from you? Mumbai is best from India)' : ''));

  const origins = getAllowedOrigins();
  const origin = origins[0];
  server = createApp().listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const jsonPost = (path, body, hdr = {}) =>
    fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', origin, ...hdr }, body: JSON.stringify(body) });

  console.log('\n2. Health endpoints');
  let r = await fetch(base + '/health');
  const h = await r.json();
  check('/health returns 200 and db=connected', r.status === 200 && h.db === 'connected', JSON.stringify(h));
  r = await fetch(base + '/api/health');
  check('/api/health pings MongoDB', r.status === 200);

  console.log('\n3. CORS (allowed: ' + origins.join(', ') + ')');
  r = await fetch(base + '/api/auth/login', {
    method: 'OPTIONS',
    headers: { origin, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' },
  });
  check('preflight allowed for your frontend', r.headers.get('access-control-allow-origin') === origin && r.headers.get('access-control-allow-credentials') === 'true');
  r = await fetch(base + '/api/auth/login', { method: 'OPTIONS', headers: { origin: 'https://evil.example', 'access-control-request-method': 'POST' } });
  check('preflight blocked for unknown origin', !r.headers.get('access-control-allow-origin'));
  r = await jsonPost('/api/auth/login', { email, password }, { origin: 'https://evil.example' });
  check('POST from unknown origin rejected (403)', r.status === 403);

  console.log('\n4. Authentication');
  r = await jsonPost('/api/auth/register', { name: 'Smoke Test', email, password });
  const setCookie = r.headers.get('set-cookie') || '';
  check('register', r.status === 201);
  const expectSameSite = `SameSite=${getSameSite().replace(/^./, (c) => c.toUpperCase())}`;
  check('cookie is HttpOnly', /HttpOnly/i.test(setCookie));
  check(`cookie has ${expectSameSite}`, setCookie.includes(expectSameSite));
  check('cookie is Secure ' + (isProd || getSameSite() === 'none' ? '(required)' : '(not required in dev)'),
    isProd || getSameSite() === 'none' ? /Secure/i.test(setCookie) : true);
  const cookie = setCookie.split(';')[0];

  r = await jsonPost('/api/auth/register', { name: 'Smoke Test', email, password });
  check('duplicate email rejected (409)', r.status === 409);
  r = await fetch(base + '/api/auth/me', { headers: { cookie, origin } });
  check('/me with session cookie', r.status === 200);
  r = await fetch(base + '/api/auth/me');
  check('/me without cookie is 401', r.status === 401);
  r = await jsonPost('/api/auth/login', { email, password: 'WrongPass999' });
  check('wrong password rejected (401)', r.status === 401);
  r = await jsonPost('/api/auth/login', { email, password });
  check('login with correct password', r.status === 200);
  r = await jsonPost('/api/auth/logout', {});
  check('logout clears cookie', r.status === 200 && /Expires=Thu, 01 Jan 1970/.test(r.headers.get('set-cookie') || ''));
  r = await jsonPost('/api/auth/google', { credential: 'not-a-real-google-token-xxxxxxxx' });
  check('fake Google token rejected', r.status === 401 || (r.status === 500 && !process.env.GOOGLE_CLIENT_ID),
    process.env.GOOGLE_CLIENT_ID ? '' : '(GOOGLE_CLIENT_ID not set: Google sign-in disabled)');
} catch (err) {
  failed++;
  console.error('\nStopped:', err.message);
} finally {
  try {
    const res = await User.deleteOne({ email });
    if (res.deletedCount) console.log('\nCleaned up the temporary test user.');
  } catch { /* nothing to clean */ }
  server?.close();
  await disconnectDB().catch(() => {});
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
