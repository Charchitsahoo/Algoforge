import { rng, int, arr } from '../lib.js';

export default {
  slug: 'contains-near-duplicate',
  title: 'Duplicates Within Reach',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'hash-map', 'sliding-window'],
  description: `Given an integer array \`nums\` and an integer \`k\`, return \`true\` if there are two **different indices** \`i\` and \`j\` such that \`nums[i] == nums[j]\` and \`|i - j| <= k\`. Otherwise return \`false\`.`,
  constraints: ['1 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '0 <= k <= 10^4'],
  signature: { name: 'containsNearbyDuplicate', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 1], 3], explanation: 'The value 1 appears at indices 0 and 3, which are 3 apart.' },
    { args: [[1, 2, 3, 1], 2], explanation: 'The two 1s are 3 apart, which is more than k = 2.' },
    { args: [[5, 5], 0], explanation: 'With k = 0 two different indices can never be within distance 0.' },
  ],
  hints: [
    'Only the most recent earlier occurrence of a value matters. Why?',
    'Store, for each value, the last index where you saw it.',
    'When you meet a value again, compare the current index with the stored one.',
  ],
  approach: `Scan left to right with a hash map from value to its latest index. If the current value is already in the map and the current index minus the stored index is at most k, return true. Otherwise store the current index (replacing the old one, since a nearer occurrence is always at least as good). If the scan finishes, return false.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums, k]) {
    const last = new Map();
    for (let i = 0; i < nums.length; i++) {
      if (last.has(nums[i]) && i - last.get(nums[i]) <= k) return true;
      last.set(nums[i], i);
    }
    return false;
  },
  brute([nums, k]) {
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length && j - i <= k; j++) if (nums[i] === nums[j]) return true;
    return false;
  },
  hidden() {
    const r = rng(6001);
    const tests = [[[1], 0], [[1], 5], [[1, 1], 0], [[1, 1], 1], [[1, 2, 1], 1], [[1, 2, 1], 2], [[1, 0, 1, 1], 1], [[9, 8, 7, 9], 3], [[9, 8, 7, 9], 2], [[-1000000000, 1000000000, -1000000000], 2]];
    for (const [n, hi, k] of [[12, 15, 2], [100, 300, 5], [600, 2000, 30], [3000, 100000, 100], [3000, 100000, 3000], [3000, 4000, 10]]) tests.push([arr(r, n, -hi, hi), k]);
    return tests;
  },
};
