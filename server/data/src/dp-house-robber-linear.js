import { rng, arr } from '../lib.js';

export default {
  slug: 'house-robber-linear',
  title: 'House Robber',
  topic: 'dynamic-programming',
  difficulty: 'easy',
  tags: ['dp', 'array'],
  description: `You are planning to rob houses along a street. House \`i\` holds \`nums[i]\` dollars, but robbing two **adjacent** houses triggers the alarm. Return the maximum amount you can rob without robbing two adjacent houses.`,
  constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 400'],
  signature: { name: 'rob', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 1]], explanation: 'Rob houses 1 and 3 for 1 + 3 = 4.' },
    { args: [[2, 7, 9, 3, 1]], explanation: 'Rob houses 1, 3 and 5 for 2 + 9 + 1 = 12.' },
    { args: [[5]], explanation: 'Only one house.' },
  ],
  hints: [
    'For each house you either rob it or skip it.',
    'Let best[i] be the maximum for the first i houses: best[i] = max(best[i-1], best[i-2] + nums[i-1]).',
    'You only need the previous two values, so two variables are enough.',
  ],
  approach: `Dynamic programming with two rolling values: prev2 (best up to two houses ago) and prev1 (best up to the previous house). For each amount x, cur = max(prev1, prev2 + x); then prev2 = prev1 and prev1 = cur. The answer is prev1 after the last house.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) { let p2 = 0; let p1 = 0; for (const x of nums) { const c = Math.max(p1, p2 + x); p2 = p1; p1 = c; } return p1; },
  brute([nums]) {
    const n = nums.length;
    let best = 0;
    // choose any subset with no two adjacent indices, via recursion without memo for small n, and bitmask otherwise
    const go = (i) => (i >= n ? 0 : Math.max(go(i + 1), nums[i] + go(i + 2)));
    if (n <= 22) return go(0);
    const memo = new Array(n + 2).fill(-1);
    const g = (i) => { if (i >= n) return 0; if (memo[i] >= 0) return memo[i]; return (memo[i] = Math.max(g(i + 1), nums[i] + g(i + 2))); };
    best = g(0);
    return best;
  },
  hidden() {
    const r = rng(7803);
    const tests = [[[1, 2, 3, 1]], [[2, 7, 9, 3, 1]], [[5]], [[0]], [[1, 2]], [[2, 1, 1, 2]], [[400, 1, 1, 400]], [[0, 0, 0]], [[3, 3, 3, 3, 3]]];
    for (const [n, hi] of [[8, 10], [20, 50], [50, 400], [100, 400], [100, 5], [100, 400]]) tests.push([arr(r, n, 0, hi)]);
    return tests;
  },
};
