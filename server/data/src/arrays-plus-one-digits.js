import { rng, int } from '../lib.js';

export default {
  slug: 'plus-one-digits',
  title: 'Plus One',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'math', 'carry'],
  description: `A non-negative integer is stored as an array of its decimal digits, most significant digit first. The number has no leading zeros (except the number 0 itself, stored as \`[0]\`). Add **one** to the number and return the digits of the result.`,
  constraints: ['1 <= digits.length <= 100', '0 <= digits[i] <= 9', 'digits has no leading zeros unless it is exactly [0]'],
  signature: { name: 'plusOne', params: [{ name: 'digits', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3]], explanation: '123 + 1 = 124.' },
    { args: [[9, 9]], explanation: '99 + 1 = 100, so the array grows by one digit.' },
    { args: [[0]], explanation: '0 + 1 = 1.' },
  ],
  hints: [
    'Work from the last digit toward the first, like adding by hand.',
    'A digit smaller than 9 just becomes one larger and you are done.',
    'A 9 becomes 0 and the carry moves left. If you run out of digits, put a 1 in front.',
  ],
  approach: `Scan from the last digit to the first. If the digit is below 9, increment it and return the array. Otherwise set it to 0 and continue with the carry. If every digit was 9, the loop ends with all zeros, so return a new array with a leading 1 followed by the zeros.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1) extra, O(n) when the length grows',
  solve([d]) {
    const a = [...d];
    for (let i = a.length - 1; i >= 0; i--) {
      if (a[i] < 9) { a[i]++; return a; }
      a[i] = 0;
    }
    return [1, ...a];
  },
  brute([d]) {
    return (BigInt(d.join('')) + 1n).toString().split('').map(Number);
  },
  hidden() {
    const r = rng(7001);
    const tests = [[[1, 2, 3]], [[9, 9]], [[0]], [[9]], [[1]], [[1, 9]], [[1, 0, 9, 9]], [[9, 9, 9, 9, 9]], [[8, 9, 9]], [[4, 3, 2, 1]]];
    for (const n of [5, 20, 50, 100]) {
      tests.push([[int(r, 1, 9), ...Array.from({ length: n - 1 }, () => int(r, 0, 9))]]);
      tests.push([[int(r, 1, 8), ...Array(n - 1).fill(9)]]);
    }
    tests.push([Array(100).fill(9)]);
    return tests;
  },
};
