import { rng, int } from '../lib.js';

export default {
  slug: 'k-smallest-pair-sums',
  title: 'K Smallest Pair Sums',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['heap', 'sorted-arrays', 'k-way-merge'],
  description: `You are given two integer arrays \`nums1\` and \`nums2\`, each sorted in **non-decreasing** order, and an integer \`k\`.

Form all pairs \`(nums1[i], nums2[j])\`, one element from each array (pairs are counted by position, so equal values at different positions are different pairs). Return the **sums of the k pairs with the smallest sums**, as an array sorted in ascending order.`,
  constraints: ['1 <= nums1.length, nums2.length <= 300', '-10^4 <= nums1[i], nums2[j] <= 10^4', 'Both arrays are sorted in non-decreasing order', '1 <= k <= min(1000, nums1.length * nums2.length)'],
  signature: { name: 'kSmallestPairSums', params: [{ name: 'nums1', type: 'int[]' }, { name: 'nums2', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 7, 11], [2, 4, 6], 3], explanation: 'The smallest sums are 3 (1+2), 5 (1+4) and 7 (1+6); every other pair, such as 7+2 = 9, is larger.' },
    { args: [[1, 1, 2], [1, 2, 3], 2], explanation: 'Two different pairs (1, 1) both sum to 2.' },
    { args: [[1, 2], [3, 4], 3], explanation: 'Sums are 4, 5, 5, 6; the three smallest are 4, 5, 5.' },
  ],
  hints: [
    'There are up to n * m pairs, but you only need k of them.',
    'The smallest pair is always (nums1[0], nums2[0]). When pair (i, j) is the smallest remaining, the next candidates are (i, j + 1) and (i + 1, j).',
    'Use a min-heap of candidate pairs keyed by their sum, and avoid inserting the same pair twice (for example, start with all (i, 0) and only advance j).',
  ],
  approach: `K-way merge with a min-heap. Each row i of the implicit matrix nums1[i] + nums2[j] is sorted in j, so start the heap with (nums1[i] + nums2[0], i, 0) for the first min(n, k) rows. Pop the smallest, append its sum to the result, and if j + 1 < m push (nums1[i] + nums2[j+1], i, j+1). Stop after k pops. Starting with only the first column avoids duplicate pushes.`,
  timeComplexity: 'O(k log min(n, k))',
  spaceComplexity: 'O(min(n, k))',
  solve([a, b, k]) {
    const h = [];
    const less = (x, y) => x[0] < y[0];
    const push = (x) => { h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (!less(h[i], h[p])) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
    const pop = () => { const top = h[0]; const last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1; const rr = l + 1; if (l < h.length && less(h[l], h[m])) m = l; if (rr < h.length && less(h[rr], h[m])) m = rr; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
    for (let i = 0; i < Math.min(a.length, k); i++) push([a[i] + b[0], i, 0]);
    const out = [];
    while (out.length < k && h.length) {
      const [s, i, j] = pop();
      out.push(s);
      if (j + 1 < b.length) push([a[i] + b[j + 1], i, j + 1]);
    }
    return out;
  },
  brute([a, b, k]) {
    const all = [];
    for (const x of a) for (const y of b) all.push(x + y);
    all.sort((p, q) => p - q);
    return all.slice(0, k);
  },
  hidden() {
    const r = rng(6305);
    const tests = [[[1, 7, 11], [2, 4, 6], 3], [[1, 1, 2], [1, 2, 3], 2], [[1, 2], [3, 4], 3], [[1], [1], 1], [[-5, 0, 5], [-5, 0, 5], 9], [[1, 1, 1], [1, 1, 1], 5], [[1, 2, 3], [1], 3]];
    const sorted = (n, lo, hi) => Array.from({ length: n }, () => int(r, lo, hi)).sort((x, y) => x - y);
    for (const [n, m, k, hi] of [[5, 6, 10, 20], [30, 30, 100, 100], [100, 200, 500, 10000], [300, 300, 1000, 10000], [300, 300, 1, 10000], [1, 300, 300, 10000], [300, 1, 300, 5], [300, 300, 1000, 3], [50, 20, 1000, 10000]]) tests.push([sorted(n, -hi, hi), sorted(m, -hi, hi), Math.min(k, n * m)]);
    return tests;
  },
};
