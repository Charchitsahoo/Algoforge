import { rng, int } from '../lib.js';

export default {
  slug: 'minimum-one-bit-operations',
  title: 'Minimum One-Bit Operations to Zero',
  topic: 'bit-manipulation',
  difficulty: 'hard',
  tags: ['bit-manipulation', 'gray-code', 'recursion'],
  description: `Given an integer \`n\`, you may repeat these operations to turn it into \`0\`:

1. Flip the **rightmost** (lowest) bit.
2. Flip bit \`i\` (0-indexed from the right) if bit \`i - 1\` is \`1\` and every bit below \`i - 1\` is \`0\`.

Return the **minimum number of operations** needed to turn \`n\` into \`0\`.`,
  constraints: ['0 <= n <= 10^9'],
  signature: { name: 'minimumOneBitOperations', params: [{ name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [3], explanation: '11 -> 01 (flip bit 1, since bit 0 is 1) -> 00 (flip bit 0): 2 operations.' },
    { args: [6], explanation: '110 -> 010 -> 011 -> 001 -> 000: 4 operations.' },
    { args: [0], explanation: 'Already zero.' },
  ],
  hints: [
    'Try small n by hand or with a search and look at the answers: 0, 1, 3, 2, 7, 6, 4, 5, ...',
    'These are the inverse Gray code numbers.',
    'The answer is n XOR (n >> 1) XOR (n >> 2) XOR ..., which is the inverse Gray code of n.',
  ],
  approach: `The allowed moves are exactly the moves of the reflected Gray code, so the number of operations from n to 0 is the index of n in the Gray-code sequence: the inverse Gray code. Compute it as ans = 0; while n > 0: ans ^= n; n >>= 1. For intuition, with highest bit k, f(n) = 2^(k+1) - 1 - f(n xor 2^k).`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
  solve([n]) { let a = 0; while (n > 0) { a ^= n; n = Math.floor(n / 2); } return a; },
  brute([n]) {
    const f = (x) => { if (x === 0) return 0; let k = 0; while (2 ** (k + 1) <= x) k++; return 2 ** (k + 1) - 1 - f(x - 2 ** k); };
    return f(n);
  },
  hidden() {
    const r = rng(7802);
    const tests = [[3], [6], [0], [1], [2], [4], [5], [7], [8], [9], [1000000000], [536870912], [999999999]];
    for (let i = 0; i < 6; i++) tests.push([int(r, 0, 1000000000)]);
    return tests;
  },
};
