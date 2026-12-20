import { rng, arr } from '../lib.js';

export default {
  slug: 'most-water-container',
  title: 'Container With the Most Water',
  topic: 'two-pointers-sliding-window',
  difficulty: 'medium',
  tags: ['two-pointers', 'greedy', 'array'],
  description: `You are given an array \`heights\` of \`n\` non-negative integers. Each value is the height of a vertical wall standing at that index.

Pick two walls and use them as the sides of a container, with the x-axis as the bottom. The amount of water it holds is the distance between the two walls multiplied by the height of the shorter wall.

Return the largest amount of water any container can hold. The container cannot be tilted.`,
  constraints: ['2 <= heights.length <= 10^5', '0 <= heights[i] <= 10^4'],
  signature: { name: 'mostWaterContainer', params: [{ name: 'heights', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], explanation: 'The walls at indices 1 and 8 (heights 8 and 7) are 7 apart: 7 * min(8, 7) = 49.' },
    { args: [[1, 1]], explanation: 'One container of width 1 and height 1.' },
  ],
  hints: [
    'Trying every pair is O(n^2). Start from the widest container and ask how it could ever be improved.',
    'The area is limited by the shorter wall. If you move the taller wall inward, the width shrinks and the height cannot grow. So which wall should move?',
    'Move the pointer at the shorter wall inward, and record the best area at every step.',
  ],
  approach: `Start with pointers at both ends, which is the widest possible container. The area is capped by the shorter wall, so moving the taller wall inward can only reduce the width without raising the cap. Therefore move the pointer at the shorter wall inward and hope for a taller one. Track the maximum area as you go. Each step discards one index, so the loop ends after \`n - 1\` steps.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([h]) {
    let l = 0, r = h.length - 1, best = 0;
    while (l < r) {
      best = Math.max(best, (r - l) * Math.min(h[l], h[r]));
      if (h[l] < h[r]) l++; else r--;
    }
    return best;
  },
  brute([h]) {
    let best = 0;
    for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) best = Math.max(best, (j - i) * Math.min(h[i], h[j]));
    return best;
  },
  hidden() {
    const r = rng(1111);
    const tests = [
      [[0, 0]], [[0, 5]], [[5, 5]], [[1, 2]], [[2, 1]], [[1, 2, 1]], [[4, 3, 2, 1, 4]], [[1, 2, 4, 3]], [[10000, 1, 1, 1, 10000]],
      [[1, 2, 3, 4, 5, 6]], [[6, 5, 4, 3, 2, 1]], [[3, 9, 3, 4, 7, 2, 12, 6]],
    ];
    for (const [n, hi] of [[10, 20], [60, 100], [500, 10000], [3000, 10000]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([Array.from({ length: 3000 }, (_, i) => (i === 0 || i === 2999 ? 10000 : 1))]);
    return tests;
  },
};
