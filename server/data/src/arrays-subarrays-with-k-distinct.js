import { rng, arr } from '../lib.js';

export default {
  slug: 'subarrays-with-k-distinct',
  title: 'Subarrays With Exactly K Distinct Values',
  topic: 'arrays-hashing',
  difficulty: 'hard',
  tags: ['sliding-window', 'hash-map', 'counting'],
  description: `Given an integer array \`nums\` and an integer \`k\`, return the number of **contiguous subarrays** that contain **exactly \`k\` different integers**. Subarrays are counted by position, so equal subarrays at different positions count separately.`,
  constraints: ['1 <= nums.length <= 3000', '1 <= nums[i], k <= nums.length'],
  signature: { name: 'subarraysWithKDistinct', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 1, 2, 3], 2], explanation: 'Seven subarrays have exactly 2 distinct values, such as [1,2], [2,1], [1,2,1] and [2,3].' },
    { args: [[1, 2, 1, 3, 4], 3], explanation: 'Only [1,2,1,3], [2,1,3] and [1,3,4] have exactly 3 distinct values.' },
    { args: [[1], 1], explanation: 'The single subarray has one distinct value.' },
  ],
  hints: [
    'A window with at most k distinct values is easy to count with two pointers.',
    'Subarrays with exactly k distinct values = (subarrays with at most k) minus (subarrays with at most k - 1).',
    'For a window ending at right, the number of valid starting points is right - left + 1.',
  ],
  approach: `Define atMost(k): slide a window with a frequency map; for each right end, shrink from the left while the window holds more than k distinct values, then add right - left + 1 (all subarrays ending at right that start inside the window). The answer is atMost(k) - atMost(k - 1).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums, k]) {
    const atMost = (K) => {
      if (K === 0) return 0;
      const f = new Map();
      let left = 0;
      let res = 0;
      for (let right = 0; right < nums.length; right++) {
        f.set(nums[right], (f.get(nums[right]) || 0) + 1);
        while (f.size > K) {
          const v = nums[left++];
          f.set(v, f.get(v) - 1);
          if (f.get(v) === 0) f.delete(v);
        }
        res += right - left + 1;
      }
      return res;
    };
    return atMost(k) - atMost(k - 1);
  },
  brute([nums, k]) {
    let cnt = 0;
    for (let i = 0; i < nums.length; i++) {
      const s = new Set();
      for (let j = i; j < nums.length; j++) { s.add(nums[j]); if (s.size === k) cnt++; else if (s.size > k) break; }
    }
    return cnt;
  },
  hidden() {
    const r = rng(7007);
    const tests = [[[1, 2, 1, 2, 3], 2], [[1, 2, 1, 3, 4], 3], [[1], 1], [[1, 1, 1], 1], [[1, 2, 3], 3], [[1, 2, 3], 1], [[2, 1, 1, 1, 2], 1], [[1, 2], 2]];
    for (const [n, hi, k] of [[10, 3, 2], [100, 5, 3], [500, 20, 5], [3000, 10, 4], [3000, 100, 20], [3000, 3000, 1], [3000, 2, 2], [3000, 1, 1], [3000, 50, 50]]) tests.push([arr(r, n, 1, Math.min(hi, n)), Math.min(k, n)]);
    return tests;
  },
};
