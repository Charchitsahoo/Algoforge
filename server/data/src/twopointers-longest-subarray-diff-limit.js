import { rng, int, arr } from '../lib.js';

export default {
  slug: 'longest-subarray-diff-limit',
  title: 'Longest Calm Stretch',
  topic: 'two-pointers-sliding-window',
  difficulty: 'hard',
  tags: ['sliding-window', 'monotonic-deque'],
  description: `Given an integer array \`nums\` and an integer \`limit\`, return the **length of the longest contiguous subarray** in which the **absolute difference between any two elements is at most \`limit\`**. Equivalently, the maximum minus the minimum in the subarray must be at most \`limit\`.`,
  constraints: ['1 <= nums.length <= 5000', '1 <= nums[i] <= 10^9', '0 <= limit <= 10^9'],
  signature: { name: 'longestSubarray', params: [{ name: 'nums', type: 'int[]' }, { name: 'limit', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[8, 2, 4, 7], 4], explanation: '[2, 4] and [4, 7] work; adding a third element breaks the limit.' },
    { args: [[10, 1, 2, 4, 7, 2], 5], explanation: 'The subarray [2, 4, 7, 2] has max 7 and min 2, difference 5.' },
    { args: [[4, 2, 2, 2, 4, 4, 2, 2], 0], explanation: 'With limit 0 all elements must be equal; the run 2, 2, 2 has length 3.' },
  ],
  hints: [
    'Use a sliding window [left, right]. You need to know the window\'s maximum and minimum quickly.',
    'Maintain two monotonic deques: one with decreasing values (front = maximum) and one with increasing values (front = minimum).',
    'When max - min exceeds limit, advance left (and drop deque fronts that fall out of the window) until the window is valid again.',
  ],
  approach: `Sliding window with two monotonic deques of indices. For each new right index, pop from the back of the max-deque while the back value is <= nums[right], and from the back of the min-deque while the back value is >= nums[right], then push right onto both. While nums[maxDeque.front] - nums[minDeque.front] > limit, increment left and pop any deque front whose index is less than left. After fixing, update the answer with right - left + 1. Every index enters and leaves each deque once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums, limit]) {
    const maxD = [];
    const minD = [];
    let mh = 0;
    let nh = 0;
    let left = 0;
    let best = 0;
    for (let right = 0; right < nums.length; right++) {
      while (maxD.length > mh && nums[maxD[maxD.length - 1]] <= nums[right]) maxD.pop();
      maxD.push(right);
      while (minD.length > nh && nums[minD[minD.length - 1]] >= nums[right]) minD.pop();
      minD.push(right);
      while (nums[maxD[mh]] - nums[minD[nh]] > limit) {
        left++;
        if (maxD[mh] < left) mh++;
        if (minD[nh] < left) nh++;
      }
      best = Math.max(best, right - left + 1);
    }
    return best;
  },
  brute([nums, limit]) {
    let best = 0;
    for (let i = 0; i < nums.length; i++) {
      let lo = nums[i];
      let hi = nums[i];
      for (let j = i; j < nums.length; j++) {
        if (nums[j] < lo) lo = nums[j];
        if (nums[j] > hi) hi = nums[j];
        if (hi - lo > limit) break;
        if (j - i + 1 > best) best = j - i + 1;
      }
    }
    return best;
  },
  hidden() {
    const r = rng(6512);
    const tests = [[[8, 2, 4, 7], 4], [[10, 1, 2, 4, 7, 2], 5], [[4, 2, 2, 2, 4, 4, 2, 2], 0], [[1], 0], [[1, 1000000000], 999999999], [[1, 1000000000], 999999998], [[5, 5, 5, 5], 0], [[1, 2, 3, 4, 5], 1], [[5, 4, 3, 2, 1], 2]];
    for (const [n, hi, limit] of [[10, 10, 3], [100, 100, 10], [500, 1000, 50], [2000, 1000000000, 100000000], [5000, 1000, 20], [5000, 1000000000, 1000000000], [5000, 1000000000, 0], [5000, 5, 1], [5000, 1000, 500]]) tests.push([arr(r, n, 1, hi), limit]);
    tests.push([Array.from({ length: 5000 }, (_, i) => 1 + (i % 7)), 3]);
    return tests;
  },
};
