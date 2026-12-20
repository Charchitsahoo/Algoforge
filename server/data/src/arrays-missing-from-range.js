import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'missing-from-range',
  title: 'Missing From the Range',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'math', 'bit-manipulation'],
  description: `An array \`nums\` holds \`n\` different integers, each taken from the range \`0\` to \`n\` inclusive. Exactly one number from that range is absent.

Return the missing number.`,
  constraints: ['1 <= n = nums.length <= 10^4', '0 <= nums[i] <= n', 'All values in nums are different.'],
  signature: { name: 'findMissingNumber', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 0, 1]], explanation: 'n = 3, so the range is 0..3. The value 2 is not present.' },
    { args: [[0, 1]], explanation: 'n = 2, range 0..2. The value 2 is missing.' },
    { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], explanation: 'n = 9, range 0..9. The value 8 is missing.' },
  ],
  hints: [
    'There are n + 1 candidates and only n values. If you knew what the total of 0..n should be, what would the difference tell you?',
    'The sum of 0..n is n * (n + 1) / 2. Subtract the sum of the array.',
    'XOR-ing every index and every value together also cancels everything except the missing number and avoids large sums.',
  ],
  approach: `The numbers 0..n add up to n(n+1)/2. Subtract the actual sum of the array and what remains is the missing number. This uses O(1) extra memory. An equivalent trick XORs all of 0..n with all array values: pairs cancel and the missing value is left.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    const n = nums.length;
    return (n * (n + 1)) / 2 - nums.reduce((a, b) => a + b, 0);
  },
  brute([nums]) {
    const seen = new Array(nums.length + 1).fill(false);
    for (const x of nums) seen[x] = true;
    return seen.indexOf(false);
  },
  hidden() {
    const r = rng(2102);
    const make = (n, miss) => shuffle(r, Array.from({ length: n + 1 }, (_, i) => i).filter((v) => v !== miss));
    const tests = [[[0]], [[1]], [[0, 1]], [[1, 2]], [[0, 2]], [[2, 0, 1, 4]], [[1, 2, 3, 4, 5]], [[0, 1, 2, 3, 4]]];
    for (const n of [7, 20, 100, 1000, 10000]) tests.push([make(n, int(r, 0, n))]);
    tests.push([make(10000, 0)], [make(10000, 10000)], [make(5000, 2500)]);
    return tests;
  },
};
