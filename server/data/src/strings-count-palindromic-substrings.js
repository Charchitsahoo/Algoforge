import { rng, str } from '../lib.js';

export default {
  slug: 'count-palindromic-substrings',
  title: 'Count Palindromic Substrings',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'two-pointers', 'dynamic-programming'],
  description: `Given a string \`s\`, return how many of its **substrings** are palindromes.

A substring is a contiguous run of characters. Substrings that sit at different positions count separately even when their text is the same.`,
  constraints: ['1 <= s.length <= 1000', 's contains only lowercase English letters.'],
  signature: { name: 'countPalindromicSubstrings', params: [{ name: 's', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['abc'], explanation: 'Only the three single letters are palindromes.' },
    { args: ['aaa'], explanation: 'Six: "a" three times, "aa" twice, and "aaa" once.' },
    { args: ['abba'], explanation: '"a", "b", "b", "a", "bb" and "abba" make six.' },
  ],
  hints: [
    'Checking every substring from scratch costs O(n^3). Can you reuse work?',
    'Every palindrome has a centre: one character (odd length) or the gap between two characters (even length).',
    'From each of the 2n - 1 centres, expand outward while the two ends match and count each success.',
  ],
  approach: `Treat each of the 2n - 1 possible centres separately. For a centre, extend two pointers outward as long as the characters at both ends are equal; each successful extension is one palindrome. This is O(n^2) time with O(1) extra space, and no table is needed. A DP table \`dp[i][j]\` over substrings gives the same count with O(n^2) memory.`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(1)',
  solve([s]) {
    let count = 0;
    for (let c = 0; c < 2 * s.length - 1; c++) {
      let l = c >> 1;
      let r = l + (c & 1);
      while (l >= 0 && r < s.length && s[l] === s[r]) { count++; l--; r++; }
    }
    return count;
  },
  brute([s]) {
    const n = s.length;
    const dp = Array.from({ length: n }, () => new Array(n).fill(false));
    let count = 0;
    for (let len = 1; len <= n; len++) for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1;
      dp[i][j] = s[i] === s[j] && (len < 3 || dp[i + 1][j - 1]);
      if (dp[i][j]) count++;
    }
    return count;
  },
  hidden() {
    const r = rng(2203);
    const tests = [['a'], ['ab'], ['aa'], ['abc'], ['aaa'], ['abba'], ['abcba'], ['abab'], ['racecar'], ['abcdefg'], ['aabaa'], ['zzzzzz']];
    for (const [n, al] of [[20, 'ab'], [100, 'abc'], [400, 'ab'], [1000, 'abcdefghijklmnopqrstuvwxyz']]) tests.push([str(r, n, al)]);
    tests.push(['a'.repeat(1000)], ['ab'.repeat(500)], ['a'.repeat(499) + 'b' + 'a'.repeat(500)]);
    return tests;
  },
};
