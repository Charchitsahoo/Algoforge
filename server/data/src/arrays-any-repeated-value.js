import { rng, int, arr, distinct } from '../lib.js';

export default {
  slug: 'any-repeated-value',
  title: 'Any Repeated Value',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'hash-set'],
  description: `Given an integer array \`nums\`, return \`true\` if some value shows up at least twice, and \`false\` if every element is different.`,
  constraints: ['0 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9'],
  signature: { name: 'hasRepeatedValue', params: [{ name: 'nums', type: 'int[]' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[4, 8, 15, 4]], explanation: 'The value 4 appears at index 0 and index 3.' },
    { args: [[1, 2, 3, 4]], explanation: 'All four values are different.' },
    { args: [[]], explanation: 'An empty array has no repeated value.' },
  ],
  hints: [
    'Comparing every pair works, but it is slow for 10,000 elements. What could you remember about the values you have already seen?',
    'A hash set answers "have I seen this value before?" in constant time on average.',
    'You can stop as soon as an insertion finds the value already present.',
  ],
  approach: `Walk through the array while keeping a hash set of the values seen so far. If the current value is already in the set, return true. Otherwise add it. If the walk finishes, no value repeated. Sorting first and checking neighbours is an alternative that needs no extra set but costs O(n log n).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const seen = new Set();
    for (const x of nums) { if (seen.has(x)) return true; seen.add(x); }
    return false;
  },
  brute([nums]) {
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (nums[i] === nums[j]) return true;
    return false;
  },
  hidden() {
    const r = rng(2101);
    const tests = [[[]], [[5]], [[5, 5]], [[1, 2]], [[-1000000000, 1000000000]], [[7, 7, 7, 7]], [[1, 2, 3, 1]], [[3, 1, 2, 3, 4]], [[0, 0]], [[2147483647, -2147483648, 2147483647]]];
    for (const n of [10, 60, 500, 2500]) tests.push([distinct(r, n, -1000000000, 1000000000)]);
    for (const n of [10, 60, 500, 2500]) { const a = distinct(r, n, -1000000000, 1000000000); a[int(r, 0, n - 1)] = a[int(r, 0, n - 1)]; a[n - 1] = a[0]; tests.push([a]); }
    tests.push([arr(r, 2000, -50, 50)]);
    return tests;
  },
};
