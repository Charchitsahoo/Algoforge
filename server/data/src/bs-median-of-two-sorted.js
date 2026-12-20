import { rng, int, arr } from '../lib.js';

export default {
  slug: 'median-of-two-sorted',
  title: 'Median of Two Sorted Arrays',
  topic: 'binary-search',
  difficulty: 'hard',
  tags: ['binary-search', 'divide-and-conquer', 'array'],
  description: `You are given two sorted (ascending) integer arrays \`a\` and \`b\`. Return the **median** of all their elements combined, as if the two arrays had been merged into one sorted array.

If the merged array has an even number of elements, the median is the average of its two middle elements. Your solution should run in O(log(m + n)) time, where m and n are the array lengths.`,
  constraints: ['0 <= a.length, b.length <= 1000', '1 <= a.length + b.length', '-10^6 <= a[i], b[i] <= 10^6', 'a and b are sorted in ascending order.'],
  signature: { name: 'medianOfTwoSorted', params: [{ name: 'a', type: 'int[]' }, { name: 'b', type: 'int[]' }], returns: 'double' },
  compare: 'float',
  examples: [
    { args: [[1, 3], [2]], explanation: 'Merged: [1, 2, 3]. The median is 2.' },
    { args: [[1, 2], [3, 4]], explanation: 'Merged: [1, 2, 3, 4]. The median is (2 + 3) / 2 = 2.5.' },
    { args: [[], [5]], explanation: 'One empty array is allowed; the median is 5.' },
  ],
  hints: [
    'Merging works in O(m + n). To beat it, avoid building the merged array and instead find where the median would be.',
    'Choose a split point in the shorter array. The split in the other array is then forced, so that exactly half of all elements lie on the left.',
    'A split is correct when the largest left element of each array is <= the smallest right element of the other. Binary search on the split of the shorter array.',
  ],
  approach: `Binary search a partition of the shorter array \`A\` (swap so A is the shorter). A partition i in A forces j = (m + n + 1) / 2 - i in B so that the left side holds half of the elements. Compare A[i-1] with B[j] and B[j-1] with A[i] (treat out-of-range as -infinity / +infinity). If A[i-1] > B[j] move i left, if B[j-1] > A[i] move i right, otherwise the partition is right and the median comes from the maximum of the left sides (odd total) or the average of that maximum and the minimum of the right sides (even total).`,
  timeComplexity: 'O(log min(m, n))',
  spaceComplexity: 'O(1)',
  solve([a, b]) {
    let A = a;
    let B = b;
    if (A.length > B.length) [A, B] = [B, A];
    const m = A.length;
    const n = B.length;
    const half = (m + n + 1) >> 1;
    let lo = 0;
    let hi = m;
    while (lo <= hi) {
      const i = (lo + hi) >> 1;
      const j = half - i;
      const aL = i > 0 ? A[i - 1] : -Infinity;
      const aR = i < m ? A[i] : Infinity;
      const bL = j > 0 ? B[j - 1] : -Infinity;
      const bR = j < n ? B[j] : Infinity;
      if (aL > bR) hi = i - 1;
      else if (bL > aR) lo = i + 1;
      else {
        const left = Math.max(aL, bL);
        if ((m + n) % 2 === 1) return left;
        return (left + Math.min(aR, bR)) / 2;
      }
    }
    throw new Error('unreachable');
  },
  brute([a, b]) {
    const all = [...a, ...b].sort((p, q) => p - q);
    const n = all.length;
    return n % 2 ? all[(n - 1) / 2] : (all[n / 2 - 1] + all[n / 2]) / 2;
  },
  hidden() {
    const r = rng(2304);
    const sorted = (n, lo, hi) => arr(r, n, lo, hi).sort((p, q) => p - q);
    const tests = [[[1, 3], [2]], [[1, 2], [3, 4]], [[], [5]], [[5], []], [[], [1, 2]], [[1], [1]], [[1, 1], [1, 1]], [[1, 2, 3], [4, 5, 6]], [[4, 5, 6], [1, 2, 3]], [[1, 2, 3, 4, 5], [10]], [[-5, -3], [-4]], [[0, 0], [0]], [[-1000000, 1000000], [0]], [[1, 3, 5, 7], [2, 4, 6, 8]]];
    for (const [m, n] of [[10, 13], [100, 3], [3, 100], [500, 500], [1000, 1], [1, 1000], [0, 1000], [999, 1000]]) tests.push([sorted(m, -1000000, 1000000), sorted(n, -1000000, 1000000)]);
    tests.push([sorted(300, 0, 20), sorted(300, 0, 20)], [sorted(50, -3, 3), sorted(51, -3, 3)]);
    return tests;
  },
};
