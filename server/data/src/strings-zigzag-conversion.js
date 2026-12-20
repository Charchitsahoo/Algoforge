import { rng, int, str } from '../lib.js';

export default {
  slug: 'zigzag-conversion',
  title: 'Zigzag Conversion',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'simulation'],
  description: `Write the string \`s\` in a zigzag pattern on \`numRows\` rows: go down the rows one character at a time, then back up diagonally, and repeat. Then read the rows one by one from top to bottom and join them. Return the resulting string.

For example, \`PAYPALISHIRING\` on 3 rows is laid out as rows \`P A H N\`, \`A P L S I I G\`, \`Y I R\`, which reads \`PAHNAPLSIIGYIR\`.`,
  constraints: ['1 <= s.length <= 1000', '1 <= numRows <= 1000', 's consists of English letters and the characters , and .'],
  signature: { name: 'convert', params: [{ name: 's', type: 'string' }, { name: 'numRows', type: 'int' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['PAYPALISHIRING', 3], explanation: 'Rows are PAHN, APLSIIG and YIR; joined they give PAHNAPLSIIGYIR.' },
    { args: ['PAYPALISHIRING', 4], explanation: 'Rows are PIN, ALSIG, YAHR and PI, giving PINALSIGYAHRPI.' },
    { args: ['AB', 1], explanation: 'With one row nothing moves.' },
  ],
  hints: [
    'Track which row each character lands in as you walk through the string.',
    'The row index goes 0, 1, ..., numRows - 1, then back down to 1, and repeats.',
    'Handle numRows = 1 separately, since the direction would never be able to change.',
  ],
  approach: `Keep one string builder per row and a current row with a direction. For each character append it to its row, then move the row by the direction and flip the direction on reaching row 0 or the last row. With one row (or a row count at least the length) return s unchanged. Finally concatenate the rows.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([s, n]) {
    if (n === 1 || n >= s.length) return s;
    const rows = Array.from({ length: n }, () => '');
    let row = 0;
    let dir = 1;
    for (const c of s) {
      rows[row] += c;
      if (row === 0) dir = 1;
      else if (row === n - 1) dir = -1;
      row += dir;
    }
    return rows.join('');
  },
  brute([s, n]) {
    if (n === 1) return s;
    const cyc = 2 * n - 2;
    const idx = [...s].map((c, i) => { const m = i % cyc; return { c, row: m < n ? m : cyc - m, i }; });
    idx.sort((a, b) => a.row - b.row || a.i - b.i);
    return idx.map((x) => x.c).join('');
  },
  hidden() {
    const r = rng(7103);
    const A = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ,.';
    const tests = [['PAYPALISHIRING', 3], ['PAYPALISHIRING', 4], ['AB', 1], ['A', 1], ['A', 5], ['ABCD', 2], ['ABCDE', 4], ['ABC', 3], ['ABCDEF', 3]];
    for (const [n, k] of [[20, 2], [100, 5], [500, 7], [1000, 3], [1000, 999], [1000, 1000], [1000, 1], [999, 250]]) tests.push([str(r, n, A), k]);
    return tests;
  },
};
