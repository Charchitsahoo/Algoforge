import { rng, int } from '../lib.js';

export default {
  slug: 'reverse-bits-32',
  title: 'Mirror the 32 Bits',
  topic: 'bit-manipulation',
  difficulty: 'medium',
  tags: ['bit-manipulation'],
  description: `Reverse the order of the 32 bits of a 32-bit integer. The lowest bit becomes the highest bit, the second lowest becomes the second highest, and so on.

The input and the output are given as **signed 32-bit integers** in two's complement form. This means that if the highest bit of the result is 1, the result is a negative number. For example, the input \`1\` (binary \`...0001\`) becomes \`-2147483648\` (binary \`1000...0000\`).`,
  constraints: ['-2^31 <= n <= 2^31 - 1'],
  signature: { name: 'reverseBits', params: [{ name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [43261596], explanation: 'In 32-bit binary, 00000010100101000001111010011100 reversed is 00111001011110000010100101000000, which is 964176192.' },
    { args: [1], explanation: 'A single low bit becomes a single high bit, which makes the signed result -2147483648.' },
    { args: [0], explanation: 'All zero bits stay all zero bits.' },
  ],
  hints: [
    'Handle one bit at a time: take the lowest bit of n, shift it into the result from the right, then shift n down.',
    'Repeat exactly 32 times, even when n becomes zero early, because leading zeros matter.',
    'In many languages you need an unsigned shift (or a mask) so the sign bit does not smear. Convert back to signed at the end.',
  ],
  approach: `Loop 32 times: shift the result left by one, OR in the lowest bit of n, then shift n right by one (using an unsigned or logical shift). After 32 iterations, the result holds the mirrored bits. Finally interpret the 32-bit value as signed (for example with | 0 in JavaScript or a signed int in C++). A divide-and-conquer version swaps 16-bit halves, then 8-bit chunks, and so on, in five steps.`,
  timeComplexity: 'O(1)',
  spaceComplexity: 'O(1)',
  solve([n]) {
    let x = n >>> 0;
    let res = 0;
    for (let i = 0; i < 32; i++) { res = ((res << 1) | (x & 1)) >>> 0; x >>>= 1; }
    return res | 0;
  },
  brute([n]) {
    let u = BigInt.asUintN(32, BigInt(n));
    const bits = u.toString(2).padStart(32, '0');
    const rev = [...bits].reverse().join('');
    return Number(BigInt.asIntN(32, BigInt('0b' + rev)));
  },
  hidden() {
    const r = rng(5029);
    const tests = [[0], [1], [2], [3], [-1], [-2], [2147483647], [-2147483648], [43261596], [-3], [255], [65536], [1073741824], [-1073741824], [305419896], [-559038737]];
    for (let k = 0; k < 8; k++) tests.push([int(r, -2147483648, 2147483647)]);
    return tests;
  },
};
