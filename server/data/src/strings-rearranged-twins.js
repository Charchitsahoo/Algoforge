import { rng, int, str, shuffle } from '../lib.js';

export default {
  slug: 'rearranged-twins',
  title: 'Rearranged Twins',
  topic: 'strings',
  difficulty: 'easy',
  tags: ['string', 'counting', 'hash-map'],
  description: `Given two strings \`a\` and \`b\`, return \`true\` if \`b\` can be made by rearranging the letters of \`a\`, and \`false\` otherwise.

Both strings may be empty. Letter case matters: \`"Ab"\` and \`"ab"\` are different.`,
  constraints: ['0 <= a.length, b.length <= 5 * 10^4', 'a and b contain only English letters (upper and lower case).'],
  signature: { name: 'isRearrangement', params: [{ name: 'a', type: 'string' }, { name: 'b', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['listen', 'silent'], explanation: 'Both use the letters e, i, l, n, s, t once each.' },
    { args: ['rat', 'car'], explanation: 'The first has a "t", the second has a "c".' },
    { args: ['aab', 'abb'], explanation: 'Same letters but different counts: two a\'s versus one.' },
  ],
  hints: [
    'If the lengths differ the answer is immediately false.',
    'Two strings are rearrangements exactly when every letter appears the same number of times in both.',
    'Count letters in the first string, subtract counts for the second, and check that nothing goes negative.',
  ],
  approach: `Return false if the lengths differ. Otherwise count each character of \`a\` in a table, then walk through \`b\` decrementing the counts; if a count would drop below zero the strings differ. Equal lengths plus no negative count means every count ends at zero. Sorting both strings and comparing also works in O(n log n).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([a, b]) {
    if (a.length !== b.length) return false;
    const c = {};
    for (const ch of a) c[ch] = (c[ch] || 0) + 1;
    for (const ch of b) { if (!c[ch]) return false; c[ch]--; }
    return true;
  },
  brute([a, b]) { return [...a].sort().join('') === [...b].sort().join(''); },
  hidden() {
    const r = rng(2201);
    const A = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const tests = [['', ''], ['a', ''], ['', 'a'], ['a', 'a'], ['a', 'A'], ['ab', 'ba'], ['ab', 'bb'], ['abc', 'abcd'], ['aabbcc', 'abcabc'], ['aabbcc', 'abcabd'], ['Zz', 'zZ'], ['anagram', 'nagaram']];
    for (const n of [10, 100, 5000, 40000]) {
      const s = str(r, n, A);
      tests.push([s, shuffle(r, [...s]).join('')]);
      const t = shuffle(r, [...s]); t[int(r, 0, n - 1)] = A[int(r, 0, 51)];
      tests.push([s, t.join('')]);
    }
    return tests;
  },
};
