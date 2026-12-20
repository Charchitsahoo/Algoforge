import { rng, int, distinct } from '../lib.js';

export default {
  slug: 'rotated-minimum',
  title: 'Minimum of a Rotated Array',
  topic: 'binary-search',
  difficulty: 'medium',
  tags: ['binary-search', 'array'],
  description: `A sorted array of **distinct** integers (ascending) was rotated some number of positions, so for example \`[0, 1, 2, 4, 5, 6, 7]\` may become \`[4, 5, 6, 7, 0, 1, 2]\`. A rotation of 0 leaves the array unchanged.

Given the rotated array \`nums\`, return its smallest element. Your solution must run in O(log n) time.`,
  constraints: ['1 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'All values are different.', 'nums is a sorted ascending array rotated between 0 and n - 1 times.'],
  signature: { name: 'rotatedMinimum', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 4, 5, 1, 2]], explanation: 'The original array [1, 2, 3, 4, 5] was rotated 3 times.' },
    { args: [[4, 5, 6, 7, 0, 1, 2]], explanation: 'The smallest value, 0, is where the order breaks.' },
    { args: [[11, 13, 15, 17]], explanation: 'Not rotated, so the first element is the minimum.' },
  ],
  hints: [
    'Compare the middle element with the last element of the current range.',
    'If nums[mid] > nums[hi], the drop (and the minimum) is strictly to the right of mid.',
    'Otherwise the minimum is at mid or to its left, so keep mid in the range by setting hi = mid.',
  ],
  approach: `Binary search with lo = 0 and hi = n - 1 while lo < hi. If nums[mid] > nums[hi] the minimum lies right of mid, so lo = mid + 1; otherwise it lies at mid or left of it, so hi = mid. When the range collapses, nums[lo] is the minimum. Values are distinct, so the comparison with the last element is always decisive.`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let lo = 0;
    let hi = nums.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
    }
    return nums[lo];
  },
  brute([nums]) { return Math.min(...nums); },
  hidden() {
    const r = rng(2302);
    const rot = (a, k) => [...a.slice(k), ...a.slice(0, k)];
    const tests = [[[1]], [[1, 2]], [[2, 1]], [[1, 2, 3]], [[3, 1, 2]], [[2, 3, 1]], [[5, 1, 2, 3, 4]], [[-5, -4, -3]], [[-3, -5, -4]], [[1000000000, -1000000000]], [[3, 4, 5, 1, 2]], [[4, 5, 6, 7, 0, 1, 2]]];
    for (const n of [8, 50, 1000, 6000]) {
      const a = distinct(r, n, -1000000000, 1000000000).sort((p, q) => p - q);
      tests.push([rot(a, int(r, 0, n - 1))]);
      tests.push([rot(a, n - 1)]);
    }
    return tests;
  },
};
