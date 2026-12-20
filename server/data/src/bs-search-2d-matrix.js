import { rng, int, distinct } from '../lib.js';

export default {
  slug: 'search-2d-matrix',
  title: 'Search a Sorted Grid',
  topic: 'binary-search',
  difficulty: 'medium',
  tags: ['binary-search', 'matrix'],
  description: `You are given a \`matrix\` with \`m\` rows and \`n\` columns of integers with these properties:

- every row is sorted in ascending order, and
- the first number of each row is greater than the last number of the previous row.

Return \`true\` if \`target\` appears in the matrix and \`false\` otherwise. Your solution should run in O(log(m * n)) time.`,
  constraints: ['1 <= m, n <= 100', '-10^4 <= matrix[i][j], target <= 10^4', 'Rows are sorted and each row starts above the end of the row before it'],
  signature: { name: 'searchMatrix', params: [{ name: 'matrix', type: 'int[][]' }, { name: 'target', type: 'int' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], explanation: 'The value 3 is in the first row.' },
    { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], explanation: '13 falls between rows and is not present.' },
    { args: [[[5]], 5], explanation: 'A 1 x 1 matrix holding the target.' },
  ],
  hints: [
    'Because each row begins above the previous row ends, reading the grid row by row gives one long sorted list.',
    'Index k in that virtual list maps to row k / n and column k % n.',
    'Run an ordinary binary search over indices 0 .. m*n - 1.',
  ],
  approach: `Treat the matrix as a flattened sorted array of m*n values without actually copying it. Binary search over indices lo = 0 and hi = m*n - 1; for the middle index compute row = floor(mid / n) and col = mid % n, read matrix[row][col], and compare with target. This is O(log(m*n)). Another valid approach is to first binary search for the row, then within the row.`,
  timeComplexity: 'O(log(m * n))',
  spaceComplexity: 'O(1)',
  solve([matrix, target]) {
    const m = matrix.length;
    const n = matrix[0].length;
    let lo = 0;
    let hi = m * n - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const v = matrix[Math.floor(mid / n)][mid % n];
      if (v === target) return true;
      if (v < target) lo = mid + 1; else hi = mid - 1;
    }
    return false;
  },
  brute([matrix, target]) {
    for (const row of matrix) for (const v of row) if (v === target) return true;
    return false;
  },
  hidden() {
    const r = rng(5013);
    const tests = [[[[1]], 1], [[[1]], 2], [[[1, 3]], 3], [[[1], [3]], 3], [[[1], [3]], 2], [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 60], [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 1], [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 0], [[[-10000, 10000]], -10000], [[[-10000], [10000]], 10000]];
    for (const [m, n] of [[1, 50], [50, 1], [3, 4], [10, 10], [37, 53], [100, 100]]) {
      const vals = distinct(r, m * n, -10000, 10000).sort((a, b) => a - b);
      const mat = Array.from({ length: m }, (_, i) => vals.slice(i * n, (i + 1) * n));
      tests.push([mat, vals[int(r, 0, m * n - 1)]]);
      tests.push([mat, int(r, -10000, 10000)]);
    }
    return tests;
  },
};
