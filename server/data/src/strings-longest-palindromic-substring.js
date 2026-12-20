import { rng, str } from '../lib.js';

export default {
  slug: 'longest-palindromic-substring',
  title: 'Longest Palindromic Substring',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'expand-around-center', 'palindrome'],
  description: `Given a string \`s\`, return its **longest palindromic substring**. If several have the same maximum length, return the one that starts **earliest** in \`s\`.`,
  constraints: ['1 <= s.length <= 1000', 's consists of lowercase English letters and digits'],
  signature: { name: 'longestPalindrome', params: [{ name: 's', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['babad'], explanation: 'bab and aba both have length 3; bab starts first.' },
    { args: ['cbbd'], explanation: 'The longest palindrome is bb.' },
    { args: ['a'], explanation: 'A single character is a palindrome.' },
  ],
  hints: [
    'Every palindrome has a center: a character (odd length) or a gap between two characters (even length).',
    'From each center expand outward while the two ends match.',
    'There are 2n - 1 centers; keep the longest result, preferring the earlier start on ties.',
  ],
  approach: `Try each of the 2n - 1 centers. Expand left and right while the characters match, and record the span. Keep the best by length, replacing only when strictly longer so the earliest start wins ties (centers are visited left to right, and for equal lengths an earlier center gives an earlier start). Return the best substring.`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(1)',
  solve([s]) {
    let bs = 0;
    let bl = 1;
    const grow = (l, r) => {
      while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
      const len = r - l - 1;
      if (len > bl || (len === bl && l + 1 < bs)) { bl = len; bs = l + 1; }
    };
    for (let i = 0; i < s.length; i++) { grow(i, i); grow(i, i + 1); }
    return s.substr(bs, bl);
  },
  brute([s]) {
    let best = s[0];
    const isP = (x) => x === [...x].reverse().join('');
    for (let i = 0; i < s.length; i++) for (let j = i + best.length + 1; j <= s.length; j++) { const sub = s.slice(i, j); if (isP(sub)) best = sub; }
    return best;
  },
  hidden() {
    const r = rng(7106);
    const tests = [['babad'], ['cbbd'], ['a'], ['ab'], ['aa'], ['abc'], ['aaaa'], ['abacdfgdcaba'], ['forgeeksskeegfor'], ['abcba'], ['abba']];
    for (const [n, al] of [[20, 'ab'], [100, 'abc'], [300, 'ab'], [1000, 'ab'], [1000, 'abcdefghijklmnopqrstuvwxyz0123456789']]) tests.push([str(r, n, al)]);
    const half = str(r, 450, 'abc');
    tests.push([half + 'z' + [...half].reverse().join('')]);
    tests.push(['a'.repeat(1000)]);
    return tests;
  },
};
