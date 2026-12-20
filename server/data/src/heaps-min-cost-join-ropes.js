import { rng, int, arr } from '../lib.js';

export default {
  slug: 'min-cost-join-ropes',
  title: 'Join the Ropes Cheaply',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['heap', 'greedy', 'huffman'],
  description: `You have ropes with lengths \`sticks[i]\`. Joining two ropes of lengths \`x\` and \`y\` costs \`x + y\` and produces one rope of length \`x + y\`.

Keep joining until a single rope remains. Return the **minimum total cost** to join all the ropes. If there is only one rope, the cost is \`0\`.`,
  constraints: ['1 <= sticks.length <= 1000', '1 <= sticks[i] <= 10^4', 'The answer fits in a 32-bit signed integer'],
  signature: { name: 'connectSticks', params: [{ name: 'sticks', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[2, 4, 3]], explanation: 'Join 2 and 3 (cost 5), then join 5 and 4 (cost 9): total 14.' },
    { args: [[1, 8, 3, 5]], explanation: 'Join 1+3=4, then 4+5=9, then 9+8=17: total 4 + 9 + 17 = 30.' },
    { args: [[5]], explanation: 'A single rope needs no joining.' },
  ],
  hints: [
    'Every rope that gets joined early is paid for again in each later join it takes part in. So which ropes should be joined first?',
    'Always join the two shortest ropes.',
    'A min-heap gives the two smallest in O(log n) and lets you insert the merged rope.',
  ],
  approach: `Greedy with a min-heap (this is Huffman coding). Put all lengths in a min-heap. While more than one rope remains, pop the two smallest, add their sum to the total cost, and push the sum back. Joining the shortest ropes first keeps long ropes from being paid for repeatedly. The total cost after the last join is the answer.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([sticks]) {
    const h = [];
    const push = (x) => { h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
    const pop = () => { const top = h[0]; const last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1; const rr = l + 1; if (l < h.length && h[l] < h[m]) m = l; if (rr < h.length && h[rr] < h[m]) m = rr; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
    sticks.forEach(push);
    let total = 0;
    while (h.length > 1) { const a = pop(); const b = pop(); total += a + b; push(a + b); }
    return total;
  },
  brute([sticks]) {
    const a = [...sticks].sort((x, y) => x - y);
    let total = 0;
    while (a.length > 1) {
      const s = a.shift() + a.shift();
      total += s;
      let i = 0;
      while (i < a.length && a[i] < s) i++;
      a.splice(i, 0, s);
    }
    return total;
  },
  hidden() {
    const r = rng(6302);
    const tests = [[[2, 4, 3]], [[1, 8, 3, 5]], [[5]], [[1, 1]], [[1, 1, 1, 1]], [[10000, 10000]], [[1, 2, 3, 4, 5]], [[7, 7, 7]]];
    for (const [n, hi] of [[10, 10], [50, 100], [200, 1000], [500, 10000], [1000, 10000], [1000, 3], [1000, 1], [64, 50]]) tests.push([arr(r, n, 1, hi)]);
    return tests;
  },
};
