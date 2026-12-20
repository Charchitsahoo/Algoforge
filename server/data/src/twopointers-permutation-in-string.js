import { rng, str, shuffle } from '../lib.js';

export default {
  slug: 'permutation-in-string',
  title: 'Permutation in String',
  topic: 'two-pointers-sliding-window',
  difficulty: 'medium',
  tags: ['sliding-window', 'string', 'counting'],
  description: `Given two strings \`s1\` and \`s2\`, return \`true\` if \`s2\` contains a **permutation** of \`s1\` as a contiguous substring, that is, some substring of \`s2\` uses exactly the same letters with the same counts as \`s1\`.`,
  constraints: ['1 <= s1.length, s2.length <= 5000', 's1 and s2 consist of lowercase English letters'],
  signature: { name: 'checkInclusion', params: [{ name: 's1', type: 'string' }, { name: 's2', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['ab', 'eidbaooo'], explanation: 'The substring ba (positions 3-4) is a permutation of ab.' },
    { args: ['ab', 'eidboaoo'], explanation: 'No two adjacent letters are a permutation of ab.' },
    { args: ['a', 'a'], explanation: 'The strings are equal.' },
  ],
  hints: [
    'A permutation has the same length as s1, so only windows of that length matter.',
    'Slide a window over s2 and maintain 26 letter counts.',
    'Compare the window counts with the counts of s1 after each step.',
  ],
  approach: `Count letters of s1. Slide a window of length |s1| across s2, adding the entering letter and removing the leaving one. Whenever all 26 window counts equal those of s1, return true. If the window never matches (or s1 is longer than s2) return false.`,
  timeComplexity: 'O(26 n)',
  spaceComplexity: 'O(1)',
  solve([a, b]) {
    if (a.length > b.length) return false;
    const need = new Array(26).fill(0); const have = new Array(26).fill(0);
    for (const c of a) need[c.charCodeAt(0) - 97]++;
    for (let i = 0; i < b.length; i++) {
      have[b.charCodeAt(i) - 97]++;
      if (i >= a.length) have[b.charCodeAt(i - a.length) - 97]--;
      if (i >= a.length - 1 && have.every((v, k) => v === need[k])) return true;
    }
    return false;
  },
  brute([a, b]) {
    const key = [...a].sort().join('');
    for (let i = 0; i + a.length <= b.length; i++) if ([...b.slice(i, i + a.length)].sort().join('') === key) return true;
    return false;
  },
  hidden() {
    const r = rng(7703);
    const tests = [['ab', 'eidbaooo'], ['ab', 'eidboaoo'], ['a', 'a'], ['a', 'b'], ['ab', 'a'], ['abc', 'ccccbbbbaaaa'], ['adc', 'dcda'], ['hello', 'ooolleoooleh']];
    for (const [n, m, al] of [[3, 30, 'abcdef'], [10, 200, 'ab'], [50, 1000, 'abc'], [100, 5000, 'abcdefghijklmnopqrstuvwxyz'], [2000, 5000, 'ab']]) {
      const s1 = str(r, n, al);
      const s2 = str(r, m, al);
      tests.push([s1, s2]);
      const p = shuffle(r, [...s1]).join('');
      const k = Math.floor(r() * (m - n + 1));
      tests.push([s1, s2.slice(0, k) + p + s2.slice(k + n)]);
    }
    return tests;
  },
};
