import { rng, int, arr } from '../lib.js';

export default {
  slug: 'longest-increasing-length',
  title: 'Longest Increasing Subsequence',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dynamic-programming', 'binary-search', 'subsequence'],
  description: `Given an integer array \`nums\`, return the length of the longest **strictly increasing subsequence**.

A subsequence keeps the relative order of the chosen elements but may skip elements in between. For example, \`[3, 6, 7]\` is a subsequence of \`[3, 1, 6, 2, 7]\`.`,
  constraints: ['0 <= nums.length <= 2500', '-10^4 <= nums[i] <= 10^4'],
  signature: { name: 'lengthOfLis', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[10, 9, 2, 5, 3, 7, 101, 18]], explanation: 'One longest subsequence is [2, 3, 7, 18], of length 4.' },
    { args: [[0, 1, 0, 3, 2, 3]], explanation: 'The subsequence [0, 1, 2, 3] has length 4.' },
    { args: [[7, 7, 7, 7]], explanation: 'The values must strictly increase, so only one element can be chosen.' },
  ],
  hints: [
    'Let dp[i] be the length of the longest increasing subsequence that ends exactly at index i.',
    'dp[i] = 1 + max(dp[j]) over all j < i with nums[j] < nums[i]. This gives an O(n^2) solution.',
    'For O(n log n), keep an array "tails" where tails[len] is the smallest possible last value of an increasing subsequence of that length, and binary search for where each number belongs.',
  ],
  approach: `Patience-sorting style. Keep an array tails, sorted ascending, where tails[k] is the smallest tail value among all increasing subsequences of length k + 1 seen so far. For each number x, binary search for the first position in tails whose value is greater than or equal to x; replace that entry with x, or append x when it is larger than all entries. The final size of tails is the answer. (The O(n^2) dynamic program is also accepted for these limits.)`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const tails = [];
    for (const x of nums) {
      let lo = 0;
      let hi = tails.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
      tails[lo] = x;
    }
    return tails.length;
  },
  brute([nums]) {
    const n = nums.length;
    const dp = new Array(n).fill(1);
    let best = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < i; j++) if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
      best = Math.max(best, dp[i]);
    }
    return best;
  },
  hidden() {
    const r = rng(5049);
    const tests = [[[]], [[5]], [[1, 2]], [[2, 1]], [[7, 7, 7, 7]], [[1, 2, 3, 4, 5]], [[5, 4, 3, 2, 1]], [[10, 9, 2, 5, 3, 7, 101, 18]], [[0, 1, 0, 3, 2, 3]], [[4, 10, 4, 3, 8, 9]], [[-10000, 10000, -9999, 9999]], [[3, 1, 2, 1, 2, 3]]];
    for (const [n, lo, hi] of [[12, 0, 20], [80, -100, 100], [500, -10000, 10000], [1500, 0, 50], [2500, -10000, 10000], [2500, 0, 3]]) tests.push([arr(r, n, lo, hi)]);
    tests.push([Array.from({ length: 2000 }, (_, i) => i * 3 - 5000)]);
    tests.push([Array.from({ length: 2000 }, (_, i) => (i % 2 ? i : -i))]);
    return tests;
  },
};
