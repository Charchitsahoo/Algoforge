import { rng, arr } from '../lib.js';

export default {
  slug: 'circular-house-robber',
  title: 'Loot on a Circular Street',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dynamic-programming', 'array'],
  description: `Houses stand in a **circle**, and \`nums[i]\` is the amount of money in house \`i\`. A thief wants to take as much as possible but cannot take from two **adjacent** houses (in a circle, the first and the last house are neighbours too).

Return the maximum amount that can be taken.`,
  constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 1000'],
  signature: { name: 'maxLootCircular', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[2, 3, 2]], explanation: 'The first and last house are adjacent, so you cannot take both 2s. Take the 3.' },
    { args: [[1, 2, 3, 1]], explanation: 'Take houses 0 and 2 for 1 + 3 = 4.' },
    { args: [[5]], explanation: 'With a single house, take it.' },
  ],
  hints: [
    'Solve the straight-street version first: best[i] = max(best[i - 1], best[i - 2] + nums[i]).',
    'In the circle, the first and last houses can\'t both be used. So one of them is excluded.',
    'Run the straight-street solution twice: once on houses 0..n-2 and once on houses 1..n-1, and take the larger result. Handle n = 1 separately.',
  ],
  approach: `If there is one house, take it. Otherwise, either the first house or the last house is not robbed, so the answer is the maximum of the straight-street result on \`nums[0..n-2]\` and the straight-street result on \`nums[1..n-1]\`. The straight-street DP keeps two running values (best including up to the previous house, and best up to the one before that), giving O(n) time and O(1) memory.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    if (nums.length === 1) return nums[0];
    const line = (a) => { let prev = 0; let cur = 0; for (const x of a) { [prev, cur] = [cur, Math.max(cur, prev + x)]; } return cur; };
    return Math.max(line(nums.slice(0, -1)), line(nums.slice(1)));
  },
  brute([nums]) {
    // one DP over positions with the state "was the first house robbed?" and "was the previous house robbed?"
    const n = nums.length;
    let best = 0;
    for (const first of [0, 1]) {
      let dp = { 0: 0, 1: -Infinity }; // keyed by whether house i-1 was robbed
      dp = first ? { 0: -Infinity, 1: nums[0] } : { 0: 0, 1: -Infinity };
      for (let i = 1; i < n; i++) {
        const nd = { 0: Math.max(dp[0], dp[1]), 1: dp[0] + nums[i] };
        if (i === n - 1 && first) nd[1] = -Infinity; // the last house touches the first
        dp = nd;
      }
      best = Math.max(best, dp[0], dp[1]);
    }
    return n === 1 ? nums[0] : best;
  },
  hidden() {
    const r = rng(3301);
    const tests = [[[5]], [[0]], [[1, 2]], [[2, 1]], [[2, 3, 2]], [[1, 2, 3, 1]], [[1, 2, 3]], [[0, 0, 0]], [[10, 1, 1, 10]], [[1000, 1, 1, 1, 1000]], [[4, 1, 2, 7, 5, 3, 1]], [[1, 1, 1, 1]]];
    for (const [n, hi] of [[5, 10], [10, 1000], [30, 1000], [70, 1000], [100, 1000], [100, 3]]) tests.push([arr(r, n, 0, hi)]);
    return tests;
  },
};
