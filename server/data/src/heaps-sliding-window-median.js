import { rng, arr } from '../lib.js';

export default {
  slug: 'sliding-window-median',
  title: 'Sliding Window Median',
  topic: 'heaps-greedy',
  difficulty: 'hard',
  tags: ['heap', 'sliding-window', 'ordered-set'],
  description: `A window of size \`k\` slides from the left end of \`nums\` to the right end, one position at a time. For each position of the window, compute the **median** of the \`k\` numbers inside it.

The median of an odd number of values is the middle value in sorted order. For an even \`k\`, it is the average of the two middle values (return a real number, such as \`2.5\`). Return the medians for all window positions, in order.

The values can be as large as the 32-bit limits, so add them in a wider type or divide before adding.`,
  constraints: ['1 <= k <= nums.length <= 3000', '-2^31 <= nums[i] <= 2^31 - 1'],
  signature: { name: 'slidingWindowMedian', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'double[]' },
  compare: 'float',
  examples: [
    { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], explanation: 'Windows: [1,3,-1] -> 1, [3,-1,-3] -> -1, [-1,-3,5] -> -1, [-3,5,3] -> 3, [5,3,6] -> 5, [3,6,7] -> 6.' },
    { args: [[1, 2, 3, 4], 2], explanation: 'Each window has two values: medians are 1.5, 2.5 and 3.5.' },
    { args: [[5], 1], explanation: 'A one-element window: the median is the element itself.' },
  ],
  hints: [
    'Sorting every window from scratch works but costs O(n * k log k). The window changes by only two values per step.',
    'Keep the current window in a sorted structure: remove the element leaving, insert the element entering, and read the middle.',
    'Two heaps (a max-heap for the lower half and a min-heap for the upper half) with lazy deletion also work, or an ordered multiset where you can index the middle. A sorted array with binary search for the insertion and removal position is simplest.',
  ],
  approach: `Maintain the window's values in a sorted array. When the window moves, binary search for the outgoing value and remove it, and binary search for the right place of the incoming value and insert it. The median is the middle element (odd k) or the average of the two middle elements (even k). Each step costs O(log k) for the search plus O(k) for the shift, which is fast for k up to a few thousand; the two-heap approach with lazy deletion reaches O(log k) amortised per step.`,
  timeComplexity: 'O(n * k) worst case with an array, O(n log k) with two heaps',
  spaceComplexity: 'O(k)',
  solve([nums, k]) {
    const win = nums.slice(0, k).sort((a, b) => a - b);
    const lowerBound = (x) => { let lo = 0; let hi = win.length; while (lo < hi) { const m = (lo + hi) >> 1; if (win[m] < x) lo = m + 1; else hi = m; } return lo; };
    const med = () => (k % 2 ? win[(k - 1) / 2] : (win[k / 2 - 1] + win[k / 2]) / 2);
    const out = [med()];
    for (let i = k; i < nums.length; i++) {
      win.splice(lowerBound(nums[i - k]), 1);
      win.splice(lowerBound(nums[i]), 0, nums[i]);
      out.push(med());
    }
    return out;
  },
  brute([nums, k]) {
    const out = [];
    for (let i = 0; i + k <= nums.length; i++) {
      const w = nums.slice(i, i + k).sort((a, b) => a - b);
      out.push(k % 2 ? w[(k - 1) / 2] : (w[k / 2 - 1] + w[k / 2]) / 2);
    }
    return out;
  },
  hidden() {
    const r = rng(3103);
    const tests = [[[5], 1], [[1, 3, -1, -3, 5, 3, 6, 7], 3], [[1, 2, 3, 4], 2], [[1, 2], 2], [[2147483647, 2147483647, -2147483648], 2], [[-2147483648, -2147483648], 2], [[1, 1, 1, 1], 4], [[4, 3, 2, 1], 3], [[1, 4, 2, 3], 4], [[7, 7, 8, 8, 9], 2], [[0, 0, 0], 1]];
    for (const [n, k, lo, hi] of [[20, 4, -10, 10], [200, 7, -1000, 1000], [1000, 50, -2147483648, 2147483647], [1500, 1, -100, 100], [1500, 400, -100, 100], [2000, 1999, -1000000, 1000000], [800, 800, -5, 5]]) tests.push([arr(r, n, lo, hi), k]);
    return tests;
  },
};
