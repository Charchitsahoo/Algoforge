import { rng, distinct, shuffle } from '../lib.js';

export default {
  slug: 'closest-pairs',
  title: 'Closest Pairs',
  topic: 'sorting',
  difficulty: 'easy',
  tags: ['sorting', 'array'],
  description: `Given an array \`nums\` of **distinct** integers, find the smallest absolute difference between any two elements, and return every pair of elements that has this difference.

Return the pairs as \`[a, b]\` with \`a < b\`, and list the pairs in ascending order of \`a\`.`,
  constraints: ['2 <= nums.length <= 10^4', '-10^6 <= nums[i] <= 10^6', 'All values are different.'],
  signature: { name: 'closestPairs', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[4, 2, 1, 3]], explanation: 'The smallest gap is 1, shared by (1,2), (2,3) and (3,4).' },
    { args: [[1, 3, 6, 10, 15]], explanation: 'The smallest gap is 2, only between 1 and 3.' },
    { args: [[3, 8, -10, 23, 19, -4, -14, 27]], explanation: 'The smallest gap is 4, from (-14,-10), (19,23) and (23,27).' },
  ],
  hints: [
    'If two numbers are closest, no other number can lie between them. Which ordering makes "neighbours" obvious?',
    'Sort the array. The smallest difference must be between two adjacent elements.',
    'Scan the sorted array once to find the minimum gap, then collect every adjacent pair with that gap.',
  ],
  approach: `Sort the array. Any pair with the minimum difference must be adjacent in sorted order, since an element between them would create a smaller gap. One pass finds the smallest adjacent gap and a second pass collects all adjacent pairs with that gap, already in ascending order by their first element.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const s = [...nums].sort((a, b) => a - b);
    let min = Infinity;
    for (let i = 1; i < s.length; i++) min = Math.min(min, s[i] - s[i - 1]);
    const out = [];
    for (let i = 1; i < s.length; i++) if (s[i] - s[i - 1] === min) out.push([s[i - 1], s[i]]);
    return out;
  },
  brute([nums]) {
    let min = Infinity;
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) min = Math.min(min, Math.abs(nums[i] - nums[j]));
    const out = [];
    for (let i = 0; i < nums.length; i++) for (let j = 0; j < nums.length; j++) if (nums[j] - nums[i] === min) out.push([nums[i], nums[j]]);
    return out.sort((p, q) => p[0] - q[0]);
  },
  hidden() {
    const r = rng(2402);
    const tests = [[[1, 2]], [[2, 1]], [[4, 2, 1, 3]], [[1, 3, 6, 10, 15]], [[3, 8, -10, 23, 19, -4, -14, 27]], [[-5, 5]], [[1, 100, 50]], [[10, 20, 30, 40]], [[-1000000, 1000000]], [[7, 5, 3, 1]]];
    for (const [n, lo, hi] of [[10, -50, 50], [200, -1000, 1000], [1000, -1000000, 1000000], [1500, -3000, 3000]]) tests.push([distinct(r, n, lo, hi)]);
    tests.push([shuffle(r, Array.from({ length: 1000 }, (_, i) => i * 3 - 1500))]);
    return tests;
  },
};
