import { rng, int } from '../lib.js';

export default {
  slug: 'number-of-enclaves',
  title: 'Land Cells You Cannot Escape From',
  topic: 'graphs',
  difficulty: 'medium',
  tags: ['grid', 'dfs', 'bfs', 'multi-source'],
  description: `You are given an \`m x n\` binary grid where \`0\` is water and \`1\` is land. A move goes from a land cell to a **4-directionally adjacent land cell**. You may walk off the grid from any land cell on the boundary.

Return the number of land cells from which you **cannot** walk off the boundary of the grid in any number of moves.`,
  constraints: ['1 <= m, n <= 40', 'grid[i][j] is 0 or 1'],
  signature: { name: 'numEnclaves', params: [{ name: 'grid', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[0, 0, 0, 0], [1, 0, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]], explanation: 'Three land cells are enclosed; the 1 on the left edge can walk off immediately.' },
    { args: [[[0, 1, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]]], explanation: 'The whole island touches the top edge, so nothing is trapped.' },
    { args: [[[1]]], explanation: 'A single land cell on the boundary can step off the grid.' },
  ],
  hints: [
    'Counting trapped cells directly is awkward. Instead find which land cells can escape.',
    'Start a search from every land cell on the boundary and flood through connected land.',
    'The answer is the number of land cells that were never reached.',
  ],
  approach: `Multi-source BFS/DFS. Push every boundary land cell into the queue and mark it visited. Expand through 4-neighbors that are land and unvisited. Afterwards every visited cell can escape; the answer is the count of land cells that were not visited.`,
  timeComplexity: 'O(m * n)',
  spaceComplexity: 'O(m * n)',
  solve([g]) {
    const R = g.length;
    const C = g[0].length;
    const seen = g.map((row) => row.map(() => false));
    const q = [];
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (g[i][j] === 1 && (i === 0 || j === 0 || i === R - 1 || j === C - 1)) { seen[i][j] = true; q.push([i, j]); }
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + dx;
        const b = y + dy;
        if (a >= 0 && b >= 0 && a < R && b < C && g[a][b] === 1 && !seen[a][b]) { seen[a][b] = true; q.push([a, b]); }
      }
    }
    let cnt = 0;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (g[i][j] === 1 && !seen[i][j]) cnt++;
    return cnt;
  },
  brute([g]) {
    const R = g.length;
    const C = g[0].length;
    let cnt = 0;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      if (g[i][j] !== 1) continue;
      const vis = new Set([i * C + j]);
      const st = [[i, j]];
      let escapes = false;
      while (st.length && !escapes) {
        const [x, y] = st.pop();
        if (x === 0 || y === 0 || x === R - 1 || y === C - 1) { escapes = true; break; }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a = x + dx;
          const b = y + dy;
          if (g[a][b] === 1 && !vis.has(a * C + b)) { vis.add(a * C + b); st.push([a, b]); }
        }
      }
      if (!escapes) cnt++;
    }
    return cnt;
  },
  hidden() {
    const r = rng(6110);
    const tests = [[[[0, 0, 0, 0], [1, 0, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]], [[[0, 1, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]]], [[[1]]], [[[0]]], [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], [[[0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 1, 0, 1, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0]]]];
    for (const [R, C, p] of [[6, 6, 0.5], [10, 10, 0.55], [20, 20, 0.6], [40, 40, 0.6], [40, 40, 0.7], [30, 40, 0.5], [40, 40, 0.4], [40, 40, 0.95]]) {
      tests.push([Array.from({ length: R }, () => Array.from({ length: C }, () => (r() < p ? 1 : 0)))]);
    }
    return tests;
  },
};
