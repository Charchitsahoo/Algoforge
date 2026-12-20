import { rng, arr } from '../lib.js';

export default {
  slug: 'best-time-single-trade',
  title: 'Best Time to Buy and Sell Once',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'greedy', 'prefix-minimum'],
  description: `\`prices[i]\` is the price of a stock on day \`i\`. You may complete **at most one** transaction: buy on one day and sell on a **later** day. Return the **maximum profit** you can make. If no profitable transaction exists, return \`0\`.`,
  constraints: ['1 <= prices.length <= 3000', '0 <= prices[i] <= 10^4'],
  signature: { name: 'maxProfit', params: [{ name: 'prices', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[7, 1, 5, 3, 6, 4]], explanation: 'Buy at 1 and sell at 6 for a profit of 5.' },
    { args: [[7, 6, 4, 3, 1]], explanation: 'Prices only fall, so no trade is profitable.' },
    { args: [[2]], explanation: 'With a single day there is nothing to sell on.' },
  ],
  hints: [
    'For a fixed selling day, which buying day is best?',
    'The cheapest price seen on any earlier day.',
    'Scan once, keeping the minimum price so far and the best profit so far.',
  ],
  approach: `One pass. Keep minPrice, the lowest price seen so far, and best, the largest profit found. For each price, update best = max(best, price - minPrice) and then minPrice = min(minPrice, price). The answer is best, which starts at 0 so a losing market returns 0.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([p]) {
    let mn = Infinity;
    let best = 0;
    for (const x of p) { best = Math.max(best, x - mn); mn = Math.min(mn, x); }
    return best;
  },
  brute([p]) {
    let best = 0;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) best = Math.max(best, p[j] - p[i]);
    return best;
  },
  hidden() {
    const r = rng(7002);
    const tests = [[[7, 1, 5, 3, 6, 4]], [[7, 6, 4, 3, 1]], [[2]], [[1, 2]], [[2, 1]], [[0, 10000]], [[3, 3, 3]], [[2, 4, 1]], [[1, 2, 4, 2, 5, 7, 2, 4, 9, 0]]];
    for (const [n, hi] of [[10, 20], [100, 100], [1000, 10000], [3000, 10000], [3000, 5]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([Array.from({ length: 3000 }, (_, i) => 10000 - (i % 3000))]);
    tests.push([Array.from({ length: 3000 }, (_, i) => Math.min(10000, i * 3))]);
    return tests;
  },
};
