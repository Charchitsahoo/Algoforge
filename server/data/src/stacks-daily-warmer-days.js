import { rng, arr } from '../lib.js';

export default {
  slug: 'daily-warmer-days',
  title: 'Days Until a Warmer Day',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['monotonic-stack', 'array'],
  description: `You are given an array \`temps\` where \`temps[i]\` is the temperature on day \`i\`.

Return an array \`answer\` of the same length where \`answer[i]\` is the number of days you must wait after day \`i\` to get a strictly warmer temperature. If no future day is warmer, \`answer[i]\` is \`0\`.`,
  constraints: ['1 <= temps.length <= 10^5', '-100 <= temps[i] <= 100'],
  signature: { name: 'daysUntilWarmer', params: [{ name: 'temps', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[73, 74, 75, 71, 69, 72, 76, 73]], explanation: 'Day 0 (73) waits 1 day for 74. Day 2 (75) waits 4 days for the 76 on day 6. The last two days have no warmer day after them, so they get 0.' },
    { args: [[30, 40, 50, 60]], explanation: 'Each day except the last is followed immediately by a warmer one.' },
    { args: [[30, 60, 90]], explanation: 'Days 0 and 1 each wait 1 day. The last day has no warmer day after it, so it gets 0.' },
  ],
  hints: [
    'For each day, scanning forward works but can take O(n^2) in total. Which days are still "waiting" for a warmer day?',
    'Keep a stack of indices of days that have not found a warmer day yet. Their temperatures only ever decrease from bottom to top.',
    'When today is warmer than the day on top of the stack, that day is answered: its answer is today - thatIndex. Keep popping while that holds.',
  ],
  approach: `Maintain a stack of indices whose answers are still unknown, with temperatures non-increasing from bottom to top (a monotonic stack). For each day \`i\`, while the stack is non-empty and \`temps[i]\` is greater than the temperature at the top index \`j\`, pop \`j\` and set \`answer[j] = i - j\`. Then push \`i\`. Each index is pushed and popped at most once, so the whole thing is O(n). Indices left on the stack keep the default answer 0.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([t]) {
    const ans = new Array(t.length).fill(0);
    const stack = [];
    for (let i = 0; i < t.length; i++) {
      while (stack.length && t[i] > t[stack[stack.length - 1]]) { const j = stack.pop(); ans[j] = i - j; }
      stack.push(i);
    }
    return ans;
  },
  brute([t]) {
    return t.map((x, i) => {
      for (let j = i + 1; j < t.length; j++) if (t[j] > x) return j - i;
      return 0;
    });
  },
  hidden() {
    const r = rng(1414);
    const tests = [
      [[50]], [[50, 50]], [[50, 51]], [[51, 50]], [[1, 2, 3, 4, 5]], [[5, 4, 3, 2, 1]], [[70, 70, 70, 71]], [[-100, 100]], [[100, -100]],
      [[3, 1, 2, 5, 4, 6]], [[89, 62, 70, 58, 47, 47, 46, 76, 100, 70]],
    ];
    for (const [n, lo, hi] of [[12, 0, 10], [60, -20, 40], [500, -100, 100], [3000, -100, 100]]) tests.push([arr(r, n, lo, hi)]);
    tests.push([Array.from({ length: 3000 }, (_, i) => 100 - Math.floor(i / 30))]); // long descending stretch
    return tests;
  },
};
