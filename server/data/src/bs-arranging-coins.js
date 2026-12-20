import { rng, int } from '../lib.js';

export default {
  slug: 'arranging-coins',
  title: 'Arranging Coins in a Staircase',
  topic: 'binary-search',
  difficulty: 'easy',
  tags: ['binary-search', 'math'],
  description: `You have \`n\` coins and want to build a staircase where row \`k\` has exactly \`k\` coins. The last row may be incomplete. Return the number of **complete rows** you can build.`,
  constraints: ['1 <= n <= 2^31 - 1'],
  signature: { name: 'arrangeCoins', params: [{ name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [5], explanation: 'Rows of 1, 2 use 3 coins; the third row needs 3 but only 2 remain, so 2 rows are complete.' },
    { args: [8], explanation: 'Rows of 1, 2, 3 use 6 coins; the fourth needs 4 but only 2 remain: 3 rows.' },
    { args: [1], explanation: 'One coin fills row 1.' },
  ],
  hints: [
    'k complete rows need k * (k + 1) / 2 coins.',
    'Find the largest k with k * (k + 1) / 2 <= n.',
    'That quantity grows with k, so binary search on k between 1 and n (watch for overflow).',
  ],
  approach: `The coins used by k rows is k(k+1)/2, which is increasing in k. Binary search the largest k in [1, n] whose cost is at most n. Use a 64-bit type (or floats in JavaScript/Python integers) for the product so n near 2^31 does not overflow.`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
  solve([n]) {
    let lo = 1;
    let hi = Math.min(n, 70000);
    while (lo < hi) {
      const mid = Math.floor((lo + hi + 1) / 2);
      if ((mid * (mid + 1)) / 2 <= n) lo = mid; else hi = mid - 1;
    }
    return lo;
  },
  brute([n]) { let k = 0; let used = 0; while (used + k + 1 <= n) { k++; used += k; } return k; },
  hidden() {
    const r = rng(7201);
    const tests = [[5], [8], [1], [2], [3], [6], [10], [2147483647], [2147483646], [1000000], [2146976775], [2146976774]];
    for (let i = 0; i < 6; i++) tests.push([int(r, 1, 2147483647)]);
    return tests;
  },
};
