import { rng, int } from '../lib.js';

export default {
  slug: 'count-islands',
  title: 'Count the Islands',
  topic: 'graphs',
  difficulty: 'medium',
  tags: ['graph', 'dfs', 'bfs', 'union-find', 'matrix'],
  description: `You are given a 2D grid of characters. A \`"1"\` is land and a \`"0"\` is water.

An island is a group of land cells connected horizontally or vertically (not diagonally). Cells outside the grid count as water.

Return the number of islands.`,
  constraints: ['1 <= rows, cols <= 100', "grid[i][j] is '0' or '1'"],
  signature: { name: 'countIslands', params: [{ name: 'grid', type: 'char[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    {
      args: [[['1', '1', '1', '1', '0'], ['1', '1', '0', '1', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '0', '0', '0']]],
      explanation: 'All the land cells are connected to each other, so there is one island.',
    },
    {
      args: [[['1', '1', '0', '0', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '1', '0', '0'], ['0', '0', '0', '1', '1']]],
      explanation: 'Three separate groups: the 2x2 block, the single cell in row 2, and the pair in row 3.',
    },
  ],
  hints: [
    'Think of every land cell as a node in a graph, with edges to the four neighbours that are also land.',
    'When you find an unvisited land cell, you have found a new island. How do you mark the entire island as visited?',
    'Run a DFS or BFS from that cell, marking every reachable land cell as visited, then add 1 to the count. Union-find also works.',
  ],
  approach: `Scan the grid. Whenever you meet a land cell that has not been visited, increase the count and flood-fill: run a DFS or BFS that visits all connected land cells in four directions and marks them. Later cells of the same island are already marked, so they do not start a new count. Each cell is visited a constant number of times. Use an explicit stack or queue (or a visited array) if you want to avoid deep recursion on large islands.`,
  timeComplexity: 'O(rows * cols)',
  spaceComplexity: 'O(rows * cols)',
  solve([grid]) {
    const g = grid.map((row) => [...row]);
    let count = 0;
    for (let i = 0; i < g.length; i++) {
      for (let j = 0; j < g[0].length; j++) {
        if (g[i][j] !== '1') continue;
        count++;
        const stack = [[i, j]];
        g[i][j] = '0';
        while (stack.length) {
          const [x, y] = stack.pop();
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const a = x + dx, b = y + dy;
            if (a >= 0 && b >= 0 && a < g.length && b < g[0].length && g[a][b] === '1') { g[a][b] = '0'; stack.push([a, b]); }
          }
        }
      }
    }
    return count;
  },
  brute([grid]) {
    // union-find: islands = land cells - successful merges
    const rows = grid.length, cols = grid[0].length;
    const parent = Array.from({ length: rows * cols }, (_, i) => i);
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    let land = 0, merges = 0;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (grid[i][j] !== '1') continue;
        land++;
        for (const [a, b] of [[i - 1, j], [i, j - 1]]) {
          if (a >= 0 && b >= 0 && grid[a][b] === '1') {
            const p = find(i * cols + j), q = find(a * cols + b);
            if (p !== q) { parent[p] = q; merges++; }
          }
        }
      }
    }
    return land - merges;
  },
  hidden() {
    const r = rng(1818);
    const g = (rows, cols, density) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => (r() < density ? '1' : '0')));
    const tests = [
      [[['0']]], [[['1']]], [[['1', '0', '1']]], [[['1'], ['0'], ['1']]], [[['1', '1'], ['1', '1']]], [[['1', '0'], ['0', '1']]],
      [[['0', '0'], ['0', '0']]], [[['1', '0', '1'], ['0', '1', '0'], ['1', '0', '1']]],
      [[['1', '1', '1'], ['0', '1', '0'], ['1', '1', '1']]],
    ];
    for (const [rows, cols, d] of [[5, 5, 0.5], [10, 8, 0.3], [20, 20, 0.45], [40, 40, 0.6], [60, 60, 0.4]]) tests.push([g(rows, cols, d)]);
    // checkerboard: every land cell is its own island
    tests.push([Array.from({ length: 30 }, (_, i) => Array.from({ length: 30 }, (_, j) => ((i + j) % 2 ? '0' : '1')))]);
    return tests;
  },
};
