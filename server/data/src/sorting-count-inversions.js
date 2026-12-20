import { rng, arr } from '../lib.js';

export default {
  slug: 'count-inversions',
  title: 'Count Inversions',
  topic: 'sorting',
  difficulty: 'hard',
  tags: ['merge-sort', 'divide-and-conquer', 'array'],
  description: `An **inversion** in an array \`nums\` is a pair of indices \`(i, j)\` with \`i < j\` and \`nums[i] > nums[j]\`. A sorted array has none, and a reversed array of distinct values has the most.

Return the total number of inversions in \`nums\`. The count can be large, so the result type is \`long\`. A solution that checks every pair is too slow for the largest inputs; aim for O(n log n).`,
  constraints: ['0 <= nums.length <= 10^4', '-10^5 <= nums[i] <= 10^5'],
  signature: { name: 'countInversions', params: [{ name: 'nums', type: 'int[]' }], returns: 'long' },
  compare: 'exact',
  examples: [
    { args: [[2, 4, 1, 3, 5]], explanation: 'The inversions are (2,1), (4,1) and (4,3): three in total.' },
    { args: [[5, 4, 3, 2, 1]], explanation: 'Every pair is inverted: 5 * 4 / 2 = 10.' },
    { args: [[1, 2, 3]], explanation: 'Sorted arrays have no inversions.' },
  ],
  hints: [
    'Think about merge sort. When two sorted halves are merged, what does it mean if an element of the right half is placed before elements of the left half?',
    'During the merge, whenever you take an element from the right half while the left half still has k elements remaining, those k elements are all greater than it: add k inversions.',
    'Count inversions inside each half recursively and add the cross-half inversions found while merging. Use a 64-bit counter.',
  ],
  approach: `Run merge sort. Inversions are of three kinds: both elements in the left half, both in the right half, or one in each. The first two come from the recursive calls. For the third, merge two sorted halves; each time an element from the right half is output before the remaining \`k\` elements of the left half, those \`k\` left elements are all larger and form \`k\` inversions with it. A Fenwick tree over compressed values is an alternative.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const a = [...nums];
    const tmp = new Array(a.length);
    const rec = (lo, hi) => {
      if (hi - lo < 2) return 0;
      const mid = (lo + hi) >> 1;
      let inv = rec(lo, mid) + rec(mid, hi);
      let i = lo;
      let j = mid;
      let k = lo;
      while (i < mid && j < hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { tmp[k++] = a[j++]; inv += mid - i; }
      }
      while (i < mid) tmp[k++] = a[i++];
      while (j < hi) tmp[k++] = a[j++];
      for (let t = lo; t < hi; t++) a[t] = tmp[t];
      return inv;
    };
    return rec(0, a.length);
  },
  brute([nums]) {
    let c = 0;
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (nums[i] > nums[j]) c++;
    return c;
  },
  hidden() {
    const r = rng(2407);
    const tests = [[[]], [[7]], [[1, 2]], [[2, 1]], [[2, 4, 1, 3, 5]], [[5, 4, 3, 2, 1]], [[1, 2, 3]], [[3, 3, 3]], [[1, 1, 0, 0]], [[-5, 5, -5, 5]], [[100000, -100000]]];
    for (const [n, lo, hi] of [[12, -5, 5], [100, -100000, 100000], [1000, -100000, 100000], [5000, -50, 50], [8000, -100000, 100000]]) tests.push([arr(r, n, lo, hi)]);
    tests.push([Array.from({ length: 8000 }, (_, i) => 8000 - i)], [Array.from({ length: 8000 }, (_, i) => i)]);
    return tests;
  },
};
