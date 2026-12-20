import { rng, str } from '../lib.js';

export default {
  slug: 'find-all-anagrams',
  title: 'Find All Anagram Start Indices',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'sliding-window', 'counting'],
  description: `Given two strings \`s\` and \`p\`, return the start indices of every substring of \`s\` that is an anagram of \`p\`, in increasing order. Overlapping matches all count.`,
  constraints: ['1 <= s.length, p.length <= 3000', 's and p consist of lowercase English letters'],
  signature: { name: 'findAnagrams', params: [{ name: 's', type: 'string' }, { name: 'p', type: 'string' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: ['cbaebabacd', 'abc'], explanation: 'The substrings starting at 0 (cba) and 6 (bac) are anagrams of abc.' },
    { args: ['abab', 'ab'], explanation: 'ab, ba and ab at indices 0, 1 and 2 all match.' },
    { args: ['a', 'ab'], explanation: 'p is longer than s, so there is no match.' },
  ],
  hints: [
    'Every candidate window has length p.length, so slide a window of that size.',
    'Maintain letter counts of the window instead of recomputing them.',
    'Add the new character, remove the one that left, and compare 26 counters (or track a match counter).',
  ],
  approach: `Count the letters of p. Slide a window of length |p| across s, keeping its letter counts: add the entering character and remove the leaving one. After each step, if the 26 counters equal those of p, record the start index. Comparing 26 numbers is constant work, so the whole scan is linear.`,
  timeComplexity: 'O(26 n)',
  spaceComplexity: 'O(1)',
  solve([s, p]) {
    const out = [];
    if (p.length > s.length) return out;
    const need = new Array(26).fill(0);
    const have = new Array(26).fill(0);
    for (const c of p) need[c.charCodeAt(0) - 97]++;
    for (let i = 0; i < s.length; i++) {
      have[s.charCodeAt(i) - 97]++;
      if (i >= p.length) have[s.charCodeAt(i - p.length) - 97]--;
      if (i >= p.length - 1 && have.every((v, k) => v === need[k])) out.push(i - p.length + 1);
    }
    return out;
  },
  brute([s, p]) {
    const key = [...p].sort().join('');
    const out = [];
    for (let i = 0; i + p.length <= s.length; i++) if ([...s.slice(i, i + p.length)].sort().join('') === key) out.push(i);
    return out;
  },
  hidden() {
    const r = rng(7104);
    const tests = [['cbaebabacd', 'abc'], ['abab', 'ab'], ['a', 'ab'], ['a', 'a'], ['aaaaa', 'aa'], ['abcdef', 'xyz'], ['baa', 'aa'], ['aabaabaa', 'aaba']];
    for (const [n, m, al] of [[30, 3, 'ab'], [200, 4, 'abc'], [2000, 5, 'ab'], [3000, 10, 'ab'], [3000, 3, 'abc'], [3000, 400, 'a'], [3000, 3000, 'abc'], [3000, 100, 'abcdefghijklmnopqrstuvwxyz']]) tests.push([str(r, n, al), str(r, m, al)]);
    return tests;
  },
};
