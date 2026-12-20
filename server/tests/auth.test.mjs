import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAuthHandlers } from '../src/controllers/auth.js';

process.env.JWT_SECRET = 'x'.repeat(40);

// Minimal stand-in for the User model: only what the handlers call.
function makeUsers(seed = []) {
  const docs = seed.map((d, i) => ({ _id: `id${i}`, providers: [], ...d }));
  const wrap = (d) => d && Object.assign(d, {
    providers: Object.assign([...(d.providers || [])], {
      addToSet(v) { if (!this.includes(v)) this.push(v); },
      pull(v) { const i = this.indexOf(v); if (i >= 0) this.splice(i, 1); },
    }),
    toPublic() { return { id: d._id, email: d.email }; },
    async save() {},
  });
  const q = (d) => ({ select: async () => wrap(d), then: (r) => r(wrap(d)) });
  return {
    docs,
    findOne(filter) {
      const d = docs.find((x) => (filter.email && x.email === filter.email) || (filter.$or && filter.$or.some((c) => (c.googleId && x.googleId === c.googleId) || (c.email && x.email === c.email))));
      return q(d);
    },
    async exists(f) { const d = docs.find((x) => x._id === f._id); return d?.passwordHash ? { _id: d._id } : null; },
    async updateOne(f, u) { const d = docs.find((x) => x._id === f._id); if (u.$unset?.passwordHash) delete d.passwordHash; if (u.$pull) { const i = d.providers.indexOf(u.$pull.providers); if (i >= 0) d.providers.splice(i, 1); } },
    async create(data) { const d = { _id: `id${docs.length}`, ...data }; docs.push(d); return wrap(d); },
  };
}
const res = () => { const r = { cookies: [], body: null, code: 200 }; r.cookie = (...a) => r.cookies.push(a); r.status = (c) => { r.code = c; return r; }; r.json = (b) => { r.body = b; return r; }; return r; };
const google = (payload) => async () => payload;

test('register refuses to add a password to a Google-only account', async () => {
  const User = makeUsers([{ email: 'a@x.com', googleId: 'g1', providers: ['google'] }]);
  const { register } = createAuthHandlers({ User, verifyGoogle: google({}) });
  await assert.rejects(register({ body: { name: 'Eve', email: 'a@x.com', password: 'hunter22x' } }, res()), (e) => e.status === 409 && /Google/.test(e.message));
  assert.equal(User.docs[0].passwordHash, undefined);
});

test('register still refuses an email that already has a password', async () => {
  const User = makeUsers([{ email: 'a@x.com', passwordHash: 'h', providers: ['password'] }]);
  const { register } = createAuthHandlers({ User, verifyGoogle: google({}) });
  await assert.rejects(register({ body: { name: 'Eve', email: 'a@x.com', password: 'hunter22x' } }, res()), (e) => e.status === 409);
});

test('Google sign-in removes a pre-registered password when it links the account', async () => {
  process.env.GOOGLE_CLIENT_ID = 'cid';
  const User = makeUsers([{ email: 'v@x.com', passwordHash: 'attacker-hash', providers: ['password'] }]);
  const { googleLogin } = createAuthHandlers({ User, verifyGoogle: google({ email: 'v@x.com', email_verified: true, sub: 'gv', name: 'Victim' }) });
  const r = res();
  await googleLogin({ body: { credential: 'c'.repeat(30) } }, r);
  assert.equal(r.code, 200);
  assert.equal(User.docs[0].passwordHash, undefined);
  assert.equal(User.docs[0].googleId, 'gv');
  assert.deepEqual([...User.docs[0].providers], ['google']);
});

test('Google sign-in rejects an unverified email', async () => {
  process.env.GOOGLE_CLIENT_ID = 'cid';
  const User = makeUsers();
  const { googleLogin } = createAuthHandlers({ User, verifyGoogle: google({ email: 'n@x.com', email_verified: false, sub: 's' }) });
  await assert.rejects(googleLogin({ body: { credential: 'c'.repeat(30) } }, res()), (e) => e.status === 401);
});

test('a new Google user is created with no password', async () => {
  process.env.GOOGLE_CLIENT_ID = 'cid';
  const User = makeUsers();
  const { googleLogin } = createAuthHandlers({ User, verifyGoogle: google({ email: 'new@x.com', email_verified: true, sub: 'gn', name: 'New' }) });
  const r = res();
  await googleLogin({ body: { credential: 'c'.repeat(30) } }, r);
  assert.equal(r.code, 201);
  assert.equal(User.docs[0].passwordHash, undefined);
});
