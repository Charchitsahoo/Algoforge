import { rng, int, distinct } from '../lib.js';

export default {
  slug: 'insert-position',
  title: 'Where Does It Belong',
  topic: 'binary-search',
  difficulty: 'easy',
  tags: ['binary-search', 'array', 'lower-bound'],
  description: `Given a sorted array \`nums\` of **distinct** integers and an integer \`target\`, return the index of \`target\` if it is present. If it is not present, return the index where it would be inserted to keep the array sorted.

Your solution should run in O(log n) time.`,
  constraints: ['0 <= nums.length <= 10^4', '-10^4 <= nums[i] <= 10^4', 'nums is sorted in strictly ascending order', '-10^4 <= target <= 10^4'],
  signature: { name: 'findInsertPosition', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 3, 5, 6], 5], explanation: 'The value 5 is at index 2.' },
    { args: [[1, 3, 5, 6], 2], explanation: '2 is not present; inserting it at index 1 keeps the array sorted.' },
    { args: [[1, 3, 5, 6], 7], explanation: '7 is larger than every element, so it goes at the end, index 4.' },
  ],
  hints: [
    'The answer is the number of elements that are strictly smaller than target. Why?',
    'Binary search for the first index whose value is >= target.',
    'Use lo = 0 and hi = n. If nums[mid] < target move lo to mid + 1, otherwise move hi to mid.',
  ],
  approach: `This is a lower-bound search. Keep a half-open range [lo, hi) starting as [0, n). While lo < hi, look at mid; if nums[mid] is smaller than target, the answer is to the right, so lo = mid + 1; otherwise the answer is mid or to the left, so hi = mid. When the range closes, lo is the first index with a value >= target, which is exactly the insertion position (and the index of target if it exists).`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
  solve([nums, target]) {
    let lo = 0;
    let hi = nums.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] < target) lo = mid + 1; else hi = mid;
    }
    return lo;
  },
  brute([nums, target]) {
    let c = 0;
    for (const x of nums) if (x < target) c++;
    return c;
  },
  hidden() {
    const r = rng(5011);
    const tests = [[[], 5], [[1], 1], [[1], 0], [[1], 2], [[1, 3], 2], [[1, 3], 3], [[-5, -2, 0, 4], -3], [[-10000, 10000], -10000], [[-10000, 10000], 10000], [[-10000, 10000], 0], [[2, 4, 6, 8, 10], 11], [[2, 4, 6, 8, 10], 1]];
    for (const n of [9, 50, 400, 3000, 9000]) {
      const a = distinct(r, n, -10000, 10000).sort((x, y) => x - y);
      tests.push([a, a[int(r, 0, n - 1)]]);
      tests.push([a, int(r, -10000, 10000)]);
    }
    return tests;
  },
};
