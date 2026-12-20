import { rng, int, arr } from '../lib.js';

export default {
  slug: 'balloon-burst-max-coins',
  title: 'Burst Balloons for Coins',
  topic: 'dynamic-programming',
  difficulty: 'hard',
  tags: ['dynamic-programming', 'interval-dp'],
  description: `You are given \`n\` balloons in a row, each with a number painted on it: \`nums[i]\`. You must burst **all** of the balloons, one at a time.

When you burst balloon \`i\`, you earn \`nums[i - 1] * nums[i] * nums[i + 1]\` coins, where \`i - 1\` and \`i + 1\` are the **current neighbours** that are still unburst. If a neighbour does not exist (it is past either end of the row), treat its number as \`1\`. After a balloon bursts, its two neighbours become adjacent.

Return the maximum number of coins you can collect by choosing the best bursting order.`,
  constraints: ['0 <= nums.length <= 200', '0 <= nums[i] <= 100'],
  signature: { name: 'maxCoins', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 1, 5, 8]], explanation: 'Burst 1, then 5, then 3, then 8: 3*1*5 + 3*5*8 + 1*3*8 + 1*8*1 = 15 + 120 + 24 + 8 = 167.' },
    { args: [[1, 5]], explanation: 'Burst 1 first: 1*1*5 = 5, then 5: 1*5*1 = 5, total 10.' },
    { args: [[]], explanation: 'No balloons, no coins.' },
  ],
  hints: [
    'Thinking about which balloon to burst FIRST is hard because bursting changes neighbours. Think about which balloon is burst LAST in a range.',
    'If balloon k is the last one burst between boundaries i and j (exclusive), then its neighbours at that moment are exactly the boundaries i and j.',
    'Let dp[i][j] be the best coins for bursting everything strictly between i and j. dp[i][j] = max over k of dp[i][k] + dp[k][j] + nums[i] * nums[k] * nums[j]. Pad the array with 1 on both ends.',
  ],
  approach: `Interval dynamic programming. Pad nums with a 1 on each side. Let dp[i][j] be the maximum coins from bursting all balloons strictly between positions i and j. Choose k, the balloon in (i, j) that is burst last: when it bursts, only i and j remain beside it, so it earns padded[i] * padded[k] * padded[j] on top of the independent sub-results dp[i][k] and dp[k][j]. Fill the table by increasing gap j - i. The answer is dp[0][n + 1].`,
  timeComplexity: 'O(n^3)',
  spaceComplexity: 'O(n^2)',
  solve([nums]) {
    const p = [1, ...nums, 1];
    const n = p.length;
    const dp = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let len = 2; len < n; len++) {
      for (let i = 0; i + len < n; i++) {
        const j = i + len;
        let best = 0;
        for (let k = i + 1; k < j; k++) best = Math.max(best, dp[i][k] + dp[k][j] + p[i] * p[k] * p[j]);
        dp[i][j] = best;
      }
    }
    return dp[0][n - 1];
  },
  brute([nums]) {
    // memoized top-down version of "which balloon is last", keyed by the pair of boundaries
    const p = [1, ...nums, 1];
    const memo = new Map();
    const go = (i, j) => {
      if (j - i < 2) return 0;
      const key = i * 1000 + j;
      if (memo.has(key)) return memo.get(key);
      let best = 0;
      for (let k = i + 1; k < j; k++) best = Math.max(best, p[i] * p[k] * p[j] + go(i, k) + go(k, j));
      memo.set(key, best);
      return best;
    };
    return go(0, p.length - 1);
  },
  hidden() {
    const r = rng(5051);
    const tests = [[[]], [[7]], [[0]], [[1, 5]], [[3, 1, 5, 8]], [[1, 1, 1]], [[0, 0, 0]], [[9, 76, 64, 21]], [[2, 4, 3]], [[100, 100, 100]], [[5, 0, 5]]];
    for (const [n, hi] of [[5, 10], [10, 20], [25, 50], [60, 100], [120, 100], [200, 100]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([Array(200).fill(100)]);
    tests.push([Array.from({ length: 150 }, (_, i) => i % 100)]);
    return tests;
  },
};
