import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'single-among-triples',
  title: 'Single Among Triples',
  topic: 'bit-manipulation',
  difficulty: 'medium',
  tags: ['bit-manipulation', 'math'],
  description: `In the array \`nums\`, every value appears exactly **three times**, except for one value that appears exactly **once**. Return that single value.

Aim for linear time and constant extra memory, so a hash map of counts is not the intended solution.`,
  constraints: ['1 <= nums.length <= 10^4', '-2^31 <= nums[i] <= 2^31 - 1', 'Exactly one value appears once; every other value appears three times.'],
  signature: { name: 'singleAmongTriples', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[2, 2, 3, 2]], explanation: '2 appears three times; 3 appears once.' },
    { args: [[0, 1, 0, 1, 0, 1, 99]], explanation: 'The single value is 99.' },
    { args: [[-5]], explanation: 'A lone element is the answer.' },
  ],
  hints: [
    'XOR cancels pairs, but here values come in threes. Think about each of the 32 bit positions on its own.',
    'For a fixed bit position, count how many numbers have that bit set. Numbers that appear three times contribute a multiple of 3.',
    'So the count modulo 3 at each bit equals that bit of the single number. Rebuild the answer from the 32 remainders (mind the sign bit).',
  ],
  approach: `For every bit position b from 0 to 31, add up the b-th bits of all numbers. Each value that appears three times adds a multiple of 3, so the sum modulo 3 is exactly the b-th bit of the single value. Set that bit in the answer. Using 32-bit signed arithmetic, bit 31 gives the sign correctly. This runs in 32 * n steps with O(1) memory; a two-variable "ones/twos" state machine does it in one pass.`,
  timeComplexity: 'O(32 * n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let ans = 0;
    for (let b = 0; b < 32; b++) {
      let c = 0;
      for (const x of nums) c += (x >>> b) & 1;
      if (c % 3) ans |= 1 << b;
    }
    return ans | 0;
  },
  brute([nums]) {
    const c = new Map();
    for (const x of nums) c.set(x, (c.get(x) || 0) + 1);
    for (const [v, k] of c) if (k === 1) return v;
  },
  hidden() {
    const r = rng(2802);
    const tests = [[[-5]], [[0]], [[2, 2, 3, 2]], [[0, 1, 0, 1, 0, 1, 99]], [[-1, -1, -1, 7]], [[2147483647, 1, 1, 1]], [[-2147483648, 5, 5, 5]], [[7, 7, 7, -2147483648]], [[4, 4, 4, 0]], [[-3, 8, 8, -3, 8, -3, 6]]];
    const gen = (triples) => {
      const vals = new Set();
      while (vals.size < triples + 1) vals.add(int(r, -2147483648, 2147483647));
      const [single, ...rest] = [...vals];
      return shuffle(r, [single, ...rest.flatMap((v) => [v, v, v])]);
    };
    for (const t of [3, 20, 200, 1000, 3000]) tests.push([gen(t)]);
    return tests;
  },
};
