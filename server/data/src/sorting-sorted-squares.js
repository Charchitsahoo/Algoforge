import { rng, arr } from '../lib.js';

export default {
  slug: 'sorted-squares',
  title: 'Sorted Squares',
  topic: 'sorting',
  difficulty: 'easy',
  tags: ['sorting', 'two-pointers', 'array'],
  description: `Given an integer array \`nums\` sorted in non-decreasing order, return an array of the **squares** of each number, also sorted in non-decreasing order.

Sorting the squares works, but try to do it in O(n) by using the fact that \`nums\` is already sorted.`,
  constraints: ['1 <= nums.length <= 3000', '-10^4 <= nums[i] <= 10^4', 'nums is sorted in non-decreasing order.'],
  signature: { name: 'sortedSquares', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[-4, -1, 0, 3, 10]], explanation: 'Squares are [16, 1, 0, 9, 100]; sorted that is [0, 1, 9, 16, 100].' },
    { args: [[-7, -3, 2, 3, 11]], explanation: 'Squares: [49, 9, 4, 9, 121] sorted: [4, 9, 9, 49, 121].' },
    { args: [[1, 2, 3]], explanation: 'Already non-negative, so the squares are already in order.' },
  ],
  hints: [
    'The largest square comes from one of the two ends of the array: the most negative or the most positive number.',
    'Use two pointers, one at each end, and compare their absolute values.',
    'Fill the result array from the back: write the larger square, then move that pointer inward.',
  ],
  approach: `Place a pointer at each end. The element with the larger absolute value has the larger square, so write its square into the last unfilled slot of the result and move that pointer one step inward. Repeat until the pointers cross. Each element is handled once, so no sort is needed.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const out = new Array(nums.length);
    let l = 0;
    let r = nums.length - 1;
    for (let k = nums.length - 1; k >= 0; k--) {
      if (Math.abs(nums[l]) > Math.abs(nums[r])) { out[k] = nums[l] * nums[l]; l++; } else { out[k] = nums[r] * nums[r]; r--; }
    }
    return out;
  },
  brute([nums]) { return nums.map((x) => x * x).sort((p, q) => p - q); },
  hidden() {
    const r = rng(2401);
    const s = (n, lo, hi) => arr(r, n, lo, hi).sort((p, q) => p - q);
    const tests = [[[0]], [[-1]], [[5]], [[-3, 3]], [[-4, -1, 0, 3, 10]], [[-7, -3, 2, 3, 11]], [[1, 2, 3]], [[-3, -2, -1]], [[0, 0, 0]], [[-10000, 10000]], [[-1, 0, 1]]];
    for (const [n, lo, hi] of [[10, -20, 20], [100, -10000, 10000], [1000, -10000, 0], [2000, 0, 10000], [3000, -10000, 10000]]) tests.push([s(n, lo, hi)]);
    return tests;
  },
};
