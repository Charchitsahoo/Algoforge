import { rng, int, str, shuffle } from '../lib.js';

export default {
  slug: 'anagram-check',
  title: 'Valid Anagram',
  topic: 'strings',
  difficulty: 'easy',
  tags: ['string', 'hash-map', 'counting'],
  description: `Given two strings \`s\` and \`t\`, return \`true\` if \`t\` is an **anagram** of \`s\`, meaning it uses exactly the same letters with the same counts in any order, and \`false\` otherwise.`,
  constraints: ['1 <= s.length, t.length <= 5000', 's and t consist of lowercase English letters'],
  signature: { name: 'isAnagram', params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['listen', 'silent'], explanation: 'Both words use the letters e, i, l, n, s, t once each.' },
    { args: ['rat', 'car'], explanation: 'The letters differ: t is not in car and c is not in rat.' },
    { args: ['aab', 'abb'], explanation: 'Same letters but different counts of a and b.' },
  ],
  hints: [
    'If the lengths differ the answer is immediately false.',
    'Two strings are anagrams exactly when every letter appears equally often in both.',
    'Count letters of s with +1 and letters of t with -1 in an array of 26 counters; all must end at 0.',
  ],
  approach: `Return false when the lengths differ. Otherwise keep 26 counters: increment for each letter of s and decrement for each letter of t. If every counter ends at zero the strings have identical letter multisets, so they are anagrams. Sorting both strings and comparing also works in O(n log n).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([s, t]) {
    if (s.length !== t.length) return false;
    const c = new Array(26).fill(0);
    for (const ch of s) c[ch.charCodeAt(0) - 97]++;
    for (const ch of t) c[ch.charCodeAt(0) - 97]--;
    return c.every((x) => x === 0);
  },
  brute([s, t]) { return [...s].sort().join('') === [...t].sort().join(''); },
  hidden() {
    const r = rng(7101);
    const tests = [['listen', 'silent'], ['rat', 'car'], ['aab', 'abb'], ['a', 'a'], ['a', 'b'], ['ab', 'a'], ['abc', 'cba'], ['aaaa', 'aaab'], ['anagram', 'nagaram']];
    for (const n of [10, 100, 1000, 5000]) {
      const s = str(r, n, 'abcdefghijklmnopqrstuvwxyz');
      tests.push([s, shuffle(r, [...s]).join('')]);
      const u = shuffle(r, [...s]);
      u[0] = u[0] === 'a' ? 'b' : 'a';
      tests.push([s, u.join('')]);
    }
    return tests;
  },
};
