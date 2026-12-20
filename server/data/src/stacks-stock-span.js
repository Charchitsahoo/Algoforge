import { rng, arr } from '../lib.js';

export default {
  slug: 'stock-span',
  title: 'Stock Price Span',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['monotonic-stack', 'array'],
  description: `Given the daily \`prices\` of a stock, the **span** of day \`i\` is the number of consecutive days ending at day \`i\` (including day \`i\`) on which the price was **less than or equal to** \`prices[i]\`. Return the array of spans for all days.`,
  constraints: ['1 <= prices.length <= 5000', '1 <= prices[i] <= 10^5'],
  signature: { name: 'stockSpans', params: [{ name: 'prices', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[100, 80, 60, 70, 60, 75, 85]], explanation: 'Spans are 1, 1, 1, 2, 1, 4, 6. For example the 75 on day 5 covers 75, 60, 70 and 60 before the 80 stops it.' },
    { args: [[1, 2, 3]], explanation: 'Each day beats all earlier days: spans 1, 2, 3.' },
    { args: [[3, 2, 1]], explanation: 'Every price is below the previous one, so each span is 1.' },
  ],
  hints: [
    'For each day you want the nearest earlier day with a strictly higher price.',
    'Keep a stack of indices with strictly decreasing prices.',
    'Pop while the top price is <= today, then the span is today minus the new top index (or today + 1 if empty).',
  ],
  approach: `Monotonic stack of indices whose prices are strictly decreasing from bottom to top. For day i pop every index whose price is <= prices[i]; those days are all inside today's span. If the stack is empty the span is i + 1, otherwise it is i - top. Push i. Each index is pushed and popped once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([p]) {
    const st = [];
    return p.map((x, i) => {
      while (st.length && p[st[st.length - 1]] <= x) st.pop();
      const span = st.length ? i - st[st.length - 1] : i + 1;
      st.push(i);
      return span;
    });
  },
  brute([p]) { return p.map((x, i) => { let c = 0; for (let j = i; j >= 0 && p[j] <= x; j--) c++; return c; }); },
  hidden() {
    const r = rng(7501);
    const tests = [[[100, 80, 60, 70, 60, 75, 85]], [[1, 2, 3]], [[3, 2, 1]], [[5]], [[2, 2, 2, 2]], [[1, 100000]], [[10, 4, 5, 90, 120, 80]]];
    for (const [n, hi] of [[10, 10], [100, 100], [1000, 100000], [5000, 100000], [5000, 3], [3000, 20]]) tests.push([arr(r, n, 1, hi)]);
    tests.push([Array.from({ length: 5000 }, (_, i) => i + 1)]);
    return tests;
  },
};
