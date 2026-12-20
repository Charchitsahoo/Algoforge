import { rng, int } from '../lib.js';

export default {
  slug: 'word-search-grid',
  title: 'Word Search in a Grid',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'grid', 'dfs'],
  description: `You are given an \`m x n\` grid of characters \`board\` and a string \`word\`. Return \`true\` if \`word\` can be traced in the grid, and \`false\` otherwise.

The word is built from letters of **sequentially adjacent cells** (neighbors horizontally or vertically). The **same cell cannot be used more than once** in one word.`,
  constraints: ['1 <= m, n <= 6', '1 <= word.length <= 8', 'board and word consist of lowercase and uppercase English letters'],
  signature: { name: 'exist', params: [{ name: 'board', type: 'char[][]' }, { name: 'word', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCCED'], explanation: 'The path A(0,0), B(0,1), C(0,2), C(1,2), E(2,2), D(2,1) spells ABCCED.' },
    { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'SEE'], explanation: 'S at the end of row 1 connects to E below it, then to the next E.' },
    { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCB'], explanation: 'The second B would need the same cell as the first B.' },
  ],
  hints: [
    'Try every cell as a starting point.',
    'From a cell that matches the current letter, recursively try its four neighbors for the next letter.',
    'Mark the cell as used before recursing and unmark it when you backtrack.',
  ],
  approach: `DFS with backtracking. For each cell equal to word[0], call dfs(i, j, k) which requires board[i][j] == word[k]. If k is the last index, return true. Otherwise mark the cell visited (for example by temporarily replacing it with a sentinel), try the four neighbors for index k + 1, and restore the cell before returning. The search explores at most 4 * 3^(L-1) paths from each start cell.`,
  timeComplexity: 'O(m * n * 3^L)',
  spaceComplexity: 'O(L) recursion depth',
  solve([board, word]) {
    const R = board.length;
    const C = board[0].length;
    const used = board.map((row) => row.map(() => false));
    const dfs = (i, j, k) => {
      if (board[i][j] !== word[k]) return false;
      if (k === word.length - 1) return true;
      used[i][j] = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + dx;
        const b = j + dy;
        if (a >= 0 && b >= 0 && a < R && b < C && !used[a][b] && dfs(a, b, k + 1)) { used[i][j] = false; return true; }
      }
      used[i][j] = false;
      return false;
    };
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (dfs(i, j, 0)) return true;
    return false;
  },
  brute([board, word]) {
    // collect every string spelled by a simple path of word.length cells
    const R = board.length;
    const C = board[0].length;
    const seen = new Set();
    const walk = (i, j, vis, s) => {
      s += board[i][j];
      if (s.length === word.length) { seen.add(s); return; }
      vis.add(i * 10 + j);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + dx;
        const b = j + dy;
        if (a >= 0 && b >= 0 && a < R && b < C && !vis.has(a * 10 + b)) walk(a, b, vis, s);
      }
      vis.delete(i * 10 + j);
    };
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) walk(i, j, new Set(), '');
    return seen.has(word);
  },
  hidden() {
    const r = rng(6405);
    const B = [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']];
    const tests = [[B, 'ABCCED'], [B, 'SEE'], [B, 'ABCB'], [[['a']], 'a'], [[['a']], 'b'], [[['a', 'a']], 'aaa'], [[['a', 'b'], ['c', 'd']], 'acdb'], [[['a', 'b'], ['c', 'd']], 'abcd']];
    const letters = 'abc';
    for (const [R, C, k, len] of [[3, 3, 2, 4], [4, 4, 2, 6], [5, 5, 3, 7], [6, 6, 2, 8], [6, 6, 3, 8], [6, 6, 1, 8], [4, 6, 2, 5], [6, 6, 26, 8]]) {
      const alpha = k === 26 ? 'abcdefghijklmnopqrstuvwxyz' : letters.slice(0, k);
      const board = Array.from({ length: R }, () => Array.from({ length: C }, () => alpha[int(r, 0, alpha.length - 1)]));
      // half the time spell a real walk
      let word = '';
      if (r() < 0.5) {
        let i = int(r, 0, R - 1);
        let j = int(r, 0, C - 1);
        const vis = new Set();
        for (let t = 0; t < len; t++) {
          word += board[i][j];
          vis.add(i * 10 + j);
          const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [i + dx, j + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < R && b < C && !vis.has(a * 10 + b));
          if (!nb.length) break;
          [i, j] = nb[int(r, 0, nb.length - 1)];
        }
      } else word = Array.from({ length: len }, () => alpha[int(r, 0, alpha.length - 1)]).join('');
      tests.push([board, word]);
      tests.push([board, word.slice(0, Math.max(1, word.length - 1)) + 'z']);
    }
    return tests;
  },
};
