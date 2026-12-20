import { rng, arr } from '../lib.js';

export default {
  slug: 'spiral-order-matrix',
  title: 'Spiral Order',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['matrix', 'simulation'],
  description: `Given an \`m x n\` matrix, return all its elements in **spiral order**: start at the top-left cell, go right along the top row, then down the right column, then left along the bottom row, then up the left column, and keep spiraling inward until every element has been listed exactly once.`,
  constraints: ['1 <= m, n <= 30', '-100 <= matrix[i][j] <= 100'],
  signature: { name: 'spiralOrder', params: [{ name: 'matrix', type: 'int[][]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], explanation: 'Right along 1, 2, 3; down 6, 9; left 8, 7; up 4; then the center 5.' },
    { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], explanation: 'The outer ring is 1, 2, 3, 4, 8, 12, 11, 10, 9, 5; the inner row is 6, 7.' },
    { args: [[[7]]], explanation: 'A single element.' },
  ],
  hints: [
    'Keep four boundaries: top, bottom, left and right.',
    'Walk the top row, then the right column, then the bottom row, then the left column, shrinking the matching boundary after each side.',
    'After the top and right sides, check that rows or columns remain before walking back along the bottom and left, so a single row or column is not read twice.',
  ],
  approach: `Layer by layer. Maintain top, bottom, left, right. While top <= bottom and left <= right: append row top from left to right and increment top; append column right from top to bottom and decrement right; if top <= bottom append row bottom from right to left and decrement bottom; if left <= right append column left from bottom to top and increment left. The two guard checks prevent duplicates when only one row or column remains.`,
  timeComplexity: 'O(m * n)',
  spaceComplexity: 'O(1) besides output',
  solve([m]) {
    const out = [];
    let top = 0;
    let bottom = m.length - 1;
    let left = 0;
    let right = m[0].length - 1;
    while (top <= bottom && left <= right) {
      for (let j = left; j <= right; j++) out.push(m[top][j]);
      top++;
      for (let i = top; i <= bottom; i++) out.push(m[i][right]);
      right--;
      if (top <= bottom) { for (let j = right; j >= left; j--) out.push(m[bottom][j]); bottom--; }
      if (left <= right) { for (let i = bottom; i >= top; i--) out.push(m[i][left]); left++; }
    }
    return out;
  },
  brute([m]) {
    const R = m.length;
    const C = m[0].length;
    const seen = m.map((row) => row.map(() => false));
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let d = 0;
    let i = 0;
    let j = 0;
    const out = [];
    for (let k = 0; k < R * C; k++) {
      out.push(m[i][j]);
      seen[i][j] = true;
      let a = i + dirs[d][0];
      let b = j + dirs[d][1];
      if (a < 0 || b < 0 || a >= R || b >= C || seen[a][b]) { d = (d + 1) % 4; a = i + dirs[d][0]; b = j + dirs[d][1]; }
      i = a;
      j = b;
    }
    return out;
  },
  hidden() {
    const r = rng(6502);
    const tests = [[[[7]]], [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [[[1, 2, 3]]], [[[1], [2], [3]]], [[[1, 2], [3, 4]]], [[[1, 2], [3, 4], [5, 6]]]];
    for (const [R, C] of [[5, 5], [4, 7], [7, 4], [1, 30], [30, 1], [30, 30], [17, 29], [2, 30], [30, 2], [10, 10]]) tests.push([Array.from({ length: R }, () => arr(r, C, -100, 100))]);
    return tests;
  },
};
