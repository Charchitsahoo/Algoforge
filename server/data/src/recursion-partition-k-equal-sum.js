import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'partition-k-equal-sum',
  title: 'Split Into K Equal-Sum Groups',
  topic: 'recursion-backtracking',
  difficulty: 'hard',
  tags: ['backtracking', 'bitmask', 'partition'],
  description: `Given an integer array \`nums\` and an integer \`k\`, return \`true\` if it is possible to divide the array into \`k\` **non-empty groups** whose sums are all equal. Every element must belong to exactly one group.`,
  constraints: ['1 <= k <= nums.length <= 16', '1 <= nums[i] <= 10^4'],
  signature: { name: 'canPartitionKSubsets', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[4, 3, 2, 3, 5, 2, 1], 4], explanation: 'Groups {5}, {1,4}, {2,3}, {2,3} all sum to 5.' },
    { args: [[1, 2, 3, 4], 3], explanation: 'The total 10 is not divisible by 3.' },
    { args: [[2, 2, 2, 2, 3, 4, 5], 4], explanation: 'Each group must sum to 5, but the 4 would need a partner equal to 1 and there is no 1.' },
  ],
  hints: [
    'The total must be divisible by k; each group then has a target sum. No element may exceed the target.',
    'Sort the numbers in descending order and place each into a group (bucket) whose sum stays within the target.',
    'Skip a bucket whose current sum equals one already tried for the same number, to avoid repeated work.',
  ],
  approach: `Check that the total is divisible by k and the largest value does not exceed total / k. Then backtrack: sort descending and place each number into one of the k buckets whose running sum plus the number stays within the target, undoing the placement after recursing. Skip a bucket if an earlier bucket has the same current sum (the placements are equivalent), and stop trying empty buckets after the first one. If all numbers are placed, every bucket equals the target.`,
  timeComplexity: 'exponential in the worst case; fast with pruning for n <= 16',
  spaceComplexity: 'O(n + k)',
  solve([nums, k]) {
    const total = nums.reduce((a, b) => a + b, 0);
    if (total % k !== 0) return false;
    const target = total / k;
    const a = [...nums].sort((x, y) => y - x);
    if (a[0] > target) return false;
    const buckets = new Array(k).fill(0);
    const go = (i) => {
      if (i === a.length) return true;
      const tried = new Set();
      for (let b = 0; b < k; b++) {
        if (buckets[b] + a[i] > target || tried.has(buckets[b])) continue;
        tried.add(buckets[b]);
        buckets[b] += a[i];
        if (go(i + 1)) return true;
        buckets[b] -= a[i];
      }
      return false;
    };
    return go(0);
  },
  brute([nums, k]) {
    const n = nums.length;
    const total = nums.reduce((a, b) => a + b, 0);
    if (total % k !== 0) return false;
    const target = total / k;
    // dp[mask] = sum of the partially filled group modulo target, or -1 if unreachable
    const dp = new Array(1 << n).fill(-1);
    dp[0] = 0;
    for (let mask = 0; mask < 1 << n; mask++) {
      if (dp[mask] < 0) continue;
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) continue;
        if (dp[mask] + nums[i] > target) continue;
        const nm = mask | (1 << i);
        dp[nm] = (dp[mask] + nums[i]) % target;
      }
    }
    return dp[(1 << n) - 1] === 0;
  },
  hidden() {
    const r = rng(6408);
    const tests = [[[4, 3, 2, 3, 5, 2, 1], 4], [[1, 2, 3, 4], 3], [[2, 2, 2, 2, 3, 4, 5], 4], [[1], 1], [[1, 1], 2], [[1, 2], 2], [[5, 5, 5, 5], 4], [[1, 1, 1, 1, 2, 2, 2, 2], 4], [[10, 10, 10, 7, 7, 7, 7, 7, 7, 6, 6, 6], 3]];
    for (const [n, k, T] of [[8, 2, 20], [10, 3, 30], [12, 4, 25], [14, 3, 40], [16, 4, 60], [16, 8, 20], [16, 2, 100], [16, 5, 50], [15, 5, 30], [13, 3, 33]]) {
      const nums = [];
      for (let g = 0; g < k; g++) {
        const cnt = Math.max(1, Math.floor(n / k) + (g < n % k ? 1 : 0));
        let rem = T;
        for (let q = 0; q < cnt - 1; q++) { const v = int(r, 1, Math.max(1, rem - (cnt - 1 - q))); nums.push(v); rem -= v; }
        nums.push(Math.max(1, rem));
      }
      const feasible = shuffle(r, nums.slice(0, 16));
      tests.push([feasible, k]);
      const spoiled = [...feasible];
      spoiled[0] += 1;
      spoiled[1 % spoiled.length] -= spoiled[1 % spoiled.length] > 1 ? 1 : 0;
      tests.push([spoiled, k]);
    }
    return tests.map(([a, k]) => [a.slice(0, 16), Math.min(k, Math.min(16, a.length))]);
  },
};
