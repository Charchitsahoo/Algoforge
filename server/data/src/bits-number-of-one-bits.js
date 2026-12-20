import { rng, int } from '../lib.js';

export default {
  slug: 'number-of-one-bits',
  title: 'Count the Set Bits',
  topic: 'bit-manipulation',
  difficulty: 'easy',
  tags: ['bit-manipulation'],
  description: `Given a non-negative 31-bit integer \`n\`, return the number of \`1\` bits in its binary representation (also called the Hamming weight).`,
  constraints: ['0 <= n <= 2^31 - 1'],
  signature: { name: 'hammingWeight', params: [{ name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [11], explanation: '11 is 1011 in binary, which has three 1 bits.' },
    { args: [128], explanation: '128 is 10000000, a single 1 bit.' },
    { args: [0], explanation: 'Zero has no set bits.' },
  ],
  hints: [
    'Check the lowest bit with n & 1, then shift right.',
    'Repeat until n becomes 0.',
    'A faster trick is n & (n - 1), which clears the lowest set bit each time.',
  ],
  approach: `Loop while n is non-zero: apply n = n & (n - 1), which removes the lowest set bit, and increment a counter. The loop runs once per set bit, so at most 31 times. Shifting and testing n & 1 works equally well.`,
  timeComplexity: 'O(number of set bits)',
  spaceComplexity: 'O(1)',
  solve([n]) { let c = 0; while (n) { n &= n - 1; c++; } return c; },
  brute([n]) { return n.toString(2).split('').filter((x) => x === '1').length; },
  hidden() {
    const r = rng(7801);
    const tests = [[11], [128], [0], [1], [2], [3], [2147483647], [2147483646], [1073741824], [255], [256], [1431655765]];
    for (let i = 0; i < 6; i++) tests.push([int(r, 0, 2147483647)]);
    return tests;
  },
};
