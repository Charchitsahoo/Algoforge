import { rng, int, arr } from '../lib.js';

export default {
  slug: 'count-subarrays-with-sum',
  title: 'Count Subarrays With a Given Sum',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['array', 'prefix-sum', 'hash-map'],
  description: `Given an integer array \`nums\` and an integer \`k\`, return the number of **contiguous, non-empty subarrays** whose elements add up to exactly \`k\`.

Subarrays are counted by position, so two different position ranges with the same values count separately. The array may contain negative numbers and zeros.`,
  constraints: ['1 <= nums.length <= 2 * 10^4', '-1000 <= nums[i] <= 1000', '-10^7 <= k <= 10^7'],
  signature: { name: 'countSubarraysWithSum', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 1, 1], 2], explanation: 'The ranges [0..1] and [1..2] both add up to 2.' },
    { args: [[1, -1, 0], 0], explanation: 'The subarrays [1,-1], [0] and [1,-1,0] all sum to 0.' },
    { args: [[3], 5], explanation: 'The only subarray sums to 3, not 5.' },
  ],
  hints: [
    'Trying every start and end gives O(n^2). With 20,000 elements you want something faster.',
    'Let prefix[i] be the sum of the first i elements. A subarray (i, j] sums to k exactly when prefix[j] - prefix[i] = k.',
    'While scanning, keep a hash map of how many times each prefix sum has occurred, and add the count of (current prefix - k).',
  ],
  approach: `Scan from left to right while tracking the running prefix sum. Before processing, the map holds one occurrence of prefix sum 0. At each element, update the prefix, add map[prefix - k] to the answer (each earlier prefix with that value starts a subarray that ends here and sums to k), then record the current prefix in the map. Negative numbers make a sliding window unsafe, which is why prefix sums with a hash map are used.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums, k]) {
    const m = new Map([[0, 1]]);
    let p = 0;
    let ans = 0;
    for (const x of nums) {
      p += x;
      ans += m.get(p - k) || 0;
      m.set(p, (m.get(p) || 0) + 1);
    }
    return ans;
  },
  brute([nums, k]) {
    let ans = 0;
    for (let i = 0; i < nums.length; i++) {
      let s = 0;
      for (let j = i; j < nums.length; j++) { s += nums[j]; if (s === k) ans++; }
    }
    return ans;
  },
  hidden() {
    const r = rng(5003);
    const tests = [[[1], 1], [[1], 0], [[0], 0], [[0, 0, 0], 0], [[0, 0, 0, 0], 0], [[1, 2, 3], 3], [[-1, -1, 1], 0], [[1000, -1000, 1000], 1000], [[5, -5, 5, -5], 0], [[2, 2, 2, 2], 4]];
    for (const [n, lo, hi] of [[12, -3, 3], [60, -5, 5], [400, -10, 10], [3000, -3, 3], [5000, 0, 2], [5000, -1000, 1000]]) {
      const a = arr(r, n, lo, hi);
      tests.push([a, int(r, -5, 8)]);
      tests.push([a, a[int(r, 0, n - 1)] + a[int(r, 0, n - 1)]]);
    }
    tests.push([Array(2500).fill(0), 0]);
    tests.push([Array(3000).fill(1), 1500]);
    return tests;
  },
};
