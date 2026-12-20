import { rng, int, arr } from '../lib.js';

export default {
  slug: 'split-array-minimize-largest',
  title: 'Split Array to Minimize the Largest Sum',
  topic: 'binary-search',
  difficulty: 'hard',
  tags: ['binary-search', 'search-on-answer', 'greedy', 'dynamic-programming'],
  description: `Given an array \`nums\` of non-negative integers and an integer \`m\`, split \`nums\` into exactly \`m\` **non-empty contiguous** subarrays.

Among all possible ways to split, minimize the largest subarray sum. Return that minimized largest sum.`,
  constraints: ['1 <= nums.length <= 1000', '0 <= nums[i] <= 10^6', '1 <= m <= min(50, nums.length)'],
  signature: { name: 'minimizeLargestSum', params: [{ name: 'nums', type: 'int[]' }, { name: 'm', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[7, 2, 5, 10, 8], 2], explanation: 'Split into [7,2,5] and [10,8], with sums 14 and 18. The largest sum is 18, which is the best possible.' },
    { args: [[1, 2, 3, 4, 5], 2], explanation: 'Split into [1,2,3] and [4,5] for sums 6 and 9; or [1,2,3,4] and [5]: 10 and 5. Best is 9.' },
    { args: [[5, 5, 5], 3], explanation: 'Each element is its own piece, so the largest sum is 5.' },
  ],
  hints: [
    'Instead of searching over splits, guess the answer: can the array be cut into at most m pieces so that no piece sums to more than S?',
    'Checking one guess S is greedy: extend the current piece while it stays within S, otherwise start a new piece.',
    'The feasible S values are monotonic. Binary search between max(nums) and sum(nums).',
  ],
  approach: `Binary search on the answer S. For a candidate S, greedily count the pieces: add elements to the current piece until the next one would push its sum above S, then start a new piece. If the count is at most m, S is feasible (extra pieces can always be split further because m <= n). The answer lies in [max(nums), sum(nums)]; shrink the range using the feasibility check. Total time is O(n log(sum)). A dynamic program over (position, pieces) also works in O(n^2 m).`,
  timeComplexity: 'O(n log(sum))',
  spaceComplexity: 'O(1)',
  solve([nums, m]) {
    const pieces = (S) => { let c = 1; let cur = 0; for (const x of nums) { if (cur + x > S) { c++; cur = x; } else cur += x; } return c; };
    let lo = Math.max(...nums);
    let hi = nums.reduce((a, b) => a + b, 0);
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (pieces(mid) <= m) hi = mid; else lo = mid + 1;
    }
    return lo;
  },
  brute([nums, m]) {
    const n = nums.length;
    const pre = [0];
    for (const x of nums) pre.push(pre[pre.length - 1] + x);
    let dp = Array(n + 1).fill(Infinity);
    dp[0] = 0;
    for (let k = 1; k <= m; k++) {
      const nd = Array(n + 1).fill(Infinity);
      for (let i = k; i <= n; i++) for (let j = k - 1; j < i; j++) if (dp[j] !== Infinity) nd[i] = Math.min(nd[i], Math.max(dp[j], pre[i] - pre[j]));
      dp = nd;
    }
    return dp[n];
  },
  hidden() {
    const r = rng(5014);
    const tests = [[[1], 1], [[0], 1], [[0, 0, 0], 2], [[1, 2], 1], [[1, 2], 2], [[7, 2, 5, 10, 8], 2], [[7, 2, 5, 10, 8], 3], [[7, 2, 5, 10, 8], 5], [[1, 4, 4], 3], [[1000000, 1000000, 1000000], 2], [[2, 3, 1, 2, 4, 3], 5]];
    for (const [n, hi, m] of [[10, 20, 3], [50, 100, 7], [200, 1000, 12], [400, 1000000, 50], [600, 50, 25], [800, 1000000, 1], [800, 1000000, 40]]) tests.push([arr(r, n, 0, hi), m]);
    for (let k = 0; k < 4; k++) { const n = int(r, 5, 60); tests.push([arr(r, n, 0, 30), int(r, 1, Math.min(8, n))]); }
    return tests;
  },
};
