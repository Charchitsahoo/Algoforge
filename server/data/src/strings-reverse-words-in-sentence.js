import { rng, int, str } from '../lib.js';

export default {
  slug: 'reverse-words-in-sentence',
  title: 'Reverse the Words',
  topic: 'strings',
  difficulty: 'easy',
  tags: ['string', 'parsing'],
  description: `Given a string \`s\`, return a string made of the words of \`s\` in **reverse order**, separated by exactly one space.

A word is a maximal run of non-space characters. The input may contain leading spaces, trailing spaces, and several spaces between words. The result must not have leading or trailing spaces, and must have a single space between words. If \`s\` has no words, return the empty string.`,
  constraints: ['0 <= s.length <= 10^4', 's contains English letters (upper and lower case), digits and the space character'],
  signature: { name: 'reverseWords', params: [{ name: 's', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['the sky is blue'], explanation: 'The four words appear in reverse order.' },
    { args: ['  hello   world  '], explanation: 'Extra spaces are dropped, leaving "world hello".' },
    { args: ['   '], explanation: 'There are no words, so the result is empty.' },
  ],
  hints: [
    'First work out how to pull the words out of the string, ignoring runs of spaces.',
    'Collect the words in a list, reverse the list, then join with a single space.',
    'If your language has a split that treats runs of spaces as one separator, it does most of the work.',
  ],
  approach: `Scan the string and collect every maximal run of non-space characters as a word. Reverse the list of words and join them with a single space. Scanning from the right end and appending each word as you meet it gives the reversed order directly without reversing a list.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([s]) {
    const words = [];
    let cur = '';
    for (const ch of s) {
      if (ch === ' ') { if (cur) { words.push(cur); cur = ''; } } else cur += ch;
    }
    if (cur) words.push(cur);
    return words.reverse().join(' ');
  },
  brute([s]) {
    // walk from the right end and emit words as they are found
    const out = [];
    let end = s.length;
    for (let i = s.length - 1; i >= -1; i--) {
      if (i === -1 || s[i] === ' ') {
        if (end - (i + 1) > 0) out.push(s.slice(i + 1, end));
        end = i;
      }
    }
    return out.join(' ');
  },
  hidden() {
    const r = rng(5007);
    const tests = [[''], [' '], ['a'], [' a'], ['a '], ['a b'], ['a  b'], ['  a   b   c  '], ['Hello World 42'], ['one'], ['   multiple   spaces   here   ']];
    const mk = (n, sp) => { const parts = []; for (let i = 0; i < n; i++) parts.push(' '.repeat(int(r, sp ? 0 : 1, sp ? 4 : 1)) + str(r, int(r, 1, 8), 'abcXYZ0129')); return parts.join('').slice(0); };
    for (const n of [3, 10, 60, 300, 1000]) { tests.push([mk(n, true)]); tests.push([' '.repeat(int(r, 0, 3)) + mk(n, false) + ' '.repeat(int(r, 0, 3))]); }
    return tests;
  },
};
