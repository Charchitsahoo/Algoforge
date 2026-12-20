import { rng, int } from '../lib.js';

export default {
  slug: 'is-power-of-two',
  title: 'Power of Two Check',
  topic: 'bit-manipulation',
  difficulty: 'easy',
  tags: ['bit-manipulation', 'math'],
  description: `Given an integer \`n\`, return \`true\` if it is a power of two, meaning there is an integer \`x >= 0\` with \`n == 2^x\`. Otherwise return \`false\`.

Try to answer without loops or recursion, using a single bit trick.`,
  constraints: ['-2^31 <= n <= 2^31 - 1'],
  signature: { name: 'isPowerOfTwo', params: [{ name: 'n', type: 'int' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [16], explanation: '16 is 2 to the power 4.' },
    { args: [6], explanation: '6 is not a power of two.' },
    { args: [1], explanation: '1 is 2 to the power 0.' },
  ],
  hints: [
    'A power of two has exactly one bit set in its binary form.',
    'Subtracting 1 from such a number flips that bit to 0 and every lower bit to 1.',
    'So n & (n - 1) clears the lowest set bit; it equals 0 for powers of two. Remember n must also be positive.',
  ],
  approach: `A positive integer is a power of two exactly when it has a single set bit. The expression n & (n - 1) removes the lowest set bit of n, so it is zero when n had only one set bit. Combine this with n > 0 to reject zero and negative numbers. Equivalent approaches are to count set bits or to repeatedly divide by two.`,
  timeComplexity: 'O(1)',
  spaceComplexity: 'O(1)',
  solve([n]) { return n > 0 && (n & (n - 1)) === 0; },
  brute([n]) {
    if (n < 1) return false;
    let p = 1;
    while (p < n) p *= 2;
    return p === n;
  },
  hidden() {
    const r = rng(5028);
    const tests = [[0], [1], [2], [3], [4], [5], [-1], [-2], [-2147483648], [2147483647], [1073741824], [1073741823], [1073741825], [1024], [1023], [-1024], [6], [8], [12], [64]];
    for (let k = 0; k < 6; k++) tests.push([int(r, -2147483648, 2147483647)]);
    for (let k = 0; k < 4; k++) tests.push([2 ** int(r, 0, 30) + [-1, 1, 0, 0][k]]);
    return tests;
  },
};
