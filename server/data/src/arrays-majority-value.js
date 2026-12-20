import { rng, int, arr, shuffle } from '../lib.js';

export default {
  slug: 'majority-value',
  title: 'Majority Value',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'counting', 'voting'],
  description: `Given an integer array \`nums\`, return the value that appears **more than** \`nums.length / 2\` times. The input is guaranteed to contain such a value.`,
  constraints: ['1 <= nums.length <= 5 * 10^4', '-10^9 <= nums[i] <= 10^9', 'A value that appears more than half of the time always exists.'],
  signature: { name: 'findMajority', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 2, 3]], explanation: 'The value 3 appears twice out of three elements, which is more than half.' },
    { args: [[7, 7, 5, 7, 5, 7, 7]], explanation: 'The value 7 appears five times out of seven.' },
    { args: [[-4]], explanation: 'A single element is its own majority.' },
  ],
  hints: [
    'Counting each value in a hash map works. Can you do it with only a couple of variables?',
    'Keep a candidate and a counter. Matching values raise the counter, different values lower it, and a counter of zero means you pick a new candidate.',
    'A true majority outnumbers everything else combined, so it can never be fully cancelled out.',
  ],
  approach: `Boyer-Moore voting: keep one candidate and a count. For each element, if the count is zero take the element as the new candidate; then add one if the element equals the candidate, otherwise subtract one. Pairs of different values cancel each other, and because the majority appears more than half the time, it is the candidate that remains. A hash-map count gives the same answer with O(n) extra space.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let cand = 0;
    let cnt = 0;
    for (const x of nums) {
      if (cnt === 0) cand = x;
      cnt += x === cand ? 1 : -1;
    }
    return cand;
  },
  brute([nums]) {
    const m = new Map();
    for (const x of nums) m.set(x, (m.get(x) || 0) + 1);
    for (const [v, c] of m) if (c * 2 > nums.length) return v;
    return undefined;
  },
  hidden() {
    const r = rng(5001);
    const tests = [[[1]], [[2, 2]], [[1, 1, 2]], [[2, 1, 1]], [[1, 2, 1]], [[-1000000000, -1000000000, 1000000000]], [[5, 5, 5, 5]], [[1, 2, 3, 3, 3]], [[3, 3, 3, 1, 2]], [[0, 1, 0, 1, 0]]];
    for (const n of [9, 50, 501, 2000, 8000]) {
      const m = int(r, -1000000000, 1000000000);
      const need = Math.floor(n / 2) + 1;
      const a = Array.from({ length: need }, () => m);
      while (a.length < n) a.push(int(r, -5, 5));
      tests.push([shuffle(r, a)]);
    }
    tests.push([shuffle(r, [...Array(1001).fill(7), ...arr(r, 1000, 8, 9)])]);
    return tests;
  },
};
