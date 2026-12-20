import { rng, int } from '../lib.js';

export default {
  slug: 'add-without-plus',
  title: 'Add Without Plus',
  topic: 'bit-manipulation',
  difficulty: 'medium',
  tags: ['bit-manipulation', 'math'],
  description: `Given two 32-bit signed integers \`a\` and \`b\`, return \`a + b\` **without using the \`+\` or \`-\` operators**. You may use bitwise operators (\`&\`, \`|\`, \`^\`, \`~\`, \`<<\`, \`>>\`).

The true sum is guaranteed to fit in a 32-bit signed integer, and negative numbers are allowed.`,
  constraints: ['-2^31 <= a, b <= 2^31 - 1', '-2^31 <= a + b <= 2^31 - 1'],
  signature: { name: 'addWithoutPlus', params: [{ name: 'a', type: 'int' }, { name: 'b', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [1, 2], explanation: '1 + 2 = 3.' },
    { args: [-2, 3], explanation: 'Negative numbers work through two\'s complement: -2 + 3 = 1.' },
    { args: [0, 0], explanation: 'The sum of zeros is zero.' },
  ],
  hints: [
    'Adding two bits gives a sum bit (XOR) and a carry bit (AND). The carry belongs one position to the left.',
    'a ^ b is the sum without carries, and (a & b) << 1 is the carries. The real sum is their sum, so repeat the idea.',
    'Loop with a = a ^ b and b = carry until the carry is 0. Keep everything in 32-bit signed integers.',
  ],
  approach: `Repeat: \`carry = (a & b) << 1\`, \`a = a ^ b\`, \`b = carry\`, until \`b\` is zero. Each round pushes the carries at least one bit further left, so after at most 32 rounds there is nothing left to carry. Two's complement makes the same loop work for negative numbers as long as the arithmetic stays in 32 bits.`,
  timeComplexity: 'O(32)',
  spaceComplexity: 'O(1)',
  solve([a, b]) {
    let x = a | 0;
    let y = b | 0;
    while (y !== 0) {
      const carry = (x & y) << 1;
      x = (x ^ y) | 0;
      y = carry | 0;
    }
    return x;
  },
  brute([a, b]) { return a + b; },
  hidden() {
    const r = rng(2803);
    const tests = [[1, 2], [-2, 3], [0, 0], [5, -5], [-1, -1], [-1, 1], [2147483647, 0], [-2147483648, 0], [2147483647, -2147483648], [1073741824, 1073741823], [-1073741824, -1073741824], [123456789, 987654321], [-100, -200], [7, 8], [1024, -1]];
    for (let i = 0; i < 8; i++) {
      const a = int(r, -1000000000, 1000000000);
      const b = int(r, -1000000000, 1000000000);
      tests.push([a, b]);
    }
    for (const t of tests) { const s = t[0] + t[1]; if (s < -2147483648 || s > 2147483647) throw new Error('sum out of range'); }
    return tests;
  },
};
