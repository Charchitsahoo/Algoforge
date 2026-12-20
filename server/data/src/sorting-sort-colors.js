import { rng, arr } from '../lib.js';

export default {
  slug: 'sort-colors',
  title: 'Sort Three Colors',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['sorting', 'two-pointers', 'dutch-flag'],
  description: `An array \`nums\` contains only the values \`0\`, \`1\` and \`2\` (red, white and blue). Sort it so the colours appear in order 0, 1, 2 and return the sorted array. Aim for a **single pass** that uses only constant extra space and does not call a library sort.`,
  constraints: ['1 <= nums.length <= 5000', 'nums[i] is 0, 1 or 2'],
  signature: { name: 'sortColors', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[2, 0, 2, 1, 1, 0]], explanation: 'Two 0s, two 1s and two 2s in order.' },
    { args: [[2, 0, 1]], explanation: 'Sorted: 0, 1, 2.' },
    { args: [[1]], explanation: 'A single element is already sorted.' },
  ],
  hints: [
    'Counting the three values and rewriting works in two passes. Can you do one?',
    'Keep three regions: zeros at the front, twos at the back, ones in the middle.',
    'Use pointers low, mid, high: swap 0s to low, 2s to high, and leave 1s.',
  ],
  approach: `Dutch national flag: maintain low (next slot for 0), mid (current), high (next slot for 2 from the back). If nums[mid] is 0 swap with low and advance both; if 1 advance mid; if 2 swap with high and decrement high without advancing mid (the swapped-in value is unexamined). Stop when mid passes high.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    const a = [...nums];
    let lo = 0; let mid = 0; let hi = a.length - 1;
    while (mid <= hi) {
      if (a[mid] === 0) { [a[lo], a[mid]] = [a[mid], a[lo]]; lo++; mid++; }
      else if (a[mid] === 1) mid++;
      else { [a[mid], a[hi]] = [a[hi], a[mid]]; hi--; }
    }
    return a;
  },
  brute([nums]) { return [...nums].sort((x, y) => x - y); },
  hidden() {
    const r = rng(7305);
    const tests = [[[2, 0, 2, 1, 1, 0]], [[2, 0, 1]], [[1]], [[0]], [[2]], [[2, 2, 2]], [[0, 0, 1, 1, 2, 2]], [[2, 2, 1, 1, 0, 0]], [[1, 0]]];
    for (const [n] of [[10], [50], [500], [5000]]) tests.push([arr(r, n, 0, 2)]);
    tests.push([Array.from({ length: 5000 }, (_, i) => 2 - (i % 3))]);
    tests.push([Array(5000).fill(1)]);
    return tests;
  },
};
