import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activityLevel, toWeeks, timeAgo, verdictLabel } from '../src/lib/dashboard.js';

test('activityLevel buckets counts', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 6, 7, 50].map(activityLevel), [0, 1, 2, 2, 3, 3, 4, 4]);
});

test('toWeeks pads the first week and groups by seven', () => {
  const days = Array.from({ length: 84 }, (_, i) => ({ date: `d${i}`, count: 0, dow: (i + 3) % 7 })); // starts on Wednesday
  const weeks = toWeeks(days);
  assert.equal(weeks[0].filter((c) => c === null).length, 3);
  assert.equal(weeks.flat().filter(Boolean).length, 84);
  assert.ok(weeks.slice(0, -1).every((w) => w.length === 7));
  assert.deepEqual(toWeeks([]), []);
});

test('timeAgo', () => {
  const now = Date.parse('2026-12-20T12:00:00Z');
  const ago = (ms) => new Date(now - ms).toISOString();
  assert.equal(timeAgo(ago(10e3), now), 'just now');
  assert.equal(timeAgo(ago(5 * 60e3), now), '5 min ago');
  assert.equal(timeAgo(ago(3 * 3600e3), now), '3 h ago');
  assert.equal(timeAgo(ago(30 * 3600e3), now), 'yesterday');
  assert.equal(timeAgo(ago(4 * 86400e3), now), '4 days ago');
  assert.equal(timeAgo('nope', now), '');
});

test('verdictLabel', () => {
  assert.equal(verdictLabel('wrong_answer'), 'Wrong answer');
  assert.equal(verdictLabel('some_new_thing'), 'some new thing');
});
