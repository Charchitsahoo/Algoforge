import { rng, int } from '../lib.js';

export default {
  slug: 'rotting-oranges',
  title: 'Spreading Rot',
  topic: 'graphs',
  difficulty: 'medium',
  tags: ['bfs', 'grid', 'multi-source'],
  description: `You are given a grid where each cell is:

- \`0\` for an empty cell,
- \`1\` for a fresh orange,
- \`2\` for a rotten orange.

Every minute, each fresh orange that is **adjacent (up, down, left or right)** to a rotten orange becomes rotten. Return the minimum number of minutes that must pass until no fresh orange remains. If that is impossible because some fresh orange can never be reached, return \`-1\`. If there are no fresh oranges to begin with, the answer is \`0\`.`,
  constraints: ['1 <= rows, cols <= 30', 'grid[i][j] is 0, 1 or 2'],
  signature: { name: 'minutesToRot', params: [{ name: 'grid', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], explanation: 'The rot spreads outward from the top-left corner and reaches the last orange after 4 minutes.' },
    { args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], explanation: 'The orange in the bottom-left corner has no rotten orange next to it at any time, so it never rots.' },
    { args: [[[0, 2]]], explanation: 'There are no fresh oranges, so no time needs to pass.' },
  ],
  hints: [
    'Spreading in rounds is exactly what breadth-first search does, but it starts from several cells at once.',
    'Put every initially rotten orange in the queue, then process the queue level by level. Each level is one minute.',
    'Count the fresh oranges at the start and reduce the count as they rot. If any remain at the end, return -1.',
  ],
  approach: `Multi-source BFS. Enqueue all rotten oranges and count fresh oranges. Process the queue one level at a time; for each rotten orange, turn its fresh neighbours rotten, decrement the fresh count and enqueue them. After each level that rots at least one orange, add one minute. When the queue is empty, return the minutes if no fresh orange remains, otherwise -1. Each cell is enqueued at most once.`,
  timeComplexity: 'O(rows * cols)',
  spaceComplexity: 'O(rows * cols)',
  solve([grid]) {
    const R = grid.length;
    const C = grid[0].length;
    const g = grid.map((row) => [...row]);
    let q = [];
    let fresh = 0;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { if (g[i][j] === 2) q.push([i, j]); else if (g[i][j] === 1) fresh++; }
    let minutes = 0;
    while (q.length && fresh) {
      const next = [];
      for (const [i, j] of q) for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di;
        const b = j + dj;
        if (a >= 0 && a < R && b >= 0 && b < C && g[a][b] === 1) { g[a][b] = 2; fresh--; next.push([a, b]); }
      }
      q = next;
      minutes++;
    }
    return fresh ? -1 : minutes;
  },
  brute([grid]) {
    let g = grid.map((row) => [...row]);
    const R = g.length;
    const C = g[0].length;
    let minutes = 0;
    for (;;) {
      if (!g.some((row) => row.includes(1))) return minutes;
      const ng = g.map((row) => [...row]);
      let changed = false;
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (g[i][j] !== 1) continue;
        if ((i > 0 && g[i - 1][j] === 2) || (i < R - 1 && g[i + 1][j] === 2) || (j > 0 && g[i][j - 1] === 2) || (j < C - 1 && g[i][j + 1] === 2)) { ng[i][j] = 2; changed = true; }
      }
      if (!changed) return -1;
      g = ng;
      minutes++;
    }
  },
  hidden() {
    const r = rng(5045);
    const tests = [[[[0]]], [[[1]]], [[[2]]], [[[0, 2]]], [[[2, 1]]], [[[1, 2]]], [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], [[[2, 0, 1]]], [[[1, 1, 1], [1, 2, 1], [1, 1, 1]]], [[[2, 2], [2, 2]]]];
    for (const [R, C, pe, pf] of [[3, 3, 0.2, 0.5], [6, 8, 0.2, 0.6], [12, 12, 0.1, 0.8], [20, 25, 0.05, 0.9], [30, 30, 0.02, 0.97], [30, 30, 0.3, 0.6]]) {
      for (let k = 0; k < 2; k++) {
        tests.push([Array.from({ length: R }, () => Array.from({ length: C }, () => { const v = r(); return v < pe ? 0 : v < pe + pf ? 1 : 2; }))]);
      }
    }
    // a single rotten orange at one end of a long fresh snake
    tests.push([[Array.from({ length: 30 }, (_, j) => (j === 0 ? 2 : 1))]]);
    tests.push([Array.from({ length: 30 }, (_, i) => Array.from({ length: 30 }, (_, j) => (i === 0 && j === 0 ? 2 : 1)))]);
    return tests;
  },
};
