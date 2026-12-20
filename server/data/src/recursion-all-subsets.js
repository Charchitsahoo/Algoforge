import { rng, distinct } from '../lib.js';

export default {
  slug: 'all-subsets',
  title: 'All Subsets',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'bit-manipulation', 'recursion'],
  description: `Given an array \`nums\` of distinct integers, return every possible subset (the power set).

The result must not contain duplicate subsets, and the subsets may be returned in any order. The elements inside a subset may also be in any order. The empty subset and the full array both count.`,
  constraints: ['0 <= nums.length <= 10', '-10 <= nums[i] <= 10', 'All values in nums are distinct.'],
  signature: { name: 'allSubsets', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[][]' },
  compare: 'unordered_nested',
  examples: [
    { args: [[1, 2, 3]], explanation: 'Eight subsets: the empty one, three singles, three pairs and the full set.' },
    { args: [[0]], explanation: 'Two subsets: the empty subset and [0].' },
  ],
  hints: [
    'An array of n distinct elements has 2^n subsets. For each element you make one decision. Which one?',
    'For every element: either leave it out or put it in. Recurse on the rest after each choice.',
    'Keep a current path. At each index, add a copy of the path to the result and then try extending it with each later element, undoing the choice afterwards (backtracking).',
  ],
  approach: `Backtracking over the elements. Maintain \`path\`. At index \`start\`, record a copy of \`path\` as a subset, then for each \`i >= start\` push \`nums[i]\`, recurse with \`start = i + 1\`, and pop it again. Every subset is produced exactly once because elements are only added in increasing index order. There are \`2^n\` subsets and each costs O(n) to copy, giving O(n * 2^n). An equivalent loop counts from 0 to \`2^n - 1\` and treats each number as a bitmask.`,
  timeComplexity: 'O(n * 2^n)',
  spaceComplexity: 'O(n) extra, besides the output',
  solve([nums]) {
    const out = [];
    const path = [];
    const go = (start) => {
      out.push([...path]);
      for (let i = start; i < nums.length; i++) { path.push(nums[i]); go(i + 1); path.pop(); }
    };
    go(0);
    return out;
  },
  brute([nums]) {
    const n = nums.length;
    const out = [];
    for (let mask = 0; mask < 1 << n; mask++) out.push(nums.filter((_, i) => mask & (1 << i)));
    return out;
  },
  hidden() {
    const r = rng(1717);
    const tests = [[[]], [[5]], [[1, 2]], [[2, 1]], [[-1, 0, 1]], [[3, 1, 2]], [[1, 2, 3, 4]], [[-10, 10]], [[0, 1, 2, 3, 4, 5]]];
    for (const n of [5, 7, 8, 9]) tests.push([distinct(r, n, -10, 10)]);
    return tests;
  },
};
