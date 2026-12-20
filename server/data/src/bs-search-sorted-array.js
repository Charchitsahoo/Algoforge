import { rng, int, distinct } from '../lib.js';

export default {
  slug: 'search-sorted-array',
  title: 'Search in a Sorted Array',
  topic: 'binary-search',
  difficulty: 'easy',
  tags: ['binary-search', 'array'],
  description: `You are given an array \`nums\` of distinct integers sorted in ascending order, and an integer \`target\`.

Return the index of \`target\` in \`nums\`, or \`-1\` if it is not present.

Your algorithm must run in O(log n) time.`,
  constraints: ['0 <= nums.length <= 10^5', '-10^9 <= nums[i], target <= 10^9', 'All values in nums are distinct and sorted ascending.'],
  signature: { name: 'searchSortedArray', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[-1, 0, 3, 5, 9, 12], 9], explanation: '9 is at index 4.' },
    { args: [[-1, 0, 3, 5, 9, 12], 2], explanation: '2 is not in the array, so the answer is -1.' },
  ],
  hints: [
    'A linear scan works but ignores the fact that the array is sorted.',
    'Compare target with the middle element. One comparison lets you discard half of the remaining range.',
    'Keep `lo` and `hi` bounds, compute mid carefully, and stop when the range is empty.',
  ],
  approach: `Maintain an inclusive range \`[lo, hi]\`. While \`lo <= hi\`, look at \`mid = lo + (hi - lo) / 2\`. If \`nums[mid]\` equals the target, return \`mid\`; if it is smaller, search the right half (\`lo = mid + 1\`); otherwise search the left half (\`hi = mid - 1\`). When the range becomes empty the target is absent. Halving the range each step gives O(log n).`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
  solve([nums, target]) {
    let lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
      const mid = lo + ((hi - lo) >> 1);
      if (nums[mid] === target) return mid;
      if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
  },
  brute([nums, target]) {
    return nums.indexOf(target);
  },
  hidden() {
    const r = rng(707);
    const tests = [
      [[], 5], [[5], 5], [[5], 4], [[5], 6], [[1, 3], 1], [[1, 3], 3], [[1, 3], 2], [[-10, -5, 0, 5, 10], -10], [[-10, -5, 0, 5, 10], 10],
      [[-10, -5, 0, 5, 10], 7], [[1000000000], 1000000000], [[-1000000000, 1000000000], 0],
    ];
    for (const n of [7, 50, 1000, 2000]) {
      const nums = distinct(r, n, -1000000000, 1000000000).sort((a, b) => a - b);
      tests.push([nums, nums[int(r, 0, n - 1)]], [nums, nums[0]], [nums, nums[n - 1]], [nums, nums[int(r, 0, n - 1)] + 1]);
    }
    return tests;
  },
};
