import { rng, int } from '../lib.js';

export default {
  slug: 'distinct-subsequences-count',
  title: 'Count Distinct Subsequences',
  topic: 'dynamic-programming',
  difficulty: 'hard',
  tags: ['dp', 'strings', 'counting', '2d-dp'],
  description: `Given two strings \`s\` and \`t\`, return the number of **distinct subsequences** of \`s\` that equal \`t\`.

Two subsequences are different when they use different **sets of positions** of \`s\`, even if the letters they spell are the same. The answer fits in a 64-bit signed integer (and in fact below 2^53 for all valid inputs).`,
  constraints: ['1 <= s.length <= 50', '1 <= t.length <= 25', 's and t consist of lowercase English letters'],
  signature: { name: 'numDistinct', params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }], returns: 'long' },
  compare: 'exact',
  examples: [
    { args: ['rabbbit', 'rabbit'], explanation: 'Choose which one of the three b-positions to skip: 3 ways.' },
    { args: ['babgbag', 'bag'], explanation: 'There are 5 position triples that spell "bag".' },
    { args: ['abc', 'abcd'], explanation: 't is longer than s, so it cannot be a subsequence.' },
  ],
  hints: [
    'Let f(i, j) be the number of ways to form the first j characters of t from the first i characters of s.',
    'If s[i-1] != t[j-1], character i of s cannot be used for position j: f(i, j) = f(i-1, j).',
    'If they match you can either use it or skip it: f(i, j) = f(i-1, j-1) + f(i-1, j). Also f(i, 0) = 1.',
  ],
  approach: `2D DP. dp[i][j] counts the ways to spell t[0..j) as a subsequence of s[0..i). There is exactly one way to spell the empty string (dp[i][0] = 1) and none to spell a nonempty t from the empty s (dp[0][j] = 0). When s[i-1] == t[j-1], the character may be used for the last letter (dp[i-1][j-1]) or skipped (dp[i-1][j]); otherwise it must be skipped. The answer is dp[n][m]. A single array iterated with j descending gives O(m) memory.`,
  timeComplexity: 'O(n * m)',
  spaceComplexity: 'O(m)',
  solve([s, t]) {
    const m = t.length;
    const dp = new Array(m + 1).fill(0);
    dp[0] = 1;
    for (let i = 0; i < s.length; i++) for (let j = m; j >= 1; j--) if (s[i] === t[j - 1]) dp[j] += dp[j - 1];
    return dp[m];
  },
  brute([s, t]) {
    const memo = new Map();
    const f = (i, j) => {
      if (j === t.length) return 1;
      if (i === s.length) return 0;
      const key = i * 100 + j;
      if (memo.has(key)) return memo.get(key);
      let v = f(i + 1, j);
      if (s[i] === t[j]) v += f(i + 1, j + 1);
      memo.set(key, v);
      return v;
    };
    return f(0, 0);
  },
  hidden() {
    const r = rng(6208);
    const tests = [['rabbbit', 'rabbit'], ['babgbag', 'bag'], ['abc', 'abcd'], ['a', 'a'], ['a', 'b'], ['aaa', 'aa'], ['abcabc', 'abc'], ['aaaaa', 'a'], ['xyz', 'zyx']];
    const word = (n, k) => Array.from({ length: n }, () => String.fromCharCode(97 + int(r, 0, k - 1))).join('');
    for (const [n, m, k] of [[10, 3, 2], [20, 5, 2], [30, 8, 3], [50, 25, 1], [50, 10, 2], [50, 25, 2], [50, 20, 3], [40, 40, 2], [50, 3, 26], [50, 12, 4]]) tests.push([word(n, k), word(m, k)]);
    return tests;
  },
};
