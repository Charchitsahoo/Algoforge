import { rng, int, str } from '../lib.js';

export default {
  slug: 'longest-palindrome-length',
  title: 'Longest Palindromic Substring Length',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'palindrome', 'expand-around-center'],
  description: `Given a string \`s\`, return the **length** of its longest palindromic substring.

A substring is a contiguous block of characters. A palindrome reads the same forwards and backwards. For an empty string the answer is \`0\`.`,
  constraints: ['0 <= s.length <= 1500', 's contains lowercase English letters'],
  signature: { name: 'longestPalindromeLength', params: [{ name: 's', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['babad'], explanation: '"bab" (and also "aba") is a palindrome of length 3.' },
    { args: ['cbbd'], explanation: 'The longest palindrome is "bb", of length 2.' },
    { args: ['x'], explanation: 'A single character is a palindrome.' },
  ],
  hints: [
    'Checking every substring for being a palindrome costs O(n^3). Can you reuse work?',
    'Every palindrome has a center: a character (odd length) or the gap between two characters (even length).',
    'For each of the 2n - 1 centers, expand outward while the two ends match, and track the longest.',
  ],
  approach: `Expand around centers. For each index i, expand with the left and right pointers both starting at i (odd length) and starting at i and i + 1 (even length), moving outward while the characters are equal. The length of each expansion is right - left - 1 after the loop stops. The best over all centers is the answer. A dynamic programming table over start and end also works in O(n^2) time and space.`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(1)',
  solve([s]) {
    let best = 0;
    const expand = (l, r) => {
      while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
      return r - l - 1;
    };
    for (let i = 0; i < s.length; i++) best = Math.max(best, expand(i, i), expand(i, i + 1));
    return best;
  },
  brute([s]) {
    const n = s.length;
    const pal = Array.from({ length: n }, () => new Array(n).fill(false));
    let best = 0;
    for (let len = 1; len <= n; len++) {
      for (let i = 0; i + len <= n; i++) {
        const j = i + len - 1;
        pal[i][j] = s[i] === s[j] && (len <= 2 || pal[i + 1][j - 1]);
        if (pal[i][j]) best = len;
      }
    }
    return best;
  },
  hidden() {
    const r = rng(5009);
    const tests = [[''], ['a'], ['ab'], ['aa'], ['aba'], ['abba'], ['abc'], ['abcba'], ['abcbaX'.toLowerCase()], ['forgeeksskeegfor'], ['aaaa'], ['abacdfgdcaba'], ['zzzyx']];
    for (const n of [10, 40, 200, 800, 1500]) tests.push([str(r, n, 'ab')]);
    for (const n of [30, 500]) tests.push([str(r, n, 'abcdefghij')]);
    const half = str(r, 300, 'abc');
    tests.push([str(r, 100, 'xyz') + half + [...half].reverse().join('') + str(r, 100, 'xyz')]);
    tests.push([str(r, 100, 'xyz') + half + 'q' + [...half].reverse().join('') + str(r, 100, 'xyz')]);
    tests.push(['a'.repeat(1500)]);
    return tests;
  },
};
