import { rng, arr } from '../lib.js';

export default {
  slug: 'sort-by-popularity',
  title: 'Sort by Popularity',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['sorting', 'hash-map', 'custom-comparator'],
  description: `Given an integer array \`nums\`, return it reordered by how often each value appears:

- values that appear **less often** come first;
- values that appear equally often are ordered by value from **largest to smallest**.

Every occurrence of a value is kept (each value is repeated as many times as it appears in \`nums\`).`,
  constraints: ['1 <= nums.length <= 2000', '-100 <= nums[i] <= 100'],
  signature: { name: 'sortByPopularity', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 1, 2, 2, 2, 3]], explanation: '3 appears once, 1 twice, 2 three times: [3, 1, 1, 2, 2, 2].' },
    { args: [[2, 3, 1, 3, 2]], explanation: '1 appears once; 2 and 3 both appear twice and 3 is larger, so 3 goes first: [1, 3, 3, 2, 2].' },
    { args: [[-1, 1, -6, 4, 5, -6, 1, 4, 1]], explanation: 'Result: [5, -1, 4, 4, -6, -6, 1, 1, 1].' },
  ],
  hints: [
    'First count the frequency of each distinct value.',
    'Sort the array with a comparator that looks at the two frequencies first.',
    'Break ties between equal frequencies by comparing values in descending order.',
  ],
  approach: `Count occurrences in a hash map (or an array, since values are small). Sort the elements with a comparator: smaller frequency first, and for equal frequencies the larger value first. The sorted array is the answer. Counting takes O(n) and sorting O(n log n).`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const c = new Map();
    for (const x of nums) c.set(x, (c.get(x) || 0) + 1);
    return [...nums].sort((a, b) => c.get(a) - c.get(b) || b - a);
  },
  brute([nums]) {
    const freq = (v) => nums.filter((x) => x === v).length;
    const out = [...nums];
    for (let i = 0; i < out.length; i++) { // selection sort with a hand-written "comes before" test
      let m = i;
      for (let j = i + 1; j < out.length; j++) {
        const fj = freq(out[j]);
        const fm = freq(out[m]);
        if (fj < fm || (fj === fm && out[j] > out[m])) m = j;
      }
      [out[i], out[m]] = [out[m], out[i]];
    }
    return out;
  },
  hidden() {
    const r = rng(2406);
    const tests = [[[5]], [[1, 1]], [[1, 2]], [[2, 1]], [[1, 1, 2, 2, 2, 3]], [[2, 3, 1, 3, 2]], [[-1, 1, -6, 4, 5, -6, 1, 4, 1]], [[0, 0, 0, -100, 100]], [[-3, -3, 3, 3]], [[4, 4, 4, 4]]];
    for (const [n, lo, hi] of [[15, -5, 5], [100, -100, 100], [500, -10, 10], [1000, -100, 100], [1000, 0, 3]]) tests.push([arr(r, n, lo, hi)]);
    return tests;
  },
};
