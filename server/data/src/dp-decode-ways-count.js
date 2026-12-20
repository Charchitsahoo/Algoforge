import { rng, int } from '../lib.js';

export default {
  slug: 'decode-ways-count',
  title: 'Ways to Decode a Message',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dp', 'strings', 'counting'],
  description: `A message of letters is encoded with the mapping \`'A' -> "1"\`, \`'B' -> "2"\`, ..., \`'Z' -> "26"\`. To decode a digit string, split it into groups where each group is one of the codes \`"1"\` to \`"26"\` (no leading zeros allowed, so \`"06"\` is not a valid code).

Given a string \`s\` of digits, return the number of different ways to decode it. If it cannot be decoded at all, return \`0\`. The answer fits in a 32-bit signed integer.`,
  constraints: ['1 <= s.length <= 40', 's contains only digits and may contain leading zeros'],
  signature: { name: 'numDecodings', params: [{ name: 's', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['12'], explanation: '"12" decodes as "AB" (1, 2) or "L" (12).' },
    { args: ['226'], explanation: '"BZ" (2, 26), "VF" (22, 6) and "BBF" (2, 2, 6).' },
    { args: ['06'], explanation: '"06" is not a valid code and a lone "0" has no letter, so there are no decodings.' },
  ],
  hints: [
    'Let ways[i] be the number of decodings of the first i characters.',
    'A single digit 1-9 extends ways[i-1]. A two-digit group 10-26 extends ways[i-2].',
    'A digit "0" can only be used as the second digit of "10" or "20".',
  ],
  approach: `Fibonacci-like DP. ways[0] = 1. For position i (1-based), start from 0; if s[i-1] is not '0' add ways[i-1]; if the two characters s[i-2..i) form a number from 10 to 26 add ways[i-2]. The answer is ways[n]. Only the last two values are needed, so O(1) space is enough.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([s]) {
    let a = 1;
    let b = s[0] === '0' ? 0 : 1;
    for (let i = 2; i <= s.length; i++) {
      let c = 0;
      if (s[i - 1] !== '0') c += b;
      const two = Number(s.slice(i - 2, i));
      if (s[i - 2] !== '0' && two <= 26) c += a;
      a = b;
      b = c;
    }
    return b;
  },
  brute([s]) {
    const memo = new Map();
    const f = (i) => {
      if (i === s.length) return 1;
      if (s[i] === '0') return 0;
      if (memo.has(i)) return memo.get(i);
      let v = f(i + 1);
      if (i + 1 < s.length && Number(s.slice(i, i + 2)) <= 26) v += f(i + 2);
      memo.set(i, v);
      return v;
    };
    return f(0);
  },
  hidden() {
    const r = rng(6205);
    const tests = [['12'], ['226'], ['06'], ['0'], ['1'], ['10'], ['27'], ['100'], ['2101'], ['11106'], ['230'], ['2611055971756562']];
    for (const [n, digits] of [[10, '0123456789'], [20, '12'], [30, '1212126'], [40, '1'], [40, '12'], [40, '1230'], [40, '1226'], [35, '0123456789'], [40, '12610']]) {
      tests.push([Array.from({ length: n }, () => digits[int(r, 0, digits.length - 1)]).join('')]);
    }
    return tests;
  },
};
