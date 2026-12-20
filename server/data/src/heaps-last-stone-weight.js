import { rng, int, arr } from '../lib.js';

class MaxHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(v) {
    const a = this.a;
    a.push(v);
    let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (a[p] >= a[i]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l] > a[m]) m = l;
        if (r < a.length && a[r] > a[m]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

export default {
  slug: 'last-stone-weight',
  title: 'Smash the Heaviest Stones',
  topic: 'heaps-greedy',
  difficulty: 'easy',
  tags: ['heap', 'priority-queue', 'simulation'],
  description: `You have a collection of stones, where \`stones[i]\` is the weight of the i-th stone. Each turn, take the **two heaviest** stones and smash them together. Suppose their weights are \`x <= y\`:

- if \`x == y\`, both stones are destroyed;
- if \`x != y\`, the stone of weight \`x\` is destroyed and the other becomes a stone of weight \`y - x\`.

Continue until at most one stone is left. Return the weight of the last stone, or \`0\` if no stones are left.`,
  constraints: ['1 <= stones.length <= 1000', '1 <= stones[i] <= 1000'],
  signature: { name: 'lastStoneWeight', params: [{ name: 'stones', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[2, 7, 4, 1, 8, 1]], explanation: '8 and 7 become 1; then 4 and 2 become 2; then 2 and 1 become 1; then 1 and 1 destroy each other, leaving one stone of weight 1.' },
    { args: [[1]], explanation: 'A single stone is already the last stone.' },
    { args: [[3, 3]], explanation: 'Two equal stones destroy each other.' },
  ],
  hints: [
    'Each turn you need the two largest values, and then you put back a new value. What data structure supports that efficiently?',
    'A max-heap gives you the largest element in O(log n).',
    'Pop twice, push the difference when it is not zero, and repeat while at least two stones remain.',
  ],
  approach: `Put all weights in a max-heap. While the heap holds at least two stones, pop the two largest, y then x. If they differ, push y - x back. When the loop ends, return the remaining stone's weight if there is one, or 0. Each smash removes at least one stone, so there are fewer than n rounds, each costing O(log n).`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([stones]) {
    const h = new MaxHeap();
    for (const s of stones) h.push(s);
    while (h.size > 1) { const y = h.pop(); const x = h.pop(); if (y !== x) h.push(y - x); }
    return h.size ? h.pop() : 0;
  },
  brute([stones]) {
    let a = [...stones];
    while (a.length > 1) {
      a.sort((p, q) => q - p);
      const y = a.shift();
      const x = a.shift();
      if (y !== x) a.push(y - x);
    }
    return a.length ? a[0] : 0;
  },
  hidden() {
    const r = rng(5039);
    const tests = [[[1]], [[1000]], [[3, 3]], [[1, 2]], [[2, 7, 4, 1, 8, 1]], [[1, 1, 1]], [[5, 5, 5, 5]], [[10, 4, 3]], [[1, 3]], [[9, 3, 2, 10]], [[1000, 1, 1000, 1, 1000]]];
    for (const [n, hi] of [[8, 10], [40, 50], [200, 1000], [600, 1000], [1000, 1000], [1000, 5]]) tests.push([arr(r, n, 1, hi)]);
    return tests;
  },
};
