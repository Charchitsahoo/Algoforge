import { rng, int } from '../lib.js';

export default {
  slug: 'smallest-range-k-lists',
  title: 'Smallest Range Covering All Lists',
  topic: 'heaps-greedy',
  difficulty: 'hard',
  tags: ['heap', 'sliding-window', 'k-way-merge'],
  description: `You are given \`k\` lists of integers \`nums\`, each sorted in **non-decreasing** order. Find the **smallest range** \`[a, b]\` that contains **at least one number from each of the k lists**.

Range \`[a, b]\` is smaller than \`[c, d]\` if \`b - a < d - c\`, or if they have the same length and \`a < c\`. Return the smallest range as \`[a, b]\`.`,
  constraints: ['1 <= k <= 20', '1 <= nums[i].length <= 100', '-10^5 <= nums[i][j] <= 10^5', 'Each nums[i] is sorted in non-decreasing order'],
  signature: { name: 'smallestRange', params: [{ name: 'nums', type: 'int[][]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[[4, 10, 15, 24, 26], [0, 9, 12, 20], [5, 18, 22, 30]]], explanation: 'The range [20, 24] contains 24 from list 1, 20 from list 2 and 22 from list 3.' },
    { args: [[[1, 2, 3], [1, 2, 3], [1, 2, 3]]], explanation: 'The single value 1 appears in every list, so [1, 1] works.' },
    { args: [[[1], [2]]], explanation: 'The range must contain both 1 and 2.' },
  ],
  hints: [
    'Keep one pointer per list and look at the current elements: their min and max form a valid range.',
    'To shrink the range you must move the list that holds the current minimum forward.',
    'A min-heap holds the current elements; track the current maximum separately. Stop when a list runs out.',
  ],
  approach: `K-way merge with a min-heap. Put the first element of every list in the heap and track the maximum among them. The current range is [heap minimum, tracked maximum]; record it if it is smaller than the best so far (shorter length, or equal length with a smaller start). Then pop the minimum, advance in that list; if the list is exhausted stop, otherwise push the next element and update the maximum. The minimum is the only element that can be improved, so no smaller range is skipped.`,
  timeComplexity: 'O(N log k) where N is the total number of elements',
  spaceComplexity: 'O(k)',
  solve([nums]) {
    const k = nums.length;
    const h = [];
    const less = (x, y) => x[0] < y[0];
    const push = (x) => { h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (!less(h[i], h[p])) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
    const pop = () => { const top = h[0]; const last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1; const rr = l + 1; if (l < h.length && less(h[l], h[m])) m = l; if (rr < h.length && less(h[rr], h[m])) m = rr; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
    let mx = -Infinity;
    for (let i = 0; i < k; i++) { push([nums[i][0], i, 0]); mx = Math.max(mx, nums[i][0]); }
    let best = [h[0][0], mx];
    for (;;) {
      const [v, i, j] = pop();
      if (mx - v < best[1] - best[0] || (mx - v === best[1] - best[0] && v < best[0])) best = [v, mx];
      if (j + 1 === nums[i].length) break;
      const nv = nums[i][j + 1];
      mx = Math.max(mx, nv);
      push([nv, i, j + 1]);
    }
    return best;
  },
  brute([nums]) {
    const starts = [...new Set(nums.flat())].sort((x, y) => x - y);
    let best = null;
    for (const a of starts) {
      let b = a;
      let ok = true;
      for (const list of nums) {
        const v = list.find((x) => x >= a);
        if (v === undefined) { ok = false; break; }
        b = Math.max(b, v);
      }
      if (!ok) continue;
      if (best === null || b - a < best[1] - best[0] || (b - a === best[1] - best[0] && a < best[0])) best = [a, b];
    }
    return best;
  },
  hidden() {
    const r = rng(6308);
    const tests = [[[[4, 10, 15, 24, 26], [0, 9, 12, 20], [5, 18, 22, 30]]], [[[1, 2, 3], [1, 2, 3], [1, 2, 3]]], [[[1], [2]]], [[[5]]], [[[1, 5, 9]]], [[[1, 2, 3, 4, 5], [100]]], [[[-5, -1], [0, 4], [2, 3]]], [[[10, 10], [10, 10]]]];
    const sorted = (n, lo, hi) => Array.from({ length: n }, () => int(r, lo, hi)).sort((x, y) => x - y);
    for (const [k, len, lo, hi] of [[3, 5, 0, 30], [5, 10, -100, 100], [10, 30, -1000, 1000], [20, 100, -100000, 100000], [20, 100, 0, 50], [20, 5, -100000, 100000], [2, 100, -100000, 100000], [8, 60, 0, 1000], [20, 100, -3, 3]]) tests.push([Array.from({ length: k }, () => sorted(int(r, 1, len), lo, hi))]);
    return tests;
  },
};
