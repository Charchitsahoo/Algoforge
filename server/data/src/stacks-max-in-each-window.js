import { rng, int, arr } from '../lib.js';

export default {
  slug: 'max-in-each-window',
  title: 'Maximum in Every Window',
  topic: 'stacks-queues',
  difficulty: 'hard',
  tags: ['monotonic-deque', 'sliding-window', 'queue'],
  description: `You are given an integer array \`nums\` and a window size \`k\`. A window of size \`k\` slides from the far left of the array to the far right, moving one position at a time.

Return an array containing the **maximum value** inside the window at each position. If \`nums.length < k\` the result is empty.`,
  constraints: ['1 <= nums.length <= 3000', '-10^4 <= nums[i] <= 10^4', '1 <= k <= 3000'],
  signature: { name: 'maxInEachWindow', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], explanation: 'The windows are [1,3,-1], [3,-1,-3], [-1,-3,5], [-3,5,3], [5,3,6] and [3,6,7] with maximums 3, 3, 5, 5, 6, 7.' },
    { args: [[1], 1], explanation: 'A single window containing one element.' },
    { args: [[9, 11], 2], explanation: 'One window, maximum 11.' },
  ],
  hints: [
    'Scanning every window costs O(n * k). With a large k that is too slow.',
    'You only need candidates that could still become the maximum. If a newer element is larger, older smaller elements can never be the maximum again.',
    'Keep a deque of indices whose values are decreasing from front to back. The front is the current maximum; drop it when it slides out of the window.',
  ],
  approach: `Maintain a deque of indices whose values are in strictly decreasing order. For each index i: remove indices from the back while their values are less than or equal to nums[i] (they can never be a maximum again); push i; remove the front if its index is outside the window (i - k); and once i >= k - 1 record nums[front] as the maximum of the current window. Every index is pushed and popped once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(k)',
  solve([nums, k]) {
    const dq = [];
    let head = 0;
    const out = [];
    for (let i = 0; i < nums.length; i++) {
      while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
      dq.push(i);
      if (dq[head] <= i - k) head++;
      if (i >= k - 1) out.push(nums[dq[head]]);
    }
    return out;
  },
  brute([nums, k]) {
    const out = [];
    for (let i = 0; i + k <= nums.length; i++) out.push(Math.max(...nums.slice(i, i + k)));
    return out;
  },
  hidden() {
    const r = rng(5034);
    const tests = [[[1], 1], [[1, 2], 1], [[1, 2], 2], [[1, 2], 3], [[9, 11], 2], [[4, 3, 2, 1], 2], [[1, 2, 3, 4], 2], [[7, 7, 7, 7], 3], [[1, 3, -1, -3, 5, 3, 6, 7], 3], [[-10000, 10000, -10000], 2], [[5, 4, 3, 2, 1], 5]];
    for (const [n, k] of [[15, 4], [80, 7], [500, 25], [2000, 100], [3000, 1], [3000, 1500], [3000, 3000]]) tests.push([arr(r, n, -10000, 10000), k]);
    tests.push([Array.from({ length: 2000 }, (_, i) => i), 50]);
    tests.push([Array.from({ length: 2000 }, (_, i) => 2000 - i), 50]);
    return tests;
  },
};
