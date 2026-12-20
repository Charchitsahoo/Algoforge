import { rng } from '../lib.js';

export default {
  slug: 'unique-paths-obstacles',
  title: 'Grid Paths Around Obstacles',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dp', 'grid', 'counting'],
  description: `A robot starts at the top-left cell of an \`m x n\` grid and wants to reach the bottom-right cell. It can only move **right** or **down** one cell at a time.

The grid contains obstacles: \`obstacleGrid[i][j] = 1\` marks a blocked cell and \`0\` a free cell. The robot cannot enter blocked cells. Return the number of distinct paths from the top-left to the bottom-right cell. If the start or end cell is blocked, the answer is \`0\`.`,
  constraints: ['1 <= m, n <= 16', 'obstacleGrid[i][j] is 0 or 1', 'The answer fits in a 32-bit signed integer'],
  signature: { name: 'uniquePathsWithObstacles', params: [{ name: 'obstacleGrid', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], explanation: 'The center is blocked; the robot goes around it either on the right side or the left side: 2 paths.' },
    { args: [[[0, 1], [0, 0]]], explanation: 'Only the path down then right works.' },
    { args: [[[1, 0]]], explanation: 'The starting cell is blocked.' },
  ],
  hints: [
    'The number of ways to reach a cell is the number of ways to reach the cell above plus the cell to its left.',
    'A blocked cell has 0 ways.',
    'Seed the start cell with 1 (if it is free) and fill the grid row by row.',
  ],
  approach: `Let ways[i][j] be the number of paths to cell (i, j). If the cell is blocked, ways is 0. Otherwise ways[i][j] = ways[i-1][j] + ways[i][j-1], treating cells outside the grid as 0, with ways[0][0] = 1 when the start is free. The answer is ways[m-1][n-1]. A single row array is enough for O(n) space.`,
  timeComplexity: 'O(m * n)',
  spaceComplexity: 'O(n)',
  solve([g]) {
    const R = g.length;
    const C = g[0].length;
    const dp = new Array(C).fill(0);
    dp[0] = g[0][0] === 1 ? 0 : 1;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      if (g[i][j] === 1) dp[j] = 0;
      else if (j > 0) dp[j] += dp[j - 1];
    }
    return dp[C - 1];
  },
  brute([g]) {
    const R = g.length;
    const C = g[0].length;
    const memo = new Map();
    const f = (i, j) => {
      if (g[i][j] === 1) return 0;
      if (i === R - 1 && j === C - 1) return 1;
      const key = i * 100 + j;
      if (memo.has(key)) return memo.get(key);
      let v = 0;
      if (i + 1 < R) v += f(i + 1, j);
      if (j + 1 < C) v += f(i, j + 1);
      memo.set(key, v);
      return v;
    };
    return f(0, 0);
  },
  hidden() {
    const r = rng(6202);
    const tests = [[[[0]]], [[[1]]], [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], [[[0, 1], [0, 0]]], [[[1, 0]]], [[[0, 1]]], [[[0, 0], [1, 0]]], [[[0, 0], [0, 1]]], [[[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]]];
    for (const [R, C, p] of [[5, 5, 0.1], [8, 8, 0.1], [10, 12, 0.15], [16, 16, 0.0], [16, 16, 0.05], [16, 16, 0.1], [16, 16, 0.2], [1, 16, 0.0], [16, 1, 0.1], [14, 16, 0.08]]) {
      const g = Array.from({ length: R }, () => Array.from({ length: C }, () => (r() < p ? 1 : 0)));
      if (p < 0.2) { g[0][0] = 0; g[R - 1][C - 1] = 0; }
      tests.push([g]);
    }
    return tests;
  },
};
