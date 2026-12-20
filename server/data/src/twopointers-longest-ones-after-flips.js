import { rng, arr } from '../lib.js';

export default {
  slug: 'longest-ones-after-flips',
  title: 'Longest Run of Ones After Flips',
  topic: 'two-pointers-sliding-window',
  difficulty: 'medium',
  tags: ['sliding-window', 'array'],
  description: `You are given a binary array \`nums\` (every value is 0 or 1) and an integer \`k\`.

You may flip at most \`k\` zeros into ones. Return the length of the longest contiguous subarray that consists only of ones after your flips.`,
  constraints: ['1 <= nums.length <= 10^5', 'nums[i] is 0 or 1', '0 <= k <= nums.length'],
  signature: { name: 'longestOnesAfterFlips', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2], explanation: 'Flip the zeros at indices 5 and 10. Indices 5 through 10 are then all ones, a run of length 6.' },
    { args: [[0, 0, 1, 1], 0], explanation: 'With no flips allowed, the longest run of ones is 2.' },
  ],
  hints: [
    'Instead of flipping, ask: what is the longest subarray that contains at most k zeros?',
    'Use a window with a count of zeros inside it. Grow it to the right one element at a time.',
    'If the zero count goes above k, move the left edge right until the window is valid again.',
  ],
  approach: `A window is valid when it holds at most \`k\` zeros, because those zeros can all be flipped. Expand \`right\` one step at a time and add 1 to \`zeros\` whenever \`nums[right]\` is 0. While \`zeros > k\`, advance \`left\` and subtract any zero that leaves. The window is valid after that, so update the best length with \`right - left + 1\`. Both pointers only move forward, so the total work is O(n).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums, k]) {
    let left = 0, zeros = 0, best = 0;
    for (let right = 0; right < nums.length; right++) {
      if (nums[right] === 0) zeros++;
      while (zeros > k) { if (nums[left] === 0) zeros--; left++; }
      best = Math.max(best, right - left + 1);
    }
    return best;
  },
  brute([nums, k]) {
    let best = 0;
    for (let i = 0; i < nums.length; i++) {
      let zeros = 0;
      for (let j = i; j < nums.length; j++) {
        if (nums[j] === 0) zeros++;
        if (zeros > k) break;
        best = Math.max(best, j - i + 1);
      }
    }
    return best;
  },
  hidden() {
    const r = rng(1212);
    const tests = [
      [[0], 0], [[0], 1], [[1], 0], [[1, 1, 1], 0], [[0, 0, 0], 0], [[0, 0, 0], 2], [[0, 0, 0], 3], [[1, 0, 1, 0, 1], 1],
      [[1, 0, 1, 0, 1], 2], [[0, 1, 0, 1, 0, 1, 0], 3], [[1, 1, 0, 0, 1, 1, 1, 0, 1], 1],
    ];
    for (const [n, k] of [[12, 2], [40, 3], [300, 5], [3000, 40], [3000, 0], [3000, 3000]]) tests.push([arr(r, n, 0, 1), k]);
    return tests;
  },
};
