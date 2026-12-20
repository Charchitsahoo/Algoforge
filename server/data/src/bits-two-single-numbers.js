import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'two-single-numbers',
  title: 'Find the Two Unpaired Numbers',
  topic: 'bit-manipulation',
  difficulty: 'medium',
  tags: ['bits', 'xor', 'partition'],
  description: `In an integer array \`nums\`, exactly **two** values appear **once** and every other value appears **exactly twice**. Return the two values that appear once, in **ascending order**.

Aim for linear time and constant extra space.`,
  constraints: ['2 <= nums.length <= 3000', '-2^31 <= nums[i] <= 2^31 - 1', 'Exactly two distinct values appear once; all others appear twice'],
  signature: { name: 'singleNumbers', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 1, 3, 2, 5]], explanation: '3 and 5 appear once; the pairs 1 and 2 cancel.' },
    { args: [[-1, 0]], explanation: 'Both values appear once.' },
    { args: [[0, 1]], explanation: 'Return them in ascending order.' },
  ],
  hints: [
    'XOR of all numbers cancels every pair and leaves a XOR b, where a and b are the two answers.',
    'a XOR b is nonzero, so it has a bit that is set in exactly one of a and b.',
    'Split the numbers by that bit into two groups: each group has one answer plus whole pairs. XOR each group.',
  ],
  approach: `Let x = XOR of all elements = a ^ b. Take the lowest set bit of x (x & -x); a and b differ in that bit. Partition the numbers by whether they have that bit: pairs always land in the same group, and a and b land in different groups. XORing each group cancels the pairs and leaves a in one group and b in the other. Sort the two values. This uses O(1) extra space and two passes.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let x = 0;
    for (const v of nums) x ^= v;
    const low = x & -x;
    let a = 0;
    let b = 0;
    for (const v of nums) { if (v & low) a ^= v; else b ^= v; }
    return a < b ? [a, b] : [b, a];
  },
  brute([nums]) {
    const cnt = new Map();
    for (const v of nums) cnt.set(v, (cnt.get(v) || 0) + 1);
    return [...cnt].filter(([, c]) => c === 1).map(([v]) => v).sort((x, y) => x - y);
  },
  hidden() {
    const r = rng(6508);
    const tests = [[[1, 2, 1, 3, 2, 5]], [[-1, 0]], [[0, 1]], [[-2147483648, 2147483647]], [[1, 1, 2, 3]], [[5, 5, -5, 6, 6, 7]]];
    for (const pairs of [3, 6, 10, 40, 100, 500, 1000, 1499]) {
      const set = new Set();
      while (set.size < pairs + 2) set.add(int(r, -2147483648, 2147483647));
      const vals = [...set];
      const a = vals.pop();
      const b = vals.pop();
      tests.push([shuffle(r, [a, b, ...vals, ...vals])]);
    }
    return tests;
  },
};
