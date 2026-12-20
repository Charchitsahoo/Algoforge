import { rng, int, arr } from '../lib.js';

export default {
  slug: 'candy-distribution',
  title: 'Fair Candy Distribution',
  topic: 'heaps-greedy',
  difficulty: 'hard',
  tags: ['greedy', 'array', 'two-pass'],
  description: `Children stand in a line, and child \`i\` has a rating \`ratings[i]\`. You give candies to the children so that:

1. every child gets **at least one** candy,
2. a child with a **higher rating than an adjacent neighbor** gets **more** candies than that neighbor.

Return the **minimum total number of candies** needed.`,
  constraints: ['1 <= ratings.length <= 2000', '0 <= ratings[i] <= 10^4'],
  signature: { name: 'candy', params: [{ name: 'ratings', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 0, 2]], explanation: 'Give 2, 1, 2 candies.' },
    { args: [[1, 2, 2]], explanation: 'Give 1, 2, 1: the last child has an equal rating to the middle child, so it only needs the minimum 1.' },
    { args: [[5]], explanation: 'One child gets one candy.' },
  ],
  hints: [
    'First satisfy only the left neighbor: if ratings[i] > ratings[i-1], then candy[i] = candy[i-1] + 1.',
    'Then satisfy only the right neighbor with a right-to-left pass.',
    'The final amount for a child is the maximum of what the two passes required.',
  ],
  approach: `Two passes. Start every child with 1 candy. Left to right: if ratings[i] > ratings[i-1], set candy[i] = candy[i-1] + 1. Right to left: if ratings[i] > ratings[i+1], set candy[i] = max(candy[i], candy[i+1] + 1). The left pass fixes all left-neighbor constraints, the right pass fixes the right-neighbor ones without breaking the first (it only increases values), and every value is the smallest that satisfies both. Sum the array.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([ratings]) {
    const n = ratings.length;
    const c = new Array(n).fill(1);
    for (let i = 1; i < n; i++) if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
    for (let i = n - 2; i >= 0; i--) if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
    return c.reduce((x, y) => x + y, 0);
  },
  brute([ratings]) {
    const n = ratings.length;
    const c = new Array(n).fill(1);
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < n; i++) {
        if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) { c[i] = c[i - 1] + 1; changed = true; }
        if (i + 1 < n && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) { c[i] = c[i + 1] + 1; changed = true; }
      }
    }
    return c.reduce((x, y) => x + y, 0);
  },
  hidden() {
    const r = rng(6306);
    const tests = [[[1, 0, 2]], [[1, 2, 2]], [[5]], [[1, 1, 1]], [[1, 2, 3, 4, 5]], [[5, 4, 3, 2, 1]], [[1, 3, 2, 2, 1]], [[1, 2, 87, 87, 87, 2, 1]]];
    for (const [n, hi] of [[10, 5], [50, 10], [200, 100], [1000, 10000], [2000, 10000], [2000, 3], [2000, 1]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([Array.from({ length: 2000 }, (_, i) => i)]);
    tests.push([Array.from({ length: 2000 }, (_, i) => 2000 - i)]);
    tests.push([Array.from({ length: 2000 }, (_, i) => (i < 1000 ? i : 2000 - i))]);
    return tests;
  },
};
