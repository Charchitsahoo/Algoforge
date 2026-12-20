import { rng } from '../lib.js';

export default {
  slug: 'maximal-rectangle',
  title: 'Largest Rectangle of Ones',
  topic: 'stacks-queues',
  difficulty: 'hard',
  tags: ['monotonic-stack', 'matrix', 'dp'],
  description: `Given a binary matrix \`matrix\` filled with the characters \`"0"\` and \`"1"\`, find the largest rectangle containing only \`"1"\`s and return its **area**.`,
  constraints: ['1 <= rows, cols <= 100', 'matrix[i][j] is "0" or "1"'],
  signature: { name: 'maximalRectangle', params: [{ name: 'matrix', type: 'char[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[['1', '0', '1', '0', '0'], ['1', '0', '1', '1', '1'], ['1', '1', '1', '1', '1'], ['1', '0', '0', '1', '0']]], explanation: 'The 2 x 3 block of ones in rows 1-2, columns 2-4 has area 6.' },
    { args: [[['0']]], explanation: 'There is no 1.' },
    { args: [[['1']]], explanation: 'A single 1 has area 1.' },
  ],
  hints: [
    'Fix a bottom row and treat the column heights of consecutive ones as a histogram.',
    'The answer for that row is the largest rectangle in the histogram.',
    'Update the heights row by row (height + 1 for a 1, reset to 0 for a 0) and solve each histogram with a monotonic stack.',
  ],
  approach: `Maintain heights[j] = number of consecutive 1s ending at the current row in column j. For each row run the largest-rectangle-in-histogram algorithm with an increasing stack of indices: when a bar is lower than the top, pop and compute width * height. The best area over all rows is the answer. Total time is O(rows * cols).`,
  timeComplexity: 'O(rows * cols)',
  spaceComplexity: 'O(cols)',
  solve([m]) {
    const C = m[0].length;
    const h = new Array(C + 1).fill(0);
    let best = 0;
    for (const row of m) {
      for (let j = 0; j < C; j++) h[j] = row[j] === '1' ? h[j] + 1 : 0;
      const st = [];
      for (let j = 0; j <= C; j++) {
        while (st.length && h[st[st.length - 1]] >= h[j]) {
          const ht = h[st.pop()];
          const left = st.length ? st[st.length - 1] : -1;
          best = Math.max(best, ht * (j - left - 1));
        }
        st.push(j);
      }
    }
    return best;
  },
  brute([m]) {
    const R = m.length; const C = m[0].length;
    const pre = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0));
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) pre[i + 1][j + 1] = pre[i][j + 1] + pre[i + 1][j] - pre[i][j] + (m[i][j] === '1' ? 1 : 0);
    let best = 0;
    for (let a = 0; a < R; a++) for (let b = a; b < R; b++) for (let c = 0; c < C; c++) for (let d = c; d < C; d++) {
      const area = (b - a + 1) * (d - c + 1);
      if (area > best && pre[b + 1][d + 1] - pre[a][d + 1] - pre[b + 1][c] + pre[a][c] === area) best = area;
    }
    return best;
  },
  hidden() {
    const r = rng(7505);
    const grid = (R, C, p) => Array.from({ length: R }, () => Array.from({ length: C }, () => (r() < p ? '1' : '0')));
    const tests = [[[['1', '0', '1', '0', '0'], ['1', '0', '1', '1', '1'], ['1', '1', '1', '1', '1'], ['1', '0', '0', '1', '0']]], [[['0']]], [[['1']]], [[['1', '1'], ['1', '1']]], [[['0', '0'], ['0', '0']]], [[['1', '0'], ['0', '1']]], [[['1', '1', '1']]], [[['1'], ['1'], ['0'], ['1']]]];
    for (const [R, C, p] of [[5, 6, 0.6], [10, 10, 0.7], [20, 15, 0.8], [30, 30, 0.9], [40, 25, 0.5], [30, 40, 0.97]]) tests.push([grid(R, C, p)]);
    return tests;
  },
};
