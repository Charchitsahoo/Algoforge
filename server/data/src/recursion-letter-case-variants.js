import { rng, int, str } from '../lib.js';

export default {
  slug: 'letter-case-variants',
  title: 'Every Letter Case',
  topic: 'recursion-backtracking',
  difficulty: 'easy',
  tags: ['backtracking', 'recursion', 'string'],
  description: `Given a string \`s\`, you can change each **letter** to lower case or upper case independently. Digits stay as they are.

Return every distinct string you can make, sorted in ascending order by character code (so every digit comes before every upper case letter, and upper case letters come before lower case letters).`,
  constraints: ['1 <= s.length <= 12', 's contains English letters and digits', 'The number of letters in s is at most 10'],
  signature: { name: 'letterCaseVariants', params: [{ name: 's', type: 'string' }], returns: 'string[]' },
  compare: 'exact',
  examples: [
    { args: ['a1b'], explanation: 'Two letters give 4 variants: "A1B", "A1b", "a1B", "a1b" in sorted order.' },
    { args: ['3z4'], explanation: 'One letter gives two variants.' },
    { args: ['12'], explanation: 'No letters, so there is only one string.' },
  ],
  hints: [
    'Every letter has exactly two choices and every digit has one. How many results does that give?',
    'Process the string from left to right. At a letter, branch twice: once with lower case and once with upper case.',
    'Collect the finished strings and sort them at the end to match the required order.',
  ],
  approach: `Backtracking over positions. At position i, if the character is a digit, append it and recurse. If it is a letter, recurse once with its lower case form and once with its upper case form. When i reaches the end of the string, store the built string. There are 2^L results where L is the number of letters; sort them at the end.`,
  timeComplexity: 'O(n * 2^L)',
  spaceComplexity: 'O(n * 2^L)',
  solve([s]) {
    const out = [];
    const go = (i, cur) => {
      if (i === s.length) { out.push(cur); return; }
      const c = s[i];
      if (/[a-zA-Z]/.test(c)) { go(i + 1, cur + c.toLowerCase()); go(i + 1, cur + c.toUpperCase()); } else go(i + 1, cur + c);
    };
    go(0, '');
    return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  },
  brute([s]) {
    const idx = [];
    for (let i = 0; i < s.length; i++) if (/[a-zA-Z]/.test(s[i])) idx.push(i);
    const set = new Set();
    for (let mask = 0; mask < 1 << idx.length; mask++) {
      const a = [...s];
      idx.forEach((p, b) => { a[p] = mask & (1 << b) ? a[p].toUpperCase() : a[p].toLowerCase(); });
      set.add(a.join(''));
    }
    return [...set].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  },
  hidden() {
    const r = rng(5024);
    const tests = [['a'], ['A'], ['1'], ['a1'], ['1a'], ['ab'], ['aB'], ['AA'], ['a1b2'], ['12345'], ['z9Z'], ['abc'], ['0a0b0c0']];
    for (const [n, lets] of [[10, 10], [12, 10], [12, 6], [8, 3]]) {
      let s = '';
      let used = 0;
      for (let i = 0; i < n; i++) { if (used < lets && (n - i <= lets - used || r() < 0.7)) { s += str(r, 1, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'); used++; } else s += str(r, 1, '0123456789'); }
      tests.push([s]);
    }
    return tests;
  },
};
