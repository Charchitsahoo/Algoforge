import { rng, int, str } from '../lib.js';

export default {
  slug: 'shared-prefix',
  title: 'Longest Shared Prefix',
  topic: 'strings',
  difficulty: 'easy',
  tags: ['string'],
  description: `Given an array of strings \`strs\`, return the longest string that is a prefix of **every** string in the array. If there is no common prefix, return the empty string \`""\`.`,
  constraints: ['1 <= strs.length <= 200', '0 <= strs[i].length <= 200', 'strs[i] contains only lowercase English letters.'],
  signature: { name: 'longestSharedPrefix', params: [{ name: 'strs', type: 'string[]' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: [['flower', 'flow', 'flight']], explanation: 'All three begin with "fl".' },
    { args: [['dog', 'racecar', 'car']], explanation: 'The words share no first letter, so the prefix is empty.' },
    { args: [['same', 'same']], explanation: 'Identical words share the entire word.' },
  ],
  hints: [
    'The shared prefix can never be longer than the shortest string.',
    'Compare the strings column by column: the first column where any string differs ends the prefix.',
    'Stop as soon as a string is too short or has a different character at that column.',
  ],
  approach: `Take the first string as a candidate and scan its characters by position i. For each position check that every other string has length greater than i and the same character there. The first failure ends the prefix, and everything before it is the answer. Worst case this reads every character once.`,
  timeComplexity: 'O(total characters)',
  spaceComplexity: 'O(1)',
  solve([strs]) {
    const first = strs[0];
    for (let i = 0; i < first.length; i++) for (const s of strs) if (i >= s.length || s[i] !== first[i]) return first.slice(0, i);
    return first;
  },
  brute([strs]) {
    let p = strs[0];
    while (!strs.every((s) => s.startsWith(p))) p = p.slice(0, -1);
    return p;
  },
  hidden() {
    const r = rng(2202);
    const tests = [[['a']], [['']], [['', 'a']], [['a', 'a']], [['ab', 'a']], [['abc', 'abd', 'abe']], [['abc', 'ab', 'abcd']], [['x', 'y']], [['prefix', 'prefixes', 'pre']], [['aaa', 'aaa', 'aab']], [['same', 'same', 'same']], [['b', 'ab']]];
    for (const [k, n, shared] of [[5, 8, 3], [30, 40, 25], [100, 200, 150], [200, 200, 200], [200, 200, 0], [50, 100, 99]]) {
      const p = str(r, shared, 'abc');
      tests.push([Array.from({ length: k }, () => p + str(r, int(r, 0, n - shared), 'abc'))]);
    }
    return tests;
  },
};
