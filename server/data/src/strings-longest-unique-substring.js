import { rng, int, str } from '../lib.js';

export default {
  slug: 'longest-unique-substring',
  title: 'Longest Substring Without Repeats',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'sliding-window', 'hash-map'],
  description: `Given a string \`s\`, return the length of the longest contiguous substring in which no character appears twice.

A substring must be made of characters that are next to each other in \`s\`. Picking characters from different places (a subsequence) does not count.`,
  constraints: ['0 <= s.length <= 5 * 10^4', 's contains letters, digits, symbols and spaces.'],
  signature: { name: 'longestUniqueSubstring', params: [{ name: 's', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['abcabcbb'], explanation: 'The substring "abc" has length 3 and no repeated character.' },
    { args: ['bbbbb'], explanation: 'Every character is the same, so the best you can do is length 1.' },
    { args: ['pwwkew'], explanation: 'The substring "wke" has length 3. "pwke" would be a subsequence, which does not count.' },
  ],
  hints: [
    'Checking every substring is O(n^2) or worse. Think about a window that only ever moves forward.',
    'Grow the window to the right. When the new character is already inside it, the left side must move.',
    'Remember the last index where each character appeared, so the left edge can jump right past the earlier copy.',
  ],
  approach: `Slide a window \`[left, right]\`. Keep a map from each character to the index where it was last seen. For every \`right\`, if the character was seen at an index \`>= left\`, move \`left\` to one past that index. Then record \`right - left + 1\` as a candidate. Each index enters and leaves the window once, giving O(n) time with a map bounded by the alphabet size.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(k) for an alphabet of k characters',
  solve([s]) {
    const last = new Map();
    let left = 0, best = 0;
    for (let right = 0; right < s.length; right++) {
      if (last.has(s[right]) && last.get(s[right]) >= left) left = last.get(s[right]) + 1;
      last.set(s[right], right);
      best = Math.max(best, right - left + 1);
    }
    return best;
  },
  brute([s]) {
    let best = 0;
    for (let i = 0; i < s.length; i++) {
      const seen = new Set();
      for (let j = i; j < s.length; j++) {
        if (seen.has(s[j])) break;
        seen.add(s[j]);
        best = Math.max(best, j - i + 1);
      }
    }
    return best;
  },
  hidden() {
    const r = rng(606);
    const tests = [
      [''], [' '], ['a'], ['au'], ['aab'], ['dvdf'], ['abba'], ['tmmzuxt'], ['abcdefg'], ['aaaaaa'], ['ab ab'], ['a1!a1!b2@'],
      ['abcbdefgc'], ['nfpdmpi'],
    ];
    for (const [n, alpha] of [[12, 'abc'], [40, 'abcdefg'], [200, 'abcdefghij1234'], [3000, 'ab'], [4000, 'abcdefghijklmnopqrstuvwxyz']]) tests.push([str(r, n, alpha)]);
    const all = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
    tests.push([all + all], [all.repeat(20)], ['x'.repeat(5000)]);
    return tests;
  },
};
