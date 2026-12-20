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
  slug: 'maximize-capital',
  title: 'Maximize Capital With K Projects',
  topic: 'heaps-greedy',
  difficulty: 'hard',
  tags: ['heap', 'greedy', 'sorting'],
  description: `You are about to start a company and can complete **at most \`k\`** distinct projects. You begin with \`w\` units of capital. Project \`i\` pays a pure profit of \`profits[i]\` but requires you to have **at least** \`capital[i]\` units of capital to start it. After finishing a project, its profit is added to your capital. Each project can be done at most once.

Pick at most \`k\` projects, in an order that is feasible at each step, to maximize your final capital. Return that final amount.`,
  constraints: ['1 <= k <= 10^4', '0 <= w <= 10^9', 'profits.length == capital.length', '1 <= profits.length <= 5000', '0 <= profits[i] <= 10^4', '0 <= capital[i] <= 10^9'],
  signature: { name: 'maximizeCapital', params: [{ name: 'k', type: 'int' }, { name: 'w', type: 'int' }, { name: 'profits', type: 'int[]' }, { name: 'capital', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [2, 0, [1, 2, 3], [0, 1, 1]], explanation: 'Do project 0 (profit 1) first since it needs no capital. Now with 1 unit you can do project 2 (profit 3). Final capital 4.' },
    { args: [3, 0, [1, 2, 3], [0, 1, 2]], explanation: 'Projects unlock one after another: capital goes 0 -> 1 -> 3 -> 6.' },
    { args: [1, 0, [5], [1]], explanation: 'The only project needs 1 unit of capital but you have 0, so nothing can be done.' },
  ],
  hints: [
    'At each step, among the projects you can currently afford, the best choice is the one with the largest profit. Why does picking the best one never hurt?',
    'Sort projects by required capital so that you can add newly affordable projects as your capital grows.',
    'Keep the profits of the affordable projects in a max-heap and pop the largest one each round, up to k rounds.',
  ],
  approach: `Greedy with a heap. Sort the projects by capital requirement. Repeat up to k times: move every project whose capital requirement is at most the current capital from the sorted list into a max-heap keyed by profit, then pop the most profitable one and add it to the capital. If the heap is empty, stop. Choosing the most profitable affordable project is always safe because profit never reduces your options (capital only grows), so it can only unlock more projects.`,
  timeComplexity: 'O((n + k) log n)',
  spaceComplexity: 'O(n)',
  solve([k, w, profits, capital]) {
    const order = profits.map((_, i) => i).sort((a, b) => capital[a] - capital[b]);
    const h = new MaxHeap();
    let p = 0;
    for (let round = 0; round < k; round++) {
      while (p < order.length && capital[order[p]] <= w) h.push(profits[order[p++]]);
      if (!h.size) break;
      w += h.pop();
    }
    return w;
  },
  brute([k, w, profits, capital]) {
    const used = new Array(profits.length).fill(false);
    for (let round = 0; round < k; round++) {
      let best = -1;
      for (let i = 0; i < profits.length; i++) if (!used[i] && capital[i] <= w && (best < 0 || profits[i] > profits[best])) best = i;
      if (best < 0) break;
      used[best] = true;
      w += profits[best];
    }
    return w;
  },
  hidden() {
    const r = rng(5042);
    const tests = [[1, 0, [1], [0]], [1, 0, [5], [1]], [2, 0, [1, 2, 3], [0, 1, 1]], [3, 0, [1, 2, 3], [0, 1, 2]], [1, 5, [1, 100], [5, 6]], [2, 5, [1, 100], [5, 6]], [10, 0, [0, 0], [0, 0]], [4, 1000000000, [10000, 10000], [1000000000, 1000000000]], [3, 0, [5, 4, 3], [0, 0, 0]], [2, 0, [1, 1, 1000], [0, 0, 2]], [5, 2, [1, 2, 3], [1, 1, 100]]];
    for (const [n, k, wMax, capMax, pMax] of [[8, 4, 3, 10, 10], [40, 10, 20, 100, 100], [300, 50, 5, 500, 1000], [1500, 400, 50, 3000, 10000], [3000, 3000, 0, 1000000, 10000], [3000, 100, 1000000000, 1000000000, 10000]]) {
      tests.push([k, int(r, 0, wMax), arr(r, n, 0, pMax), arr(r, n, 0, capMax)]);
      tests.push([int(r, 1, k), int(r, 0, wMax), arr(r, n, 0, pMax), arr(r, n, 0, Math.max(1, Math.floor(capMax / 10)))]);
    }
    return tests;
  },
};
