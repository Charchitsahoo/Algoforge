import { rng, int } from '../lib.js';

export default {
  slug: 'flood-fill-region',
  title: 'Paint Bucket',
  topic: 'graphs',
  difficulty: 'easy',
  tags: ['grid', 'bfs', 'dfs', 'flood-fill'],
  description: `An image is an \`m x n\` grid of integers, where each value is the color of a pixel. You are given \`sr\`, \`sc\` (a starting pixel) and a new color \`color\`.

Starting at pixel \`(sr, sc)\`, repaint it and every pixel connected to it through **4-directional** moves (up, down, left, right) that has the **same original color** as the starting pixel. Return the repainted image.`,
  constraints: ['1 <= m, n <= 40', '0 <= image[i][j], color <= 9', '0 <= sr < m', '0 <= sc < n'],
  signature: { name: 'floodFill', params: [{ name: 'image', type: 'int[][]' }, { name: 'sr', type: 'int' }, { name: 'sc', type: 'int' }, { name: 'color', type: 'int' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2], explanation: 'The region of 1s connected to (1,1) is repainted; the bottom-right 1 is only diagonal, so it stays.' },
    { args: [[[0, 0, 0], [0, 0, 0]], 0, 0, 0], explanation: 'The new color equals the old one, so nothing changes (and a naive loop must not run forever).' },
    { args: [[[1, 2], [3, 1]], 0, 0, 5], explanation: 'The start pixel has no equal 4-neighbor, so only it changes.' },
  ],
  hints: [
    'Remember the original color of the starting pixel before painting anything.',
    'Visit neighbors with the same original color using BFS or DFS.',
    'If the new color equals the original color, return the image unchanged; otherwise repainting a pixel also acts as the visited mark.',
  ],
  approach: `Let old be the color at (sr, sc). If old equals color, return the image as it is. Otherwise run a BFS from (sr, sc): pop a pixel, paint it with color, and push each 4-neighbor inside the grid whose color is still old. Painting a pixel immediately makes it differ from old, so it is never queued twice.`,
  timeComplexity: 'O(m * n)',
  spaceComplexity: 'O(m * n)',
  solve([image, sr, sc, color]) {
    const g = image.map((row) => [...row]);
    const old = g[sr][sc];
    if (old === color) return g;
    const q = [[sr, sc]];
    g[sr][sc] = color;
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + dx;
        const b = y + dy;
        if (a >= 0 && b >= 0 && a < g.length && b < g[0].length && g[a][b] === old) { g[a][b] = color; q.push([a, b]); }
      }
    }
    return g;
  },
  brute([image, sr, sc, color]) {
    const R = image.length;
    const C = image[0].length;
    const old = image[sr][sc];
    const inReg = image.map((row) => row.map(() => false));
    inReg[sr][sc] = true;
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (inReg[i][j] || image[i][j] !== old) continue;
        if ((i > 0 && inReg[i - 1][j]) || (j > 0 && inReg[i][j - 1]) || (i + 1 < R && inReg[i + 1][j]) || (j + 1 < C && inReg[i][j + 1])) { inReg[i][j] = true; changed = true; }
      }
    }
    return image.map((row, i) => row.map((v, j) => (inReg[i][j] ? color : v)));
  },
  hidden() {
    const r = rng(6102);
    const tests = [[[[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2], [[[0, 0, 0], [0, 0, 0]], 0, 0, 0], [[[1, 2], [3, 1]], 0, 0, 5], [[[7]], 0, 0, 3], [[[7]], 0, 0, 7], [[[0, 1, 0], [1, 0, 1], [0, 1, 0]], 1, 1, 9], [[[1, 1, 1, 1]], 0, 3, 0]];
    for (const [R, C, k] of [[5, 5, 2], [10, 10, 2], [20, 20, 3], [40, 40, 2], [40, 40, 3], [30, 40, 5], [40, 40, 1]]) {
      const g = Array.from({ length: R }, () => Array.from({ length: C }, () => int(r, 0, k - 1)));
      tests.push([g, int(r, 0, R - 1), int(r, 0, C - 1), int(r, 0, 9)]);
    }
    return tests;
  },
};
