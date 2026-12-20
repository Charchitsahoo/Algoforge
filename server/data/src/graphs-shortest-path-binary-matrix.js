import { rng, int } from '../lib.js';

export default {
  slug: 'shortest-path-binary-matrix',
  title: 'Shortest Clear Path',
  topic: 'graphs',
  difficulty: 'medium',
  tags: ['grid', 'bfs', 'shortest-path'],
  description: `You are given an \`n x n\` binary matrix \`grid\`. A **clear path** goes from the top-left cell \`(0, 0)\` to the bottom-right cell \`(n - 1, n - 1)\`, visits only cells with value \`0\`, and moves between cells that are neighbors in **any of the 8 directions** (including diagonals).

Return the **number of cells** on the shortest clear path, counting both endpoints. If no clear path exists, return \`-1\`.`,
  constraints: ['1 <= n <= 60', 'grid[i][j] is 0 or 1'],
  signature: { name: 'shortestPathBinaryMatrix', params: [{ name: 'grid', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[0, 1], [1, 0]]], explanation: 'One diagonal step connects (0,0) to (1,1), so the path has 2 cells.' },
    { args: [[[0, 0, 0], [1, 1, 0], [1, 1, 0]]], explanation: 'The path (0,0) -> (0,1) -> (1,2) -> (2,2) uses one diagonal step and has 4 cells.' },
    { args: [[[1, 0, 0], [1, 1, 0], [1, 1, 0]]], explanation: 'The start cell is blocked, so there is no clear path.' },
  ],
  hints: [
    'All moves cost the same, so BFS finds the shortest path.',
    'If the start or the end cell is 1, the answer is -1 immediately.',
    'Store the distance (in cells) with each queue entry, and mark cells visited when you push them.',
  ],
  approach: `Breadth-first search from (0, 0) over the 8 neighbors, only entering cells equal to 0 that have not been visited. The start has distance 1. The first time the bottom-right cell is reached its distance is the shortest path length. If either endpoint is blocked or the queue empties first, return -1. For n = 1 a free cell gives 1.`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(n^2)',
  solve([g]) {
    const n = g.length;
    if (g[0][0] === 1 || g[n - 1][n - 1] === 1) return -1;
    const dist = Array.from({ length: n }, () => new Array(n).fill(0));
    dist[0][0] = 1;
    const q = [[0, 0]];
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h];
      if (x === n - 1 && y === n - 1) return dist[x][y];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        const a = x + dx;
        const b = y + dy;
        if (a >= 0 && b >= 0 && a < n && b < n && g[a][b] === 0 && dist[a][b] === 0) { dist[a][b] = dist[x][y] + 1; q.push([a, b]); }
      }
    }
    return -1;
  },
  brute([g]) {
    const n = g.length;
    if (g[0][0] === 1 || g[n - 1][n - 1] === 1) return -1;
    const INF = 1e9;
    const d = Array.from({ length: n }, () => new Array(n).fill(INF));
    d[0][0] = 1;
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (g[i][j] === 1) continue;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const a = i + dx;
          const b = j + dy;
          if (a >= 0 && b >= 0 && a < n && b < n && g[a][b] === 0 && d[a][b] + 1 < d[i][j]) { d[i][j] = d[a][b] + 1; changed = true; }
        }
      }
    }
    return d[n - 1][n - 1] >= INF ? -1 : d[n - 1][n - 1];
  },
  hidden() {
    const r = rng(6105);
    const tests = [[[[0]]], [[[1]]], [[[0, 1], [1, 0]]], [[[0, 0, 0], [1, 1, 0], [1, 1, 0]]], [[[1, 0, 0], [1, 1, 0], [1, 1, 0]]], [[[0, 0], [0, 1]]], [[[0, 1, 0], [1, 1, 1], [0, 1, 0]]], [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]]];
    for (const [n, p] of [[6, 0.3], [10, 0.4], [20, 0.35], [40, 0.4], [60, 0.3], [60, 0.45], [60, 0.0], [60, 0.55]]) {
      const g = Array.from({ length: n }, () => Array.from({ length: n }, () => (r() < p ? 1 : 0)));
      g[0][0] = 0;
      g[n - 1][n - 1] = 0;
      tests.push([g]);
    }
    return tests;
  },
};
