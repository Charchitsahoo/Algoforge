import { rng, arr } from '../lib.js';

export default {
  slug: 'longest-arithmetic-subsequence',
  title: 'Longest Arithmetic Subsequence',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['dp', 'hash-map', 'subsequence'],
  description: `Given an integer array \`nums\`, return the length of the **longest arithmetic subsequence**. A subsequence keeps the original order but may skip elements. It is arithmetic when the difference between consecutive chosen elements is the same throughout. Any two elements form an arithmetic subsequence of length 2.`,
  constraints: ['2 <= nums.length <= 500', '0 <= nums[i] <= 500'],
  signature: { name: 'longestArithSeqLength', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 6, 9, 12]], explanation: 'The whole array has difference 3.' },
    { args: [[9, 4, 7, 2, 10]], explanation: 'The subsequence 4, 7, 10 has difference 3.' },
    { args: [[20, 1, 15, 3, 10, 5, 8]], explanation: 'The subsequence 20, 15, 10, 5 has difference -5.' },
  ],
  hints: [
    'An arithmetic subsequence is described by its last index and its common difference.',
    'Let dp[i][d] be the longest arithmetic subsequence that ends at index i with difference d.',
    'For each pair j < i with d = nums[i] - nums[j], dp[i][d] = dp[j][d] + 1 (defaulting to 2).',
  ],
  approach: `For every index i keep a hash map from difference to the best length of an arithmetic subsequence ending at i with that difference. For each earlier index j compute d = nums[i] - nums[j]; the length is (map_j[d] if present else 1) + 1. Store it in map_i[d] and track the global maximum. The result is at least 2.`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(n^2)',
  solve([nums]) {
    const maps = nums.map(() => new Map());
    let best = 2;
    for (let i = 0; i < nums.length; i++) for (let j = 0; j < i; j++) {
      const d = nums[i] - nums[j];
      const len = (maps[j].get(d) || 1) + 1;
      if (len > (maps[i].get(d) || 0)) maps[i].set(d, len);
      best = Math.max(best, len);
    }
    return best;
  },
  brute([nums]) {
    const n = nums.length;
    let best = 2;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const d = nums[j] - nums[i];
      let len = 2;
      let cur = nums[j];
      for (let k = j + 1; k < n; k++) if (nums[k] === cur + d) { cur = nums[k]; len++; }
      best = Math.max(best, len);
    }
    return best;
  },
  hidden() {
    const r = rng(7004);
    const tests = [[[3, 6, 9, 12]], [[9, 4, 7, 2, 10]], [[20, 1, 15, 3, 10, 5, 8]], [[1, 1]], [[0, 500]], [[5, 5, 5, 5]], [[1, 2, 4, 8]], [[10, 7, 4, 1, 2, 3, 4, 5]]];
    for (const [n, hi] of [[10, 10], [50, 50], [200, 500], [500, 500], [500, 20], [500, 3]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([Array.from({ length: 500 }, (_, i) => i)]);
    return tests;
  },
};
