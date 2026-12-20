import { rng, int, arr } from '../lib.js';

export default {
  slug: 'partition-equal-sum',
  title: 'Split Into Two Equal Halves',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dynamic-programming', 'subset-sum', 'knapsack'],
  description: `Given an array \`nums\` of positive integers, decide whether you can split it into **two groups**, where every element goes into exactly one group and the two groups have the same sum. Return \`true\` if it can be done, \`false\` otherwise.`,
  constraints: ['1 <= nums.length <= 200', '1 <= nums[i] <= 100'],
  signature: { name: 'canPartitionEqually', params: [{ name: 'nums', type: 'int[]' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[1, 5, 11, 5]], explanation: 'Group {1, 5, 5} and group {11}, both with sum 11.' },
    { args: [[1, 2, 3, 5]], explanation: 'The total is 11, which is odd, so it can never split into two equal sums.' },
    { args: [[3, 3]], explanation: 'One element in each group.' },
  ],
  hints: [
    'If the total sum is odd, the answer is immediately false.',
    'Otherwise you need a subset whose sum is exactly total / 2. That is the subset-sum problem.',
    'Let reachable[s] say whether some subset has sum s. For each number x, update s from high to low: reachable[s] |= reachable[s - x].',
  ],
  approach: `Let total be the sum of all numbers. If total is odd return false. Otherwise the goal is to find a subset with sum total / 2 (its complement then has the same sum). Use a boolean array reachable of size total / 2 + 1 with reachable[0] = true. For each number x, iterate s from the target down to x and set reachable[s] = reachable[s] or reachable[s - x]; iterating downward makes sure each number is used at most once. The answer is reachable[target].`,
  timeComplexity: 'O(n * sum)',
  spaceComplexity: 'O(sum)',
  solve([nums]) {
    const total = nums.reduce((a, b) => a + b, 0);
    if (total % 2) return false;
    const t = total / 2;
    const ok = new Array(t + 1).fill(false);
    ok[0] = true;
    for (const x of nums) for (let s = t; s >= x; s--) if (ok[s - x]) ok[s] = true;
    return ok[t];
  },
  brute([nums]) {
    let sums = new Set([0]);
    for (const x of nums) { const next = new Set(sums); for (const s of sums) next.add(s + x); sums = next; }
    const total = nums.reduce((a, b) => a + b, 0);
    return total % 2 === 0 && sums.has(total / 2);
  },
  hidden() {
    const r = rng(5050);
    const tests = [[[1]], [[2]], [[1, 1]], [[1, 2]], [[3, 3]], [[1, 5, 11, 5]], [[1, 2, 3, 5]], [[100, 100]], [[1, 1, 1, 1, 1]], [[2, 2, 3, 5]], [[100, 99, 1]], [[6, 6, 6, 6, 6, 6, 2]]];
    for (const [n, hi] of [[8, 10], [20, 30], [60, 100], [120, 100], [200, 100], [200, 99]]) {
      let a = arr(r, n, 1, hi);
      tests.push([a]);
      // force an even total and a guaranteed split
      const half = arr(r, Math.floor(n / 2), 1, hi);
      const other = [...half]; other[0] += 0;
      tests.push([[...half, ...other]]);
      let b = arr(r, n, 1, hi);
      const total = b.reduce((x, y) => x + y, 0);
      if (total % 2) b[0] = b[0] === hi ? b[0] - 1 : b[0] + 1;
      tests.push([b]);
    }
    return tests.filter((t) => t[0].length <= 200);
  },
};
