import { rng, int, arr } from '../lib.js';

export default {
  slug: 'longest-balanced-binary-run',
  title: 'Longest Balanced Binary Run',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['array', 'prefix-sum', 'hash-map'],
  description: `You are given a binary array \`bits\` containing only \`0\` and \`1\`. Return the length of the longest **contiguous** subarray that contains the same number of \`0\`s and \`1\`s. If no such non-empty subarray exists, return \`0\`.`,
  constraints: ['0 <= bits.length <= 10^4', 'bits[i] is 0 or 1'],
  signature: { name: 'longestBalancedRun', params: [{ name: 'bits', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[0, 1]], explanation: 'The whole array has one 0 and one 1.' },
    { args: [[0, 1, 1, 0, 1, 1]], explanation: 'The subarray [0,1,1,0] is balanced and has length 4, and nothing longer is balanced.' },
    { args: [[1, 1, 1]], explanation: 'There are no zeros, so no balanced subarray exists.' },
  ],
  hints: [
    'Treat every 0 as -1 and every 1 as +1. A balanced subarray is then one whose sum is zero.',
    'Subarray (i, j] has sum zero exactly when the prefix sums at i and j are equal.',
    'Store the first index at which each prefix sum appears. The farthest later index with the same prefix gives the longest run.',
  ],
  approach: `Convert 0 to -1 and keep a running prefix sum. Record in a hash map the first index at which each prefix value occurred (prefix 0 occurs at index -1, before the array). When a prefix value is seen again at index j, the elements between the two positions sum to zero, so the candidate length is j minus the stored index. Keep the maximum. Checking all O(n^2) pairs also works for the smaller limits.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([bits]) {
    const first = new Map([[0, -1]]);
    let p = 0;
    let best = 0;
    for (let i = 0; i < bits.length; i++) {
      p += bits[i] === 1 ? 1 : -1;
      if (first.has(p)) best = Math.max(best, i - first.get(p));
      else first.set(p, i);
    }
    return best;
  },
  brute([bits]) {
    let best = 0;
    for (let i = 0; i < bits.length; i++) {
      let z = 0;
      let o = 0;
      for (let j = i; j < bits.length; j++) {
        if (bits[j] === 1) o++; else z++;
        if (z === o) best = Math.max(best, j - i + 1);
      }
    }
    return best;
  },
  hidden() {
    const r = rng(5004);
    const tests = [[[]], [[0]], [[1]], [[0, 0]], [[0, 1]], [[1, 0, 0, 1]], [[1, 1, 0]], [[0, 0, 1, 0, 0, 0, 1, 1]], [[1, 1, 1, 0, 0, 0]], [[0, 1, 1, 1, 1, 0, 0, 0, 0, 1]]];
    for (const n of [11, 40, 300, 1500, 4000]) tests.push([arr(r, n, 0, 1)]);
    for (const n of [200, 2000]) tests.push([arr(r, n, 0, 1).map((v) => (r() < 0.85 ? 1 : v))]);
    tests.push([Array(1000).fill(0).concat(Array(1000).fill(1))]);
    tests.push([Array(3000).fill(1)]);
    return tests;
  },
};
