import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSwrCache } from '../src/lib/cache.js';

test('returns stored data, fresh until the ttl, then stale but still returned', () => {
  let t = 1000;
  const c = createSwrCache({ ttlMs: 100, now: () => t });
  assert.equal(c.get('a'), null);
  c.set('a', { n: 1 });
  assert.deepEqual(c.get('a'), { data: { n: 1 }, fresh: true });
  t += 99; assert.equal(c.get('a').fresh, true);
  t += 2; assert.deepEqual(c.get('a'), { data: { n: 1 }, fresh: false });
  c.set('a', { n: 2 });
  assert.deepEqual(c.get('a'), { data: { n: 2 }, fresh: true });
});

test('keeps at most `max` entries and drops the least recently used', () => {
  const c = createSwrCache({ max: 2 });
  c.set('a', 1); c.set('b', 2);
  c.get('a'); // a is now newer than b
  c.set('c', 3);
  assert.equal(c.get('b'), null);
  assert.equal(c.get('a').data, 1); assert.equal(c.get('c').data, 3);
  assert.equal(c.size, 2);
  c.clear(); assert.equal(c.size, 0);
});
