import { rng, int, arr } from '../lib.js';

export default {
  slug: 'kth-largest-element',
  title: 'Kth Largest Element',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['heap', 'quickselect', 'sorting'],
  description: `Given an integer array \`nums\` and an integer \`k\`, return the \`k\`-th largest value in the array.

Rank values by sorted order, so duplicates count separately: in \`[5, 5, 4]\` the 1st largest is 5, the 2nd largest is 5 and the 3rd largest is 4.

Try to do better than sorting the whole array.`,
  constraints: ['1 <= k <= nums.length <= 10^4', '-10^4 <= nums[i] <= 10^4'],
  signature: { name: 'kthLargestElement', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 2, 1, 5, 6, 4], 2], explanation: 'Sorted descending: 6, 5, 4, 3, 2, 1. The 2nd value is 5.' },
    { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], explanation: 'Sorted descending: 6, 5, 5, 4, 3, 3, 2, 2, 1. The 4th value is 4.' },
  ],
  hints: [
    'Sorting solves it in O(n log n). Is there a way to avoid ordering elements you will never look at?',
    'A min-heap that never holds more than k values keeps only the k largest seen so far. What sits at its top?',
    'Alternatively, quickselect partitions around a pivot and only recurses into the side that contains position k.',
  ],
  approach: `Keep a min-heap of size \`k\`. Push each number; whenever the heap grows past \`k\`, pop the smallest. After one pass the heap holds the \`k\` largest values and its top is the \`k\`-th largest. This costs O(n log k) time and O(k) space. Quickselect reaches O(n) on average by partitioning the array around a pivot and following only the side that contains the target rank.`,
  timeComplexity: 'O(n log k)',
  spaceComplexity: 'O(k)',
  solve([nums, k]) {
    return [...nums].sort((a, b) => b - a)[k - 1];
  },
  brute([nums, k]) {
    const rest = [...nums];
    let best;
    for (let step = 0; step < k; step++) {
      let at = 0;
      for (let i = 1; i < rest.length; i++) if (rest[i] > rest[at]) at = i;
      best = rest[at];
      rest.splice(at, 1);
    }
    return best;
  },
  hidden() {
    const r = rng(202);
    const tests = [
      [[1], 1], [[7, 7, 7, 7], 3], [[-1, -1], 2], [[1, 2], 1], [[1, 2], 2], [[10000, -10000, 0], 2],
      [[5, 5, 4], 2], [[5, 5, 4], 3], [[9, 8, 7, 6, 5, 4, 3, 2, 1], 9], [[1, 2, 3, 4, 5, 6, 7, 8, 9], 1],
    ];
    for (const [n, lo, hi] of [[8, -20, 20], [50, -100, 100], [200, -10000, 10000], [1000, 0, 30], [3000, -10000, 10000]]) {
      const nums = arr(r, n, lo, hi);
      tests.push([nums, int(r, 1, n)], [nums, 1], [nums, n]);
    }
    return tests;
  },
};
