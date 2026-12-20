import { rng, arr, shuffle } from '../lib.js';

export default {
  slug: 'longest-consecutive-run',
  title: 'Longest Consecutive Run',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['array', 'hash-set'],
  description: `Given an unsorted array of integers \`nums\`, return the length of the longest run of consecutive integers that can be formed from its values.

A run is a set of integers such as \`4, 5, 6, 7\`. The numbers do not need to appear next to each other in the array, and a repeated value counts once.

Your solution should run in O(n) time.`,
  constraints: ['0 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9'],
  signature: { name: 'longestConsecutiveRun', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[100, 4, 200, 1, 3, 2]], explanation: 'The values 1, 2, 3, 4 form the longest run, so the answer is 4.' },
    { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], explanation: 'The values 0 through 8 are all present, a run of length 9. The repeated 0 counts once.' },
  ],
  hints: [
    'Sorting makes runs easy to see but costs O(n log n). What data structure answers "is x present?" in constant time?',
    'A number only starts a run if x - 1 is not in the set. Why does that avoid repeating work?',
    'Put everything in a set. For every run start, count upward while the next number exists.',
  ],
  approach: `Insert all numbers into a hash set. Then for each number \`x\` that has no predecessor (\`x - 1\` is absent), walk \`x + 1, x + 2, ...\` while the values exist and record the length. Only run starts trigger a walk, so every element is visited a constant number of times. Total O(n).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const set = new Set(nums);
    let best = 0;
    for (const x of set) {
      if (set.has(x - 1)) continue;
      let y = x;
      while (set.has(y + 1)) y++;
      best = Math.max(best, y - x + 1);
    }
    return best;
  },
  brute([nums]) {
    const u = [...new Set(nums)].sort((a, b) => a - b);
    let best = 0, run = 0;
    for (let i = 0; i < u.length; i++) {
      run = i > 0 && u[i] === u[i - 1] + 1 ? run + 1 : 1;
      best = Math.max(best, run);
    }
    return best;
  },
  hidden() {
    const r = rng(404);
    const tests = [
      [[]], [[5]], [[1, 1, 1]], [[1, 3, 5, 7]], [[-2, -1, 0, 1, 2]], [[1000000000, -1000000000]],
      [[9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]], [[10, 5, 12, 3, 55, 30, 4, 11, 2]], [[1, 2, 0, 1]],
    ];
    tests.push([arr(r, 30, -20, 20)], [arr(r, 500, -300, 300)], [arr(r, 5000, -1000000000, 1000000000)]);
    tests.push([shuffle(r, Array.from({ length: 3000 }, (_, i) => i - 1000))]); // one long run
    tests.push([shuffle(r, Array.from({ length: 3000 }, (_, i) => i * 2))]); // no two consecutive
    return tests;
  },
};
