import { rng, int } from '../lib.js';

export default {
  slug: 'hamming-distance',
  title: 'Hamming Distance',
  topic: 'bit-manipulation',
  difficulty: 'easy',
  tags: ['bits', 'xor', 'popcount'],
  description: `The **Hamming distance** between two integers is the number of bit positions at which their binary representations differ. Given two non-negative integers \`x\` and \`y\`, return their Hamming distance.`,
  constraints: ['0 <= x, y <= 2^31 - 1'],
  signature: { name: 'hammingDistance', params: [{ name: 'x', type: 'int' }, { name: 'y', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [1, 4], explanation: '1 is 001 and 4 is 100 in binary; they differ in two positions.' },
    { args: [3, 1], explanation: '3 is 11 and 1 is 01: only the second bit differs.' },
    { args: [0, 0], explanation: 'Identical numbers have distance 0.' },
  ],
  hints: [
    'Which operation sets a bit exactly when the two input bits differ?',
    'XOR of x and y has a 1 in every position where they differ.',
    'Count the 1 bits of the XOR, for example by repeatedly clearing the lowest set bit with n & (n - 1).',
  ],
  approach: `Compute z = x XOR y. Every set bit of z marks a position where x and y differ. Count the set bits with the loop z &= z - 1 (each iteration clears the lowest set bit) until z is zero; the number of iterations is the answer.`,
  timeComplexity: 'O(number of set bits)',
  spaceComplexity: 'O(1)',
  solve([x, y]) {
    let z = x ^ y;
    let c = 0;
    while (z) { z &= z - 1; c++; }
    return c;
  },
  brute([x, y]) {
    let c = 0;
    for (let b = 0; b < 31; b++) if (((x >> b) & 1) !== ((y >> b) & 1)) c++;
    return c;
  },
  hidden() {
    const r = rng(6505);
    const tests = [[1, 4], [3, 1], [0, 0], [0, 2147483647], [2147483647, 2147483647], [1073741824, 0], [5, 5], [255, 0], [2147483647, 1], [6, 9]];
    for (let i = 0; i < 8; i++) tests.push([int(r, 0, 2147483647), int(r, 0, 2147483647)]);
    return tests;
  },
};
