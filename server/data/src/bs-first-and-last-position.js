import { rng, int, arr } from '../lib.js';

export default {
  slug: 'first-and-last-position',
  title: 'First and Last Position of a Value',
  topic: 'binary-search',
  difficulty: 'medium',
  tags: ['binary-search', 'array'],
  description: `Given an array \`nums\` sorted in non-decreasing order (duplicates allowed) and an integer \`target\`, return the index of the first and the last occurrence of \`target\` as \`[first, last]\`.

If \`target\` does not appear, return \`[-1, -1]\`.

Your solution must run in O(log n) time, so scanning outward from one match is not enough: an array full of equal values would take O(n).`,
  constraints: ['0 <= nums.length <= 10^5', '-10^9 <= nums[i], target <= 10^9', 'nums is sorted in non-decreasing order.'],
  signature: { name: 'firstAndLastPosition', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[5, 7, 7, 8, 8, 10], 8], explanation: '8 first appears at index 3 and last at index 4.' },
    { args: [[5, 7, 7, 8, 8, 10], 6], explanation: '6 is not present.' },
    { args: [[], 0], explanation: 'An empty array contains nothing.' },
  ],
  hints: [
    'Finding any match with binary search is easy. How would you find the leftmost one?',
    'When you find the target, do not stop: record the index and keep searching the left half for an earlier one.',
    'The last position is the mirror image: keep searching the right half. You can reuse one function with a flag.',
  ],
  approach: `Run binary search twice. For the first position, when \`nums[mid] == target\` remember \`mid\` and continue with \`hi = mid - 1\`. For the last position, remember \`mid\` and continue with \`lo = mid + 1\`. If the first search finds nothing, the second one will not either, so return \`[-1, -1]\`. Two O(log n) searches stay O(log n).`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
  solve([nums, target]) {
    const find = (left) => {
      let lo = 0, hi = nums.length - 1, ans = -1;
      while (lo <= hi) {
        const mid = lo + ((hi - lo) >> 1);
        if (nums[mid] === target) { ans = mid; if (left) hi = mid - 1; else lo = mid + 1; }
        else if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
      }
      return ans;
    };
    return [find(true), find(false)];
  },
  brute([nums, target]) {
    return [nums.indexOf(target), nums.lastIndexOf(target)];
  },
  hidden() {
    const r = rng(808);
    const tests = [
      [[1], 1], [[1], 2], [[2, 2], 2], [[2, 2, 2, 2, 2], 2], [[1, 2, 2, 2, 3], 2], [[1, 2, 3, 4], 1], [[1, 2, 3, 4], 4],
      [[1, 1, 2, 3, 3, 3], 3], [[0, 0, 0, 1, 1], 0], [[-5, -5, -1, 0, 0, 7], -5], [[1, 3, 5, 7], 4],
    ];
    for (const [n, hi] of [[10, 5], [100, 30], [5000, 200], [4000, 500]]) {
      const nums = arr(r, n, 0, hi).sort((a, b) => a - b);
      tests.push([nums, nums[int(r, 0, n - 1)]], [nums, hi + 1], [nums, -1]);
    }
    tests.push([Array(3000).fill(7), 7], [Array(3000).fill(7), 8]);
    return tests;
  },
};
