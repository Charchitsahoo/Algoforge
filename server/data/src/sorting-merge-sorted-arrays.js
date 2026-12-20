import { rng, int, arr } from '../lib.js';

export default {
  slug: 'merge-sorted-arrays',
  title: 'Merge Two Sorted Arrays',
  topic: 'sorting',
  difficulty: 'easy',
  tags: ['sorting', 'two-pointers', 'merge'],
  description: `You are given two integer arrays \`a\` and \`b\`, each sorted in non-decreasing order. Return a **new array** that contains all elements of both arrays, also sorted in non-decreasing order.

Do it in O(m + n) time by taking advantage of the fact that both inputs are already sorted.`,
  constraints: ['0 <= a.length, b.length <= 1500', '-10^6 <= a[i], b[i] <= 10^6', 'Both arrays are sorted in non-decreasing order'],
  signature: { name: 'mergeSorted', params: [{ name: 'a', type: 'int[]' }, { name: 'b', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 3, 5], [2, 4, 6]], explanation: 'Interleaving gives [1, 2, 3, 4, 5, 6].' },
    { args: [[1, 1], [1]], explanation: 'Equal values are all kept.' },
    { args: [[], [7, 8]], explanation: 'One side empty: the result is the other array.' },
  ],
  hints: [
    'Concatenating and calling sort works but ignores that the inputs are sorted.',
    'Keep one pointer in each array. The smaller of the two current elements is the next one to output.',
    'When one array runs out, copy the rest of the other.',
  ],
  approach: `Two-pointer merge, the same step used in merge sort. Compare a[i] and b[j]; append the smaller to the result and advance that pointer (taking from a on ties keeps the merge stable). After the loop, append whatever remains of either array. Each element is touched once.`,
  timeComplexity: 'O(m + n)',
  spaceComplexity: 'O(m + n)',
  solve([a, b]) {
    const out = [];
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
    while (i < a.length) out.push(a[i++]);
    while (j < b.length) out.push(b[j++]);
    return out;
  },
  brute([a, b]) { return [...a, ...b].sort((x, y) => x - y); },
  hidden() {
    const r = rng(5015);
    const tests = [[[], []], [[1], []], [[], [1]], [[1], [1]], [[1, 2, 3], [4, 5, 6]], [[4, 5, 6], [1, 2, 3]], [[1, 3, 5], [2, 4, 6]], [[-3, -3, 0], [-3, 0, 0]], [[-1000000, 1000000], [0]], [[2, 2, 2], [2, 2]]];
    const s = (n, lo, hi) => arr(r, n, lo, hi).sort((x, y) => x - y);
    for (const [m, n] of [[5, 7], [40, 3], [3, 40], [300, 300], [1000, 1500], [1500, 1500]]) tests.push([s(m, -1000000, 1000000), s(n, -1000000, 1000000)]);
    tests.push([s(1000, 0, 5), s(1000, 0, 5)]);
    return tests;
  },
};
