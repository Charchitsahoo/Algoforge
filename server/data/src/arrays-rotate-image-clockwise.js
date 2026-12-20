import { rng, int, arr } from '../lib.js';

export default {
  slug: 'rotate-image-clockwise',
  title: 'Rotate the Grid',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['matrix', 'simulation'],
  description: `You are given an \`n x n\` matrix of integers representing an image. Return the matrix rotated by **90 degrees clockwise**.

After a clockwise rotation, the first row of the input becomes the last column of the output (read top to bottom), the second row becomes the second-to-last column, and so on. Many interview versions ask for an in-place rotation; here you return the rotated matrix.`,
  constraints: ['1 <= n <= 40', '-1000 <= matrix[i][j] <= 1000'],
  signature: { name: 'rotateClockwise', params: [{ name: 'matrix', type: 'int[][]' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], explanation: 'The first column of the result reads 7, 4, 1, which is the first row of the input read from the bottom up.' },
    { args: [[[1, 2], [3, 4]]], explanation: 'The result is [[3,1],[4,2]].' },
    { args: [[[5]]], explanation: 'A single cell does not change.' },
  ],
  hints: [
    'Work out where the element at row i, column j ends up. Try it on a 3 x 3 example.',
    'After a clockwise rotation, element (i, j) moves to row j, column n - 1 - i.',
    'Equivalent in-place trick: transpose the matrix, then reverse each row.',
  ],
  approach: `Element (i, j) of the input lands at (j, n - 1 - i) in the output, so build a new n x n matrix and copy every element to its new place. The in-place alternative transposes the matrix (swap (i, j) with (j, i)) and then reverses every row; both are O(n^2).`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(n^2)',
  solve([m]) {
    const n = m.length;
    const out = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out[j][n - 1 - i] = m[i][j];
    return out;
  },
  brute([m]) {
    // transpose, then reverse every row
    const n = m.length;
    const t = m.map((row) => [...row]);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) [t[i][j], t[j][i]] = [t[j][i], t[i][j]];
    return t.map((row) => row.reverse());
  },
  hidden() {
    const r = rng(6004);
    const tests = [[[[1]]], [[[1, 2], [3, 4]]], [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[[0, 0], [0, 0]]], [[[-1000, 1000], [1000, -1000]]], [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]]];
    for (const n of [5, 6, 10, 17, 25, 40]) tests.push([Array.from({ length: n }, () => arr(r, n, -1000, 1000))]);
    return tests;
  },
};
