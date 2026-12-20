import { rng, int, arr } from '../lib.js';

export default {
  slug: 'subarray-sum-divisible-by-k',
  title: 'Subarrays Divisible by K',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['array', 'prefix-sum', 'modular-arithmetic', 'hash-map'],
  description: `Given an integer array \`nums\` and an integer \`k\`, return the number of **non-empty contiguous subarrays** whose sum is divisible by \`k\`.

A sum \`s\` is divisible by \`k\` when \`s % k == 0\` mathematically, so \`-6\` and \`0\` are both divisible by \`3\`. Be careful: in some languages the remainder of a negative number is negative.`,
  constraints: ['1 <= nums.length <= 3 * 10^4', '-10^4 <= nums[i] <= 10^4', '2 <= k <= 10^4'],
  signature: { name: 'countDivisibleSubarrays', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[4, 5, 0, -2, -3, 1], 5], explanation: 'Seven subarrays have a sum divisible by 5, for example [5], [0], [4,5,0,-2,-3,1] and [5,0,-2,-3].' },
    { args: [[5], 9], explanation: 'The only subarray sums to 5, which is not divisible by 9.' },
    { args: [[3, 3], 3], explanation: '[3], [3] and [3,3] all qualify.' },
  ],
  hints: [
    'A subarray sum equals the difference of two prefix sums.',
    'That difference is divisible by k exactly when the two prefix sums have the same remainder mod k.',
    'Count how many prefixes share each remainder; every pair of equal remainders is one subarray. Normalize negative remainders into 0..k-1.',
  ],
  approach: `Let r[i] = (prefix sum of the first i elements) mod k, normalized into 0..k-1 (add k when the remainder is negative). Subarray (i, j] has a sum divisible by k exactly when r[i] == r[j]. Keep a count of each remainder seen so far (with remainder 0 counted once for the empty prefix); for each new prefix, add the number of earlier prefixes with the same remainder to the answer, then record it.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(k)',
  solve([nums, k]) {
    const cnt = new Array(k).fill(0);
    cnt[0] = 1;
    let p = 0;
    let ans = 0;
    for (const x of nums) {
      p = (((p + x) % k) + k) % k;
      ans += cnt[p];
      cnt[p]++;
    }
    return ans;
  },
  brute([nums, k]) {
    let ans = 0;
    for (let i = 0; i < nums.length; i++) {
      let s = 0;
      for (let j = i; j < nums.length; j++) { s += nums[j]; if (s % k === 0) ans++; }
    }
    return ans;
  },
  hidden() {
    const r = rng(6003);
    const tests = [[[0], 2], [[1], 2], [[-1], 2], [[4, 5, 0, -2, -3, 1], 5], [[5], 9], [[3, 3], 3], [[-6, 6], 3], [[0, 0, 0], 7], [[10000, -10000, 10000], 10000], [[1, 2, 3, 4], 10]];
    for (const [n, hi, k] of [[12, 10, 3], [100, 50, 7], [800, 10000, 2], [3000, 10000, 9999], [4000, 5, 5], [4000, 10000, 100]]) tests.push([arr(r, n, -hi, hi), k]);
    return tests;
  },
};
