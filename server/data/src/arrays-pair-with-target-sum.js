import { rng, int, distinct } from '../lib.js';

const pairs = (nums, target) => {
  const found = [];
  for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (nums[i] + nums[j] === target) found.push([i, j]);
  return found;
};

export default {
  slug: 'pair-with-target-sum',
  title: 'Pair With Target Sum',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'hash-map'],
  description: `You are given an array of integers \`nums\` and an integer \`target\`.

Return the indices of the two different elements whose values add up to \`target\`, as \`[i, j]\` with \`i < j\`.

Every input has exactly one such pair, and you may not use the same element twice.`,
  constraints: ['2 <= nums.length <= 5000', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9', 'Exactly one pair of indices adds up to target.'],
  signature: { name: 'pairWithTargetSum', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[2, 7, 11, 15], 9], explanation: 'nums[0] + nums[1] = 2 + 7 = 9, so the answer is [0, 1].' },
    { args: [[3, 2, 4], 6], explanation: 'nums[1] + nums[2] = 2 + 4 = 6.' },
    { args: [[3, 3], 6], explanation: 'The same value may appear twice, as long as the indices differ.' },
  ],
  hints: [
    'Checking every pair works but is slow for 5000 elements. What would you need to know about a number to finish the pair?',
    'For the current value x, you need target - x. How could you ask "have I already seen target - x?" in constant time?',
    'Walk through the array once, keeping a map from value to index. Look up the needed value before inserting the current one.',
  ],
  approach: `Store each value's index in a hash map as you scan. For each element \`x\` at index \`j\`, check whether \`target - x\` is already in the map. If it is, the answer is \`[map[target - x], j]\`. Otherwise record \`x\`. Looking before inserting also handles a value paired with an equal value, and it means you never reuse the same element.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums, target]) {
    const seen = new Map();
    for (let j = 0; j < nums.length; j++) {
      if (seen.has(target - nums[j])) return [seen.get(target - nums[j]), j];
      seen.set(nums[j], j);
    }
    return [];
  },
  brute([nums, target]) {
    const all = pairs(nums, target);
    return all.length === 1 ? all[0] : undefined;
  },
  hidden() {
    const r = rng(101);
    const tests = [
      [[0, 4, 3, 0], 0], [[-3, 4, 3, 90], 0], [[1, 5], 6], [[5, 75, 25], 100], [[-1, -2, -3, -4, -5], -8],
      [[1000000000, -1000000000, 7], 0],
    ];
    // Random cases use distinct values, so the pair is unique by construction; the pairs() check guards the rest.
    for (const n of [5, 10, 40, 300, 2000, 5000]) {
      for (let attempt = 0; attempt < 50; attempt++) {
        const nums = distinct(r, n, -500000000, 500000000);
        const i = int(r, 0, n - 1);
        let j = int(r, 0, n - 1);
        if (i === j) j = (j + 1) % n;
        const target = nums[i] + nums[j];
        if (pairs(nums, target).length === 1) { tests.push([nums, target]); break; }
      }
    }
    return tests;
  },
};
