import { rng, int } from '../lib.js';

export default {
  slug: 'phone-letter-combos',
  title: 'Phone Keypad Letter Combinations',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'strings', 'cartesian-product'],
  description: `On an old phone keypad each digit from \`2\` to \`9\` maps to letters: 2 → \`abc\`, 3 → \`def\`, 4 → \`ghi\`, 5 → \`jkl\`, 6 → \`mno\`, 7 → \`pqrs\`, 8 → \`tuv\`, 9 → \`wxyz\`.

Given a string \`digits\` of digits from \`2\` to \`9\`, return **every letter combination** it could represent, one letter per digit. Return the combinations in **ascending lexicographic order**. If \`digits\` is empty, return an empty list.`,
  constraints: ['0 <= digits.length <= 5', 'digits[i] is a digit from "2" to "9"'],
  signature: { name: 'letterCombinations', params: [{ name: 'digits', type: 'string' }], returns: 'string[]' },
  compare: 'exact',
  examples: [
    { args: ['23'], explanation: 'Pair each of a, b, c with each of d, e, f: nine combinations in order.' },
    { args: [''], explanation: 'No digits means no combinations.' },
    { args: ['2'], explanation: 'A single digit gives its letters.' },
  ],
  hints: [
    'Choose one letter for the first digit, then solve the rest of the digits.',
    'Keep the partial combination in a variable; when its length equals the number of digits, record it.',
    'Because each digit\'s letters are already in alphabetical order, trying them in order gives sorted output.',
  ],
  approach: `Backtracking over positions. At position i, loop over the letters of digit digits[i] in alphabetical order, append each one to the current prefix and recurse to position i + 1. When the prefix length equals digits.length, record it. Handle the empty input separately by returning an empty list. The output size is the product of the letter counts.`,
  timeComplexity: 'O(4^n * n)',
  spaceComplexity: 'O(n) recursion depth',
  solve([digits]) {
    const map = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
    if (digits.length === 0) return [];
    const out = [];
    const go = (i, cur) => {
      if (i === digits.length) { out.push(cur); return; }
      for (const ch of map[digits[i]]) go(i + 1, cur + ch);
    };
    go(0, '');
    return out;
  },
  brute([digits]) {
    const map = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
    if (digits.length === 0) return [];
    let acc = [''];
    for (const d of digits) {
      const next = [];
      for (const prefix of acc) for (const ch of map[d]) next.push(prefix + ch);
      acc = next;
    }
    return acc.sort();
  },
  hidden() {
    const r = rng(6403);
    const tests = [['23'], [''], ['2'], ['9'], ['79'], ['234'], ['7777'], ['99999'], ['22222'], ['2345'], ['5'], ['89'], ['472']];
    for (let i = 0; i < 6; i++) tests.push([Array.from({ length: int(r, 1, 5) }, () => String(int(r, 2, 9))).join('')]);
    return [...new Map(tests.map((t) => [t[0], t])).values()];
  },
};
