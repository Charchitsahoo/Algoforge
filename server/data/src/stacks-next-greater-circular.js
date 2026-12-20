import { rng, arr } from '../lib.js';

export default {
  slug: 'next-greater-circular',
  title: 'Next Greater Element in a Circle',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['monotonic-stack', 'array', 'circular'],
  description: `Given a **circular** integer array \`nums\` (after the last element comes the first one again), return an array \`answer\` of the same length where \`answer[i]\` is the **first strictly greater value** you meet when walking forward from index \`i\`, wrapping around the end of the array. If no element is greater, \`answer[i]\` is \`-1\`.

Walking stops after at most one full lap.`,
  constraints: ['1 <= nums.length <= 3000', '-10^9 <= nums[i] <= 10^9'],
  signature: { name: 'nextGreaterCircular', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 1]], explanation: 'For the last 1 the walk wraps to the front: 1, then 2, so the answer is 2.' },
    { args: [[1, 2, 3, 4, 3]], explanation: '4 has nothing larger anywhere, so -1; the final 3 wraps around to find 4.' },
    { args: [[5, 5]], explanation: 'Equal values do not count as greater.' },
  ],
  hints: [
    'For a plain (non-circular) array, a stack of indices with decreasing values answers "next greater" for all elements in one pass.',
    'Pop indices off the stack while the current value is larger; each popped index has found its answer.',
    'To handle the circle, simulate going around twice (indices 0 .. 2n - 1, using i % n) but only push indices during the first lap.',
  ],
  approach: `Keep a stack of indices whose next greater value is still unknown, with non-increasing values from bottom to top. Iterate i from 0 to 2n - 1 using the value nums[i % n]; while the stack is non-empty and the top's value is smaller than the current value, pop it and set its answer. During the first lap also push i. After two laps, indices still on the stack have answer -1. Each index is pushed and popped at most once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const n = nums.length;
    const ans = new Array(n).fill(-1);
    const st = [];
    for (let i = 0; i < 2 * n; i++) {
      const v = nums[i % n];
      while (st.length && nums[st[st.length - 1]] < v) ans[st.pop()] = v;
      if (i < n) st.push(i);
    }
    return ans;
  },
  brute([nums]) {
    const n = nums.length;
    return nums.map((v, i) => { for (let k = 1; k < n; k++) if (nums[(i + k) % n] > v) return nums[(i + k) % n]; return -1; });
  },
  hidden() {
    const r = rng(3003);
    const tests = [[[7]], [[1, 2, 1]], [[1, 2, 3, 4, 3]], [[5, 5]], [[3, 2, 1]], [[1, 2, 3]], [[2, 1, 2, 4, 3]], [[-1, -2, -3]], [[4, 3, 2, 1, 5]], [[1000000000, -1000000000]], [[1, 1, 1, 2]], [[5, 4, 5, 4, 5]]];
    for (const [n, lo, hi] of [[10, 0, 5], [100, -50, 50], [1000, -1000000000, 1000000000], [3000, 0, 20], [2500, -1000000000, 1000000000]]) tests.push([arr(r, n, lo, hi)]);
    tests.push([Array.from({ length: 3000 }, (_, i) => 3000 - i)], [Array.from({ length: 3000 }, (_, i) => i)]);
    return tests;
  },
};
