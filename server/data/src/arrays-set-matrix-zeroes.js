import { rng, int, arr } from '../lib.js';

export default {
  slug: 'set-matrix-zeroes',
  title: 'Zero Out Rows and Columns',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['matrix', 'in-place', 'array'],
  description: `Given an \`m x n\` integer matrix, return a matrix in which **every row and every column that contained a 0 in the input is filled entirely with 0**. All other cells keep their original values.

Zeros created by this process must not cause more rows or columns to be zeroed: decide which rows and columns to clear from the **original** matrix only. An in-place O(1) extra space solution is possible if you store the markers inside the first row and first column.`,
  constraints: ['1 <= m, n <= 40', '-10^5 <= matrix[i][j] <= 10^5'],
  signature: { name: 'setZeroes', params: [{ name: 'matrix', type: 'int[][]' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], explanation: 'The zero at row 1, column 1 clears that whole row and column.' },
    { args: [[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], explanation: 'Columns 0 and 3 and row 0 are cleared.' },
    { args: [[[7]]], explanation: 'No zeros, so nothing changes.' },
  ],
  hints: [
    'If you zero cells while scanning, you cannot tell new zeros from original zeros.',
    'First pass: record which rows and which columns contain a zero.',
    'Second pass: set a cell to 0 if its row or its column was recorded.',
  ],
  approach: `Two passes with two boolean arrays. First scan the matrix and mark rowHasZero[i] and colHasZero[j] for each original zero. Then build the result: a cell is 0 when its row or column is marked, otherwise it keeps its value. Using the first row and first column as the marker storage reduces extra space to O(1) but needs separate flags for those two lines.`,
  timeComplexity: 'O(m * n)',
  spaceComplexity: 'O(m + n)',
  solve([m]) {
    const R = m.length;
    const C = m[0].length;
    const rows = new Array(R).fill(false);
    const cols = new Array(C).fill(false);
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (m[i][j] === 0) { rows[i] = true; cols[j] = true; }
    return m.map((row, i) => row.map((v, j) => (rows[i] || cols[j] ? 0 : v)));
  },
  brute([m]) {
    const R = m.length;
    const C = m[0].length;
    const out = m.map((row) => [...row]);
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      if (m[i][j] !== 0) continue;
      for (let x = 0; x < R; x++) out[x][j] = 0;
      for (let y = 0; y < C; y++) out[i][y] = 0;
    }
    return out;
  },
  hidden() {
    const r = rng(6005);
    const tests = [[[[1]]], [[[0]]], [[[1, 0]]], [[[1], [0]]], [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], [[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], [[[0, 0], [0, 0]]], [[[1, 2], [3, 4]]], [[[1, 2, 3], [4, 0, 6], [7, 8, 0]]]];
    for (const [R, C, p] of [[5, 6, 0.1], [10, 10, 0.05], [20, 15, 0.02], [30, 40, 0.01], [40, 40, 0.0], [40, 40, 0.05], [8, 30, 0.2]]) {
      tests.push([Array.from({ length: R }, () => Array.from({ length: C }, () => (r() < p ? 0 : int(r, 1, 100000) * (r() < 0.5 ? -1 : 1))))]);
    }
    return tests;
  },
};
