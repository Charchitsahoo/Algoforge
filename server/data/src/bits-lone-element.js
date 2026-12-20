import { rng, int, shuffle, distinct } from '../lib.js';

export default {
  slug: 'lone-element',
  title: 'The Lone Element',
  topic: 'bit-manipulation',
  difficulty: 'easy',
  tags: ['xor', 'bit-manipulation', 'array'],
  description: `In the array \`nums\`, every value appears exactly twice except for one value that appears once. Return that value.

Solve it in linear time using only constant extra space. A hash map would work, but there is a neater way.`,
  constraints: ['1 <= nums.length <= 3 * 10^4', 'nums.length is odd', '-3 * 10^4 <= nums[i] <= 3 * 10^4', 'Exactly one value appears once; every other value appears twice.'],
  signature: { name: 'loneElement', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[2, 2, 1]], explanation: '2 appears twice, 1 appears once.' },
    { args: [[4, 1, 2, 1, 2]], explanation: '1 and 2 appear twice, so 4 is the lone element.' },
    { args: [[1]], explanation: 'A single element is trivially the lone one.' },
  ],
  hints: [
    'Counting occurrences needs extra memory. Is there an operation that makes equal values cancel each other?',
    'XOR has two useful properties: x ^ x = 0 and x ^ 0 = x. It is also commutative and associative.',
    'XOR all the numbers together. Every pair cancels to 0, and only the lone value is left.',
  ],
  approach: `XOR every element into an accumulator that starts at 0. Because \`x ^ x = 0\`, \`x ^ 0 = x\`, and XOR does not care about order, each value that appears twice cancels out, and the result is exactly the value that appears once. One pass, no extra memory.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let acc = 0;
    for (const x of nums) acc ^= x;
    return acc;
  },
  brute([nums]) {
    const counts = new Map();
    for (const x of nums) counts.set(x, (counts.get(x) || 0) + 1);
    for (const [x, c] of counts) if (c === 1) return x;
    return undefined;
  },
  hidden() {
    const r = rng(2020);
    const tests = [[[0]], [[-1]], [[0, 0, 5]], [[7, 3, 7]], [[-5, 3, 3, -5, 8]], [[30000, -30000, 30000]], [[1, 1, 2, 2, 3]], [[9, 8, 9, 7, 8, 6, 7]]];
    for (const pairs of [3, 20, 300, 3000]) {
      const vals = distinct(r, pairs + 1, -30000, 30000);
      const lone = vals[0];
      const rest = vals.slice(1);
      tests.push([shuffle(r, [lone, ...rest, ...rest])]);
    }
    return tests;
  },
};
