import { rng, int, arr } from '../lib.js';

export default {
  slug: 'min-cost-climbing-stairs',
  title: 'Cheapest Way Up the Stairs',
  topic: 'dynamic-programming',
  difficulty: 'easy',
  tags: ['dynamic-programming', '1d-dp'],
  description: `You are climbing a staircase. The array \`cost\` gives the price of standing on each step: \`cost[i]\` is what you pay when you leave step \`i\`, whether you then climb one step or two.

You may start on step 0 or on step 1. The top of the staircase is the position just **past the last step** (index \`cost.length\`). Return the minimum total cost to reach the top.`,
  constraints: ['2 <= cost.length <= 1000', '0 <= cost[i] <= 999'],
  signature: { name: 'minCostClimbing', params: [{ name: 'cost', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[10, 15, 20]], explanation: 'Start on step 1 (pay 15), then jump two steps to the top. Total 15.' },
    { args: [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], explanation: 'Stand on steps 0, 2, 4, 6, 7 and 9, which all cost 1, and skip every 100: total 6.' },
    { args: [[0, 0]], explanation: 'Both steps are free.' },
  ],
  hints: [
    'To arrive at step i you came from step i - 1 or step i - 2. Define best[i] as the minimum cost to be standing on step i before paying for it.',
    'best[i] = min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]).',
    'The answer is best[n], the top position. You only need the previous two values, so O(1) space is enough.',
  ],
  approach: `Dynamic programming over positions 0..n. Let best[0] = best[1] = 0 because you may start on either of the first two steps for free. For i from 2 to n, best[i] = min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]): you reached step i by leaving step i - 1 or step i - 2. Return best[n]. Two rolling variables replace the array.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([cost]) {
    let a = 0;
    let b = 0;
    for (let i = 2; i <= cost.length; i++) { const c = Math.min(b + cost[i - 1], a + cost[i - 2]); a = b; b = c; }
    return b;
  },
  brute([cost]) {
    const n = cost.length;
    const memo = new Map();
    // cheapest way to finish when standing at position i (top reached at i >= n)
    const go = (i) => {
      if (i >= n) return 0;
      if (memo.has(i)) return memo.get(i);
      const v = cost[i] + Math.min(go(i + 1), go(i + 2));
      memo.set(i, v);
      return v;
    };
    return Math.min(go(0), go(1));
  },
  hidden() {
    const r = rng(5048);
    const tests = [[[0, 0]], [[1, 2]], [[2, 1]], [[10, 15, 20]], [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], [[999, 999, 999]], [[5, 5, 5, 5, 5]], [[0, 999, 0, 999, 0]], [[1, 2, 3, 4]], [[7, 1, 7, 1, 7]]];
    for (const [n, hi] of [[8, 9], [30, 50], [100, 999], [400, 20], [900, 999], [1000, 999]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([Array(1000).fill(0)]);
    return tests;
  },
};
