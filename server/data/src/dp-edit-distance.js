import { rng, str } from '../lib.js';

export default {
  slug: 'edit-distance',
  title: 'Edit Distance',
  topic: 'dynamic-programming',
  difficulty: 'hard',
  tags: ['dynamic-programming', 'string', '2d-dp'],
  description: `Given two strings \`a\` and \`b\`, return the minimum number of single-character operations needed to turn \`a\` into \`b\`. The allowed operations are:

- **insert** one character,
- **delete** one character,
- **replace** one character with another.

Either string may be empty.`,
  constraints: ['0 <= a.length, b.length <= 500', 'a and b contain only lowercase English letters.'],
  signature: { name: 'editDistance', params: [{ name: 'a', type: 'string' }, { name: 'b', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['horse', 'ros'], explanation: 'horse -> rorse (replace h with r) -> rose (delete r) -> ros (delete e): 3 operations.' },
    { args: ['intention', 'execution'], explanation: 'The minimum is 5 operations.' },
    { args: ['', 'abc'], explanation: 'Insert three characters: 3.' },
  ],
  hints: [
    'Define dp[i][j] as the cost to turn the first i characters of a into the first j characters of b.',
    'If a[i-1] == b[j-1] no operation is needed for the last characters: dp[i][j] = dp[i-1][j-1].',
    'Otherwise dp[i][j] = 1 + min(dp[i-1][j] (delete), dp[i][j-1] (insert), dp[i-1][j-1] (replace)). The base cases are dp[i][0] = i and dp[0][j] = j.',
  ],
  approach: `Fill a table of size (m + 1) x (n + 1). The first row and column hold the costs of building or erasing a prefix with only insertions or deletions. For other cells, equal characters carry the diagonal value; different characters take one more than the cheapest of the three neighbouring cells (delete, insert, replace). The answer is the bottom-right cell. Only the previous row is needed, so space can be reduced to O(n).`,
  timeComplexity: 'O(m * n)',
  spaceComplexity: 'O(min(m, n)) with rolling rows',
  solve([a, b]) {
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
      }
      prev = cur;
    }
    return prev[b.length];
  },
  brute([a, b]) {
    // top-down recursion with memoisation over suffixes
    const memo = new Map();
    const go = (i, j) => {
      if (i === a.length) return b.length - j;
      if (j === b.length) return a.length - i;
      const key = i * 1000 + j;
      if (memo.has(key)) return memo.get(key);
      const v = a[i] === b[j] ? go(i + 1, j + 1) : 1 + Math.min(go(i + 1, j), go(i, j + 1), go(i + 1, j + 1));
      memo.set(key, v);
      return v;
    };
    return go(0, 0);
  },
  hidden() {
    const r = rng(3303);
    const tests = [['horse', 'ros'], ['intention', 'execution'], ['', 'abc'], ['abc', ''], ['', ''], ['a', 'a'], ['a', 'b'], ['abc', 'abc'], ['abc', 'cba'], ['kitten', 'sitting'], ['sunday', 'saturday'], ['ab', 'ba']];
    const mutate = (s, k) => { const c = [...s]; for (let i = 0; i < k; i++) { const op = Math.floor(r() * 3); const p = Math.floor(r() * (c.length + 1)); if (op === 0) c.splice(p, 0, 'abc'[Math.floor(r() * 3)]); else if (op === 1 && c.length) c.splice(Math.min(p, c.length - 1), 1); else if (c.length) c[Math.min(p, c.length - 1)] = 'abc'[Math.floor(r() * 3)]; } return c.join(''); };
    for (const [n, k] of [[10, 3], [60, 10], [200, 30], [500, 100]]) { const s = str(r, n, 'abc'); tests.push([s, mutate(s, k)]); }
    tests.push([str(r, 300, 'abcdefghij'), str(r, 350, 'abcdefghij')], [str(r, 500, 'ab'), str(r, 500, 'ab')], ['a'.repeat(500), 'b'.repeat(500)], [str(r, 500, 'abc'), '']);
    return tests;
  },
};
