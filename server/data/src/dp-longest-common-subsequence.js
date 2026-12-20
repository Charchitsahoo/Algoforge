import { rng, int } from '../lib.js';

export default {
  slug: 'longest-common-subsequence',
  title: 'Longest Common Subsequence',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dp', 'strings', '2d-dp'],
  description: `Given two strings \`text1\` and \`text2\`, return the length of their **longest common subsequence**. A subsequence is a sequence that can be obtained from a string by deleting some characters (possibly none) without changing the order of the rest. If there is no common subsequence, return \`0\`.`,
  constraints: ['1 <= text1.length, text2.length <= 300', 'Both strings consist of lowercase English letters'],
  signature: { name: 'longestCommonSubsequence', params: [{ name: 'text1', type: 'string' }, { name: 'text2', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['abcde', 'ace'], explanation: 'The longest common subsequence is "ace", of length 3.' },
    { args: ['abc', 'abc'], explanation: 'The strings are equal, so the whole string is common.' },
    { args: ['abc', 'def'], explanation: 'No letter appears in both strings.' },
  ],
  hints: [
    'Let f(i, j) be the answer for the first i characters of text1 and the first j characters of text2.',
    'If the last characters match, f(i, j) = f(i-1, j-1) + 1.',
    'Otherwise f(i, j) = max(f(i-1, j), f(i, j-1)). Fill the table from smaller prefixes to larger ones.',
  ],
  approach: `2D DP over prefixes. dp[i][j] is the LCS length of text1[0..i) and text2[0..j). When text1[i-1] == text2[j-1] the characters can be matched, so dp[i][j] = dp[i-1][j-1] + 1; otherwise skip a character from one string: dp[i][j] = max(dp[i-1][j], dp[i][j-1]). The first row and column are 0. The answer is dp[n][m]; two rolling rows reduce memory to O(min(n, m)).`,
  timeComplexity: 'O(n * m)',
  spaceComplexity: 'O(m)',
  solve([a, b]) {
    const m = b.length;
    let prev = new Array(m + 1).fill(0);
    for (let i = 1; i <= a.length; i++) {
      const cur = new Array(m + 1).fill(0);
      for (let j = 1; j <= m; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
      prev = cur;
    }
    return prev[m];
  },
  brute([a, b]) {
    const memo = new Map();
    const f = (i, j) => {
      if (i === a.length || j === b.length) return 0;
      const key = i * 1000 + j;
      if (memo.has(key)) return memo.get(key);
      const v = a[i] === b[j] ? 1 + f(i + 1, j + 1) : Math.max(f(i + 1, j), f(i, j + 1));
      memo.set(key, v);
      return v;
    };
    return f(0, 0);
  },
  hidden() {
    const r = rng(6203);
    const tests = [['abcde', 'ace'], ['abc', 'abc'], ['abc', 'def'], ['a', 'a'], ['a', 'b'], ['abcba', 'abcbcba'], ['aaaa', 'aa'], ['bl', 'yby'], ['oxcpqrsvwf', 'shmtulqrypy']];
    const word = (n, k) => Array.from({ length: n }, () => String.fromCharCode(97 + int(r, 0, k - 1))).join('');
    for (const [n, m, k] of [[10, 12, 3], [40, 50, 2], [100, 120, 4], [200, 250, 2], [300, 300, 26], [300, 300, 2], [300, 300, 3], [1, 300, 5], [300, 7, 2]]) tests.push([word(n, k), word(m, k)]);
    return tests;
  },
};
