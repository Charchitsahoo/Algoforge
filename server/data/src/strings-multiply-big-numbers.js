import { rng, int, str } from '../lib.js';

export default {
  slug: 'multiply-big-numbers',
  title: 'Multiply Large Numbers',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'math', 'simulation'],
  description: `Given two non-negative integers \`num1\` and \`num2\` written as decimal strings, return their product as a string. You must not convert the strings to integers directly or use a big-integer library; multiply digit by digit.`,
  constraints: ['1 <= num1.length, num2.length <= 200', 'num1 and num2 contain only digits', 'Neither has a leading zero, except the number 0 itself'],
  signature: { name: 'multiply', params: [{ name: 'num1', type: 'string' }, { name: 'num2', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['2', '3'], explanation: '2 * 3 = 6.' },
    { args: ['123', '456'], explanation: '123 * 456 = 56088.' },
    { args: ['999', '0'], explanation: 'Anything times 0 is 0.' },
  ],
  hints: [
    'Think of grade-school long multiplication.',
    'Digit i of num1 times digit j of num2 contributes to position i + j + 1 (and carries to i + j) of the result.',
    'Accumulate into an array of length m + n, then propagate carries and strip leading zeros.',
  ],
  approach: `Allocate an integer array of length m + n. For each pair of digits (i from the right of num1, j from the right of num2) add their product into position i + j + 1, then fold the carry into i + j. At the end drop leading zeros and join the digits; if nothing remains the product is 0.`,
  timeComplexity: 'O(m * n)',
  spaceComplexity: 'O(m + n)',
  solve([a, b]) {
    const m = a.length;
    const n = b.length;
    const res = new Array(m + n).fill(0);
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) {
      const p = (a.charCodeAt(i) - 48) * (b.charCodeAt(j) - 48) + res[i + j + 1];
      res[i + j + 1] = p % 10;
      res[i + j] += Math.floor(p / 10);
    }
    const s = res.join('').replace(/^0+/, '');
    return s === '' ? '0' : s;
  },
  brute([a, b]) { return (BigInt(a) * BigInt(b)).toString(); },
  hidden() {
    const r = rng(7105);
    const num = (n) => (n === 1 ? String(int(r, 0, 9)) : String(int(r, 1, 9)) + str(r, n - 1, '0123456789'));
    const tests = [['2', '3'], ['123', '456'], ['999', '0'], ['0', '0'], ['1', '1'], ['9', '9'], ['10', '10'], ['99', '99'], ['1000', '1000'], ['99999999999999999999', '99999999999999999999']];
    for (const [m, n] of [[5, 7], [30, 30], [100, 3], [200, 200], [1, 200], [150, 199]]) tests.push([num(m), num(n)]);
    tests.push(['9'.repeat(200), '9'.repeat(200)]);
    return tests;
  },
};
