import { rng, int, str } from '../lib.js';

export default {
  slug: 'is-subsequence-check',
  title: 'Is It a Subsequence',
  topic: 'strings',
  difficulty: 'easy',
  tags: ['string', 'two-pointers'],
  description: `Given two strings \`s\` and \`t\`, return \`true\` if \`s\` is a **subsequence** of \`t\`, otherwise \`false\`.

A subsequence is obtained by deleting zero or more characters from a string without changing the order of the remaining ones. For example, \`"ace"\` is a subsequence of \`"abcde"\`, but \`"aec"\` is not. The empty string is a subsequence of every string.`,
  constraints: ['0 <= s.length <= 100', '0 <= t.length <= 10^4', 's and t contain only lowercase English letters'],
  signature: { name: 'isSubsequence', params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['ace', 'abcde'], explanation: 'Deleting b and d from "abcde" leaves "ace".' },
    { args: ['aec', 'abcde'], explanation: 'The letters a, e, c would have to appear in that order, but c comes before e in "abcde".' },
    { args: ['', 'xyz'], explanation: 'The empty string is a subsequence of anything.' },
  ],
  hints: [
    'You never need to go backwards in t. Try one pointer into s and one into t.',
    'Move through t. Every time t[j] equals s[i], advance i.',
    'If i reaches the end of s, every character of s was matched in order.',
  ],
  approach: `Greedy two-pointer scan. Keep i as the next unmatched index of s. Walk j over t; when t[j] equals s[i], move i forward. Matching the earliest possible occurrence of each character never hurts, so if i reaches s.length the answer is true. If t ends first, it is false.`,
  timeComplexity: 'O(|t|)',
  spaceComplexity: 'O(1)',
  solve([s, t]) {
    let i = 0;
    for (let j = 0; j < t.length && i < s.length; j++) if (t[j] === s[i]) i++;
    return i === s.length;
  },
  brute([s, t]) {
    // dynamic programming over prefixes: can[i][j] = s[0..i) is a subsequence of t[0..j)
    const can = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(false));
    for (let j = 0; j <= t.length; j++) can[0][j] = true;
    for (let i = 1; i <= s.length; i++) for (let j = 1; j <= t.length; j++) can[i][j] = can[i][j - 1] || (s[i - 1] === t[j - 1] && can[i - 1][j - 1]);
    return can[s.length][t.length];
  },
  hidden() {
    const r = rng(5006);
    const tests = [['', ''], ['', 'a'], ['a', ''], ['a', 'a'], ['a', 'b'], ['abc', 'ahbgdc'], ['axc', 'ahbgdc'], ['aa', 'a'], ['aaa', 'aabaa'], ['zz', 'zazz'], ['ba', 'ab']];
    for (const n of [20, 200, 1500, 5000]) {
      const t = str(r, n, 'abcdefgh');
      const keep = [];
      for (let i = 0; i < n && keep.length < 90; i++) if (r() < 0.05) keep.push(t[i]);
      tests.push([keep.join(''), t]);
      tests.push([str(r, int(r, 3, 40), 'abcdefgh'), t]);
    }
    tests.push(['z'.repeat(100), 'z'.repeat(99)]);
    return tests;
  },
};
