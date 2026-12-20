import { rng, arr } from '../lib.js';

export default {
  slug: 'four-sum-count',
  title: 'Four Arrays Summing to Zero',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['hash-map', 'meet-in-the-middle'],
  description: `You are given four integer arrays \`nums1\`, \`nums2\`, \`nums3\` and \`nums4\`, all of length \`n\`. Return the number of tuples \`(i, j, k, l)\` such that \`nums1[i] + nums2[j] + nums3[k] + nums4[l] == 0\`.`,
  constraints: ['1 <= n <= 100', '-2^28 <= nums[i] <= 2^28', 'The answer fits in a 32-bit signed integer'],
  signature: { name: 'fourSumCount', params: [{ name: 'nums1', type: 'int[]' }, { name: 'nums2', type: 'int[]' }, { name: 'nums3', type: 'int[]' }, { name: 'nums4', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2], [-2, -1], [-1, 2], [0, 2]], explanation: 'Two tuples work: (0,0,0,1) and (1,1,0,0).' },
    { args: [[0], [0], [0], [0]], explanation: 'The only tuple sums to 0.' },
    { args: [[1], [1], [1], [1]], explanation: 'The only tuple sums to 4.' },
  ],
  hints: [
    'Four nested loops cost O(n^4). Split the four arrays into two pairs.',
    'Count every sum a + b of the first two arrays in a hash map.',
    'For every sum c + d of the last two arrays, add the count of -(c + d).',
  ],
  approach: `Meet in the middle. Build a hash map from each possible a + b (a from nums1, b from nums2) to the number of ways to get it, which takes O(n^2). Then for every c + d (c from nums3, d from nums4), add map[-(c + d)] to the answer. Total time and space are O(n^2).`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(n^2)',
  solve([a, b, c, d]) {
    const m = new Map();
    for (const x of a) for (const y of b) m.set(x + y, (m.get(x + y) || 0) + 1);
    let ans = 0;
    for (const x of c) for (const y of d) ans += m.get(-(x + y)) || 0;
    return ans;
  },
  brute([a, b, c, d]) {
    let ans = 0;
    for (const w of a) for (const x of b) for (const y of c) for (const z of d) if (w + x + y + z === 0) ans++;
    return ans;
  },
  hidden() {
    const r = rng(7003);
    const tests = [[[1, 2], [-2, -1], [-1, 2], [0, 2]], [[0], [0], [0], [0]], [[1], [1], [1], [1]], [[0, 0], [0, 0], [0, 0], [0, 0]], [[268435456], [268435456], [-268435456], [-268435456]], [[-1, 1], [-1, 1], [-1, 1], [-1, 1]]];
    for (const [n, hi] of [[5, 3], [20, 10], [40, 30], [60, 5], [100, 4], [100, 268435456], [100, 1000]]) tests.push([arr(r, n, -hi, hi), arr(r, n, -hi, hi), arr(r, n, -hi, hi), arr(r, n, -hi, hi)]);
    return tests;
  },
};
