import { rng, int, arr, shuffle } from '../lib.js';

export default {
  slug: 'first-unique-index',
  title: 'First Value Seen Once',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'hash-map', 'counting'],
  description: `Given an integer array \`nums\`, return the **index** of the first element whose value appears exactly once in the whole array. If every value appears two or more times, return \`-1\`.`,
  constraints: ['0 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9'],
  signature: { name: 'firstUniqueIndex', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[4, 5, 4, 6, 5]], explanation: 'Only 6 appears once, and it sits at index 3.' },
    { args: [[2, 2, 3, 3]], explanation: 'Every value appears twice, so the answer is -1.' },
    { args: [[9, 1, 9]], explanation: 'The value 1 at index 1 is the only one that appears once.' },
  ],
  hints: [
    'You need to know how many times each value occurs before you can decide which element is "unique".',
    'Make one pass to count occurrences in a hash map.',
    'Make a second pass from the left and return the first index whose count is 1.',
  ],
  approach: `Two passes. First count how often each value occurs using a hash map. Then scan the array from left to right and return the first index whose value has count 1. If the scan ends, return -1. Checking every element against all others also works but takes O(n^2).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const m = new Map();
    for (const x of nums) m.set(x, (m.get(x) || 0) + 1);
    for (let i = 0; i < nums.length; i++) if (m.get(nums[i]) === 1) return i;
    return -1;
  },
  brute([nums]) {
    for (let i = 0; i < nums.length; i++) {
      let c = 0;
      for (let j = 0; j < nums.length; j++) if (nums[j] === nums[i]) c++;
      if (c === 1) return i;
    }
    return -1;
  },
  hidden() {
    const r = rng(5002);
    const tests = [[[]], [[7]], [[7, 7]], [[1, 2]], [[2, 1, 2]], [[1, 1, 2, 2, 3]], [[1, 1, 2, 2]], [[-5, -5, 0, 0, 5, 5, 6]], [[1000000000, -1000000000, 1000000000]], [[3, 3, 3, 4, 4, 4, 5]]];
    for (const n of [12, 60, 400, 2000]) tests.push([arr(r, n, -n, n)]);
    for (const n of [12, 60, 400, 2000]) tests.push([arr(r, n, 0, Math.max(1, Math.floor(n / 4)))]);
    // every value repeated, then one unique value placed late
    const base = [];
    for (let i = 0; i < 300; i++) base.push(i, i);
    const sh = shuffle(r, base);
    tests.push([sh]);
    sh.splice(int(r, 200, 590), 0, 99999);
    tests.push([sh]);
    return tests;
  },
};
