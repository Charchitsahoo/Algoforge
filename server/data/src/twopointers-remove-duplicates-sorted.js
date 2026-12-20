import { rng, int } from '../lib.js';

export default {
  slug: 'remove-duplicates-sorted',
  title: 'Keep Each Value Once',
  topic: 'two-pointers-sliding-window',
  difficulty: 'easy',
  tags: ['two-pointers', 'array', 'in-place'],
  description: `Given an integer array \`nums\` sorted in non-decreasing order, return a new array that keeps only the **first occurrence of each value**, preserving the original order.

A common interview version asks you to do this in place with two pointers, using O(1) extra space. Here the function returns the compacted array, but the same technique applies.`,
  constraints: ['0 <= nums.length <= 10^4', '-10^4 <= nums[i] <= 10^4', 'nums is sorted in non-decreasing order'],
  signature: { name: 'keepEachOnce', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 1, 2]], explanation: 'The value 1 is kept once, then 2.' },
    { args: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], explanation: 'Every run of equal values collapses to a single value.' },
    { args: [[]], explanation: 'An empty array stays empty.' },
  ],
  hints: [
    'Because the array is sorted, equal values are next to each other.',
    'Keep a write position. An element belongs in the result only if it differs from the last element you kept.',
    'Compare each element with nums[write - 1] and copy it forward when they differ.',
  ],
  approach: `Use a slow pointer for the next write position and a fast pointer that scans the array. Keep the first element, then for every later element, if it differs from the element at slow - 1, write it at slow and advance slow. Sorted order guarantees all copies of a value are adjacent, so one comparison with the last kept value is enough. The result is the first slow elements.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1) extra',
  solve([nums]) {
    const a = [...nums];
    if (!a.length) return [];
    let w = 1;
    for (let i = 1; i < a.length; i++) if (a[i] !== a[w - 1]) a[w++] = a[i];
    return a.slice(0, w);
  },
  brute([nums]) { return [...new Set(nums)]; },
  hidden() {
    const r = rng(5018);
    const tests = [[[]], [[1]], [[1, 1]], [[1, 2]], [[1, 1, 1, 1, 1]], [[-3, -3, -2, -2, 0, 0, 1]], [[-10000, 10000]], [[1, 1, 2, 3, 3]], [[0, 0, 0, 1]], [[5, 6, 6, 6, 7, 7]]];
    for (const [n, hi] of [[10, 5], [60, 20], [500, 100], [3000, 1500], [6000, 10000]]) tests.push([Array.from({ length: n }, () => int(r, -hi, hi)).sort((a, b) => a - b)]);
    tests.push([Array(4000).fill(7)]);
    return tests;
  },
};
