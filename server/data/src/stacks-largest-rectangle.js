import { rng, arr } from '../lib.js';

export default {
  slug: 'largest-rectangle',
  title: 'Largest Rectangle in a Histogram',
  topic: 'stacks-queues',
  difficulty: 'hard',
  tags: ['monotonic-stack', 'array'],
  description: `A histogram is made of bars of width 1 standing side by side. \`heights[i]\` is the height of bar \`i\`.

Return the area of the largest rectangle that fits **entirely inside** the histogram. The rectangle must be aligned with the axes, and its width covers consecutive bars (its height is limited by the shortest bar it covers).`,
  constraints: ['1 <= heights.length <= 10^4', '0 <= heights[i] <= 10^4'],
  signature: { name: 'largestRectangle', params: [{ name: 'heights', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[2, 1, 5, 6, 2, 3]], explanation: 'The best rectangle spans the bars with heights 5 and 6, with height 5 and width 2: area 10.' },
    { args: [[2, 4]], explanation: 'Either one bar of height 4 (area 4) or two bars of height 2 (area 4).' },
    { args: [[0, 0]], explanation: 'All bars have height zero, so the area is zero.' },
  ],
  hints: [
    'Every maximal rectangle is limited by its shortest bar. For each bar, how far can it extend left and right while staying that tall?',
    'You need, for each bar, the nearest smaller bar on the left and on the right. A monotonic stack finds all of them in one pass.',
    'Keep a stack of indices with increasing heights. When a shorter bar arrives, pop taller bars and compute the area each one could span, using the new top of the stack as the left boundary.',
  ],
  approach: `Scan the bars left to right with a stack of indices whose heights are increasing. When a bar \`i\` is shorter than the bar on top, pop the top as height \`h\`; its rectangle extends from just after the new stack top up to \`i - 1\`, so the width is \`i - newTop - 1\` (or \`i\` if the stack is empty). Track the maximum \`h * width\`. A sentinel bar of height 0 at the end flushes the stack. Every bar is pushed and popped once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([heights]) {
    const st = [];
    let best = 0;
    for (let i = 0; i <= heights.length; i++) {
      const cur = i === heights.length ? 0 : heights[i];
      while (st.length && heights[st[st.length - 1]] >= cur) {
        const h = heights[st.pop()];
        const left = st.length ? st[st.length - 1] : -1;
        best = Math.max(best, h * (i - left - 1));
      }
      st.push(i);
    }
    return best;
  },
  brute([heights]) {
    let best = 0;
    for (let i = 0; i < heights.length; i++) {
      let minH = Infinity;
      for (let j = i; j < heights.length; j++) { minH = Math.min(minH, heights[j]); best = Math.max(best, minH * (j - i + 1)); }
    }
    return best;
  },
  hidden() {
    const r = rng(3004);
    const tests = [[[0]], [[5]], [[2, 1, 5, 6, 2, 3]], [[2, 4]], [[0, 0]], [[1, 1, 1, 1]], [[1, 2, 3, 4, 5]], [[5, 4, 3, 2, 1]], [[3, 6, 5, 7, 4, 8, 1, 0]], [[10000, 10000, 10000]], [[4, 2, 0, 3, 2, 5]], [[2, 1, 2]]];
    for (const [n, hi] of [[12, 10], [100, 100], [1000, 10000], [3000, 10], [4000, 10000]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([new Array(4000).fill(10000)], [Array.from({ length: 4000 }, (_, i) => (i % 2 ? 10000 : 1))]);
    return tests;
  },
};
