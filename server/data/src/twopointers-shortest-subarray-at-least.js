import { rng, arr } from '../lib.js';

export default {
  slug: 'shortest-subarray-at-least',
  title: 'Shortest Subarray With Enough Sum',
  topic: 'two-pointers-sliding-window',
  difficulty: 'medium',
  tags: ['sliding-window', 'two-pointers', 'array'],
  description: `Given an array of **positive** integers \`nums\` and a positive integer \`target\`, return the length of the shortest contiguous subarray whose sum is **at least** \`target\`.

If no subarray reaches the target, return \`0\`.`,
  constraints: ['1 <= target <= 10^9', '0 <= nums.length <= 10^4', '1 <= nums[i] <= 10^4'],
  signature: { name: 'shortestSubarrayAtLeast', params: [{ name: 'target', type: 'int' }, { name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [7, [2, 3, 1, 2, 4, 3]], explanation: 'The subarray [4, 3] sums to 7 and has length 2.' },
    { args: [4, [1, 4, 4]], explanation: 'A single element, 4, is enough.' },
    { args: [11, [1, 1, 1, 1, 1]], explanation: 'The whole array sums to only 5, so the answer is 0.' },
  ],
  hints: [
    'Because every number is positive, adding an element to a window always raises its sum and removing one always lowers it.',
    'Grow the window to the right until its sum reaches the target.',
    'Then shrink it from the left as long as the sum stays at least the target, recording the smallest length seen.',
  ],
  approach: `Slide a window [left, right]. Add nums[right] to a running sum. While the sum is at least the target, record the window length and subtract nums[left], moving left forward. Positivity guarantees that this greedy shrink never skips a better window. Each index enters and leaves the window once, so the work is linear.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([target, nums]) {
    let best = Infinity;
    let sum = 0;
    let l = 0;
    for (let r = 0; r < nums.length; r++) {
      sum += nums[r];
      while (sum >= target) { best = Math.min(best, r - l + 1); sum -= nums[l++]; }
    }
    return best === Infinity ? 0 : best;
  },
  brute([target, nums]) {
    const pre = [0];
    for (const x of nums) pre.push(pre[pre.length - 1] + x);
    let best = 0;
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j <= nums.length; j++) {
      if (pre[j] - pre[i] >= target) { if (!best || j - i < best) best = j - i; break; }
    }
    return best;
  },
  hidden() {
    const r = rng(2503);
    const tests = [[1, []], [1, [1]], [2, [1]], [7, [2, 3, 1, 2, 4, 3]], [4, [1, 4, 4]], [11, [1, 1, 1, 1, 1]], [5, [5]], [15, [1, 2, 3, 4, 5]], [6, [10, 2, 3]], [3, [1, 1, 1]], [1000000000, [10000, 10000]]];
    for (const [n, hi, t] of [[20, 10, 40], [200, 100, 1500], [2000, 10000, 100000], [3000, 5, 7000], [3000, 10000, 5000], [3000, 10, 100000]]) tests.push([t, arr(r, n, 1, hi)]);
    return tests;
  },
};
