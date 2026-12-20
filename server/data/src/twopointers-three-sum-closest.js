import { rng, arr } from '../lib.js';

export default {
  slug: 'three-sum-closest',
  title: 'Three Sum Closest',
  topic: 'two-pointers-sliding-window',
  difficulty: 'medium',
  tags: ['two-pointers', 'sorting', 'array'],
  description: `Given an integer array \`nums\` and an integer \`target\`, choose **three different indices** so that the sum of their values is as close to \`target\` as possible. Return that **sum**. If two sums are equally close, return the smaller one.`,
  constraints: ['3 <= nums.length <= 500', '-1000 <= nums[i] <= 1000', '-10^4 <= target <= 10^4'],
  signature: { name: 'threeSumClosest', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[-1, 2, 1, -4], 1], explanation: '-1 + 2 + 1 = 2 is the sum closest to 1.' },
    { args: [[0, 0, 0], 1], explanation: 'The only triple sums to 0.' },
    { args: [[1, 1, 1, 0], -100], explanation: 'The smallest possible sum 0 + 1 + 1 = 2 is closest.' },
  ],
  hints: [
    'Sort the array, then fix the first element.',
    'Use two pointers on the rest and move them according to whether the sum is below or above the target.',
    'Track the best sum by absolute difference (and by value when tied).',
  ],
  approach: `Sort nums. For each index i, set lo = i + 1 and hi = n - 1. Compute s = nums[i] + nums[lo] + nums[hi]. Update the best answer if |s - target| is smaller (or equal with a smaller s). If s < target move lo up, if s > target move hi down, if s == target return it. Total O(n^2).`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(1) extra',
  solve([nums, target]) {
    const a = [...nums].sort((x, y) => x - y);
    let best = a[0] + a[1] + a[2];
    const better = (s) => Math.abs(s - target) < Math.abs(best - target) || (Math.abs(s - target) === Math.abs(best - target) && s < best);
    for (let i = 0; i < a.length - 2; i++) {
      let lo = i + 1; let hi = a.length - 1;
      while (lo < hi) {
        const s = a[i] + a[lo] + a[hi];
        if (better(s)) best = s;
        if (s < target) lo++; else if (s > target) hi--; else return s;
      }
    }
    return best;
  },
  brute([nums, target]) {
    let best = null;
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) for (let k = j + 1; k < nums.length; k++) {
      const s = nums[i] + nums[j] + nums[k];
      if (best === null || Math.abs(s - target) < Math.abs(best - target) || (Math.abs(s - target) === Math.abs(best - target) && s < best)) best = s;
    }
    return best;
  },
  hidden() {
    const r = rng(7702);
    const tests = [[[-1, 2, 1, -4], 1], [[0, 0, 0], 1], [[1, 1, 1, 0], -100], [[1, 2, 3], 6], [[-1, -2, -3], 0], [[1, 1, -1, -1, 3], -1], [[0, 2, 1, -3], 1]];
    for (const [n, hi, t] of [[8, 10, 5], [30, 100, -50], [80, 1000, 300], [150, 1000, 10000], [150, 1000, -10000], [150, 5, 7]]) tests.push([arr(r, n, -hi, hi), t]);
    return tests;
  },
};
