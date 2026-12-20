import { rng, arr } from '../lib.js';

export default {
  slug: 'intersection-of-two-arrays',
  title: 'Common Elements of Two Arrays',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'hash-set'],
  description: `Given two integer arrays \`nums1\` and \`nums2\`, return an array of their **intersection**: the values that appear in **both** arrays. Each value must appear **only once** in the result, and the result must be sorted in **ascending order**.`,
  constraints: ['1 <= nums1.length, nums2.length <= 1000', '0 <= nums1[i], nums2[i] <= 1000'],
  signature: { name: 'intersection', params: [{ name: 'nums1', type: 'int[]' }, { name: 'nums2', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 2, 1], [2, 2]], explanation: 'Only 2 appears in both arrays, and it is reported once.' },
    { args: [[4, 9, 5], [9, 4, 9, 8, 4]], explanation: 'Both 4 and 9 are shared; the result is sorted.' },
    { args: [[1], [2]], explanation: 'No common values.' },
  ],
  hints: [
    'Duplicates in the inputs should not create duplicates in the output.',
    'Put one array into a hash set for O(1) membership checks.',
    'Collect matching values into a second set (to avoid repeats), then sort.',
  ],
  approach: `Store the values of nums1 in a hash set. Scan nums2; whenever a value is in the first set, add it to a result set. Convert the result set to an array and sort it ascending. This runs in O(n + m + k log k) where k is the number of common values.`,
  timeComplexity: 'O(n + m + k log k)',
  spaceComplexity: 'O(n + k)',
  solve([a, b]) {
    const s = new Set(a);
    const out = new Set();
    for (const x of b) if (s.has(x)) out.add(x);
    return [...out].sort((x, y) => x - y);
  },
  brute([a, b]) {
    const out = [];
    for (let v = 0; v <= 1000; v++) if (a.includes(v) && b.includes(v)) out.push(v);
    return out;
  },
  hidden() {
    const r = rng(6501);
    const tests = [[[1, 2, 2, 1], [2, 2]], [[4, 9, 5], [9, 4, 9, 8, 4]], [[1], [2]], [[1], [1]], [[0], [0, 0]], [[1000], [1000, 999]], [[1, 2, 3], [3, 2, 1]]];
    for (const [n, m, hi] of [[10, 10, 20], [50, 60, 100], [300, 300, 1000], [1000, 1000, 1000], [1000, 1000, 50], [1000, 5, 1000], [5, 1000, 1000], [1000, 1000, 3]]) tests.push([arr(r, n, 0, hi), arr(r, m, 0, hi)]);
    return tests;
  },
};
