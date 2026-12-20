import { rng, int } from '../lib.js';

export default {
  slug: 'min-ops-to-zero',
  title: 'Minimum Bit Flips to Zero',
  topic: 'bit-manipulation',
  difficulty: 'hard',
  tags: ['bits', 'gray-code', 'recursion', 'math'],
  description: `You are given a non-negative integer \`n\`. You may repeatedly apply one of two operations to its binary representation (bits are numbered from 0 at the right):

1. Flip bit \`0\` (the rightmost bit).
2. Flip bit \`i\` (for \`i >= 1\`) **only if** bit \`i - 1\` is \`1\` **and** every bit below \`i - 1\` (bits \`i - 2\` down to \`0\`) is \`0\`.

Return the **minimum number of operations** needed to turn \`n\` into \`0\`.`,
  constraints: ['0 <= n <= 10^9'],
  signature: { name: 'minimumOneBitOperations', params: [{ name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [3], explanation: '"11" -> "01" (flip bit 1, allowed since bit 0 is 1) -> "00" (flip bit 0): 2 operations.' },
    { args: [6], explanation: '"110" -> "010" -> "011" -> "001" -> "000": 4 operations.' },
    { args: [0], explanation: 'Already zero.' },
  ],
  hints: [
    'Brute-force BFS over states works for tiny n. Look at the answers for 0, 1, 2, 3, ...: 0, 1, 3, 2, 7, 6, 4, 5, ...',
    'These numbers are the Gray code sequence read backwards: the answer is the position of n in the Gray code ordering.',
    'The inverse Gray code of n is n XOR (n >> 1) XOR (n >> 2) XOR ... , which is computed in about 30 steps.',
  ],
  approach: `The allowed operations are exactly the moves between neighboring numbers of the binary reflected Gray code, so the minimum number of operations to reach 0 from n is the index of n in the Gray code sequence, which is the inverse Gray code. Compute it as ans = n; for shift = 1, 2, 4, ... XOR ans with ans >> shift, or equivalently XOR together n >> k for every k. A recursive form also works: with b the highest set bit, f(n) = 2^(b+1) - 1 - f(n - 2^b).`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
  solve([n]) {
    let ans = 0;
    for (let x = n; x > 0; x >>= 1) ans ^= x;
    return ans;
  },
  brute([n]) {
    if (n < 2048) {
      const dist = new Map([[n, 0]]);
      const q = [n];
      for (let h = 0; h < q.length; h++) {
        const v = q[h];
        if (v === 0) return dist.get(v);
        const nexts = [v ^ 1];
        for (let i = 1; i < 12; i++) if (((v >> (i - 1)) & 1) === 1 && (v & ((1 << (i - 1)) - 1)) === 0) nexts.push(v ^ (1 << i));
        for (const w of nexts) if (!dist.has(w)) { dist.set(w, dist.get(v) + 1); q.push(w); }
      }
    }
    const f = (x) => { if (x === 0) return 0; let b = 0; while (2 ** (b + 1) <= x) b++; return 2 ** (b + 1) - 1 - f(x - 2 ** b); };
    return f(n);
  },
  hidden() {
    const r = rng(6511);
    const tests = [[3], [6], [0], [1], [2], [4], [5], [7], [8], [100], [1023], [1024], [2047], [2048], [123456789], [1000000000], [536870912], [999999999]];
    for (let i = 0; i < 6; i++) tests.push([int(r, 0, 1000000000)]);
    return tests;
  },
};
