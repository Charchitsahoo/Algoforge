import { rng, int } from '../lib.js';

export default {
  slug: 'kth-multiplication-table',
  title: 'Kth Smallest in a Multiplication Table',
  topic: 'binary-search',
  difficulty: 'hard',
  tags: ['binary-search', 'math', 'answer-search'],
  description: `Consider an \`m x n\` multiplication table where the cell in row \`i\` and column \`j\` (1-indexed) holds \`i * j\`. Return the \`k\`-th smallest value among all \`m * n\` entries, counting duplicates (so the sorted list has \`m * n\` entries).`,
  constraints: ['1 <= m, n <= 30000', '1 <= k <= m * n'],
  signature: { name: 'findKthNumber', params: [{ name: 'm', type: 'int' }, { name: 'n', type: 'int' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [3, 3, 5], explanation: 'The table sorted is 1,2,2,3,3,4,6,6,9, so the 5th value is 3.' },
    { args: [2, 3, 6], explanation: 'The table is 1,2,3 / 2,4,6; sorted: 1,2,2,3,4,6, the 6th is 6.' },
    { args: [1, 1, 1], explanation: 'Only the value 1.' },
  ],
  hints: [
    'You cannot build the table: it may hold up to 9 * 10^8 values.',
    'For a value v, count how many entries are <= v: row i contributes min(n, floor(v / i)).',
    'The count is monotone in v, so binary search the smallest v whose count is at least k.',
  ],
  approach: `Binary search v in [1, m * n]. Define count(v) = sum over rows i of min(n, floor(v / i)); it is the number of table entries not exceeding v. The answer is the smallest v with count(v) >= k, because that value must itself appear in the table. Each count takes O(m), so the total is O(m log(mn)).`,
  timeComplexity: 'O(m log(m n))',
  spaceComplexity: 'O(1)',
  solve([m, n, k]) {
    let lo = 1;
    let hi = m * n;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      let c = 0;
      for (let i = 1; i <= m; i++) c += Math.min(n, Math.floor(mid / i));
      if (c >= k) hi = mid; else lo = mid + 1;
    }
    return lo;
  },
  brute([m, n, k]) {
    const a = [];
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) a.push(i * j);
    a.sort((x, y) => x - y);
    return a[k - 1];
  },
  hidden() {
    const r = rng(7206);
    const tests = [[3, 3, 5], [2, 3, 6], [1, 1, 1], [1, 5, 3], [5, 1, 4], [3, 3, 1], [3, 3, 9], [9, 9, 40], [20, 30, 600]];
    for (const [m, n] of [[10, 12], [100, 100], [300, 500], [1000, 1000]]) { const t = m * n; tests.push([m, n, 1], [m, n, t], [m, n, int(r, 1, t)]); }
    return tests;
  },
};
