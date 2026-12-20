import { rng, arr, int } from '../lib.js';

export default {
  slug: 'ship-capacity',
  title: 'Least Ship Capacity',
  topic: 'binary-search',
  difficulty: 'medium',
  tags: ['binary-search', 'answer-search', 'greedy'],
  description: `Packages with weights \`weights[i]\` must be shipped **in the given order** within \`days\` days. Each day the ship is loaded with consecutive packages, and the total weight loaded that day cannot exceed the ship's capacity. Return the **smallest capacity** that lets all packages be shipped within \`days\` days.`,
  constraints: ['1 <= days <= weights.length <= 5000', '1 <= weights[i] <= 500'],
  signature: { name: 'shipWithinDays', params: [{ name: 'weights', type: 'int[]' }, { name: 'days', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5], explanation: 'Capacity 15 works: [1..5], [6,7], [8], [9], [10].' },
    { args: [[3, 2, 2, 4, 1, 4], 3], explanation: 'Capacity 6 works: [3,2], [2,4], [1,4].' },
    { args: [[1, 2, 3, 1, 1], 4], explanation: 'Capacity 3 works: [1,2], [3], [1,1] fits in 3 days.' },
  ],
  hints: [
    'The capacity must be at least the heaviest package.',
    'If capacity c works, any larger capacity also works.',
    'Binary search c, using a greedy simulation to count the days needed.',
  ],
  approach: `Binary search the capacity between max(weights) and sum(weights). For a candidate c, simulate: add packages to the current day until the next one would exceed c, then start a new day; count days. If the count is at most days, c is feasible so search lower, otherwise higher. The first feasible c is the answer.`,
  timeComplexity: 'O(n log(sum))',
  spaceComplexity: 'O(1)',
  solve([w, days]) {
    const need = (c) => { let d = 1; let cur = 0; for (const x of w) { if (cur + x > c) { d++; cur = 0; } cur += x; } return d; };
    let lo = Math.max(...w);
    let hi = w.reduce((a, b) => a + b, 0);
    while (lo < hi) { const m = (lo + hi) >> 1; if (need(m) <= days) hi = m; else lo = m + 1; }
    return lo;
  },
  brute([w, days]) {
    for (let c = Math.max(...w); ; c++) {
      let d = 1; let cur = 0;
      for (const x of w) { if (cur + x > c) { d++; cur = 0; } cur += x; }
      if (d <= days) return c;
    }
  },
  hidden() {
    const r = rng(7204);
    const tests = [[[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5], [[3, 2, 2, 4, 1, 4], 3], [[1, 2, 3, 1, 1], 4], [[5], 1], [[1, 1, 1, 1], 1], [[1, 1, 1, 1], 4], [[500, 1, 500], 2]];
    for (const [n, hi, d] of [[10, 10, 3], [100, 50, 7], [500, 500, 20], [2000, 500, 100], [3000, 10, 3000], [3000, 500, 1], [500, 3, 250]]) tests.push([arr(r, n, 1, hi), d]);
    return tests;
  },
};
