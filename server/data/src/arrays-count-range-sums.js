import { rng, int, arr } from '../lib.js';

export default {
  slug: 'count-range-sums',
  title: 'Count Sums in a Range',
  topic: 'arrays-hashing',
  difficulty: 'hard',
  tags: ['prefix-sum', 'merge-sort', 'divide-and-conquer'],
  description: `Given an integer array \`nums\` and two integers \`lower\` and \`upper\`, return the number of **contiguous, non-empty subarrays** whose sum lies in the closed range \`[lower, upper]\`.

Subarrays are counted by position. The array can contain negative numbers, so a sliding window does not work. Aim for O(n log n).`,
  constraints: ['1 <= nums.length <= 5000', '-10^5 <= nums[i] <= 10^5', '-10^9 <= lower <= upper <= 10^9'],
  signature: { name: 'countRangeSums', params: [{ name: 'nums', type: 'int[]' }, { name: 'lower', type: 'int' }, { name: 'upper', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[-2, 5, -1], -2, 2], explanation: 'The subarrays [-2], [-1] and [-2,5,-1] have sums -2, -1 and 2, all inside [-2, 2].' },
    { args: [[0], 0, 0], explanation: 'The single subarray sums to 0.' },
    { args: [[1, 2, 3], 10, 20], explanation: 'The largest possible sum is 6, so none qualify.' },
  ],
  hints: [
    'Use prefix sums: the sum of a subarray (i, j] is P[j] - P[i].',
    'You need the number of pairs i < j with lower <= P[j] - P[i] <= upper.',
    'Merge sort the prefix sums. While merging two sorted halves, two moving pointers count how many right-half values fall in [left + lower, left + upper].',
  ],
  approach: `Compute the n + 1 prefix sums. Count pairs (i < j) with P[j] - P[i] in [lower, upper] using merge sort on the prefix array: split into halves, count within each half recursively, then count cross pairs. For each value P[i] in the sorted left half, two pointers lo and hi in the sorted right half mark the first index with P[j] - P[i] >= lower and the first index with P[j] - P[i] > upper; the count is hi - lo, and both pointers only move forward. Then merge the halves. Total O(n log n).`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([nums, lower, upper]) {
    const P = [0];
    for (const x of nums) P.push(P[P.length - 1] + x);
    const tmp = new Array(P.length);
    const go = (l, r) => {
      if (r - l <= 1) return 0;
      const m = (l + r) >> 1;
      let cnt = go(l, m) + go(m, r);
      let lo = m;
      let hi = m;
      for (let i = l; i < m; i++) {
        while (lo < r && P[lo] - P[i] < lower) lo++;
        while (hi < r && P[hi] - P[i] <= upper) hi++;
        cnt += hi - lo;
      }
      let a = l;
      let b = m;
      let k = l;
      while (a < m && b < r) tmp[k++] = P[a] <= P[b] ? P[a++] : P[b++];
      while (a < m) tmp[k++] = P[a++];
      while (b < r) tmp[k++] = P[b++];
      for (let x = l; x < r; x++) P[x] = tmp[x];
      return cnt;
    };
    return go(0, P.length);
  },
  brute([nums, lower, upper]) {
    let ans = 0;
    for (let i = 0; i < nums.length; i++) {
      let s = 0;
      for (let j = i; j < nums.length; j++) { s += nums[j]; if (s >= lower && s <= upper) ans++; }
    }
    return ans;
  },
  hidden() {
    const r = rng(6006);
    const tests = [[[0], 0, 0], [[1], 1, 1], [[1], 2, 3], [[-1], -1, -1], [[-2, 5, -1], -2, 2], [[1, 2, 3], 10, 20], [[0, 0, 0], 0, 0], [[100000, -100000], -1000000000, 1000000000], [[3, -3, 3, -3], 0, 0], [[5, 5, 5], 5, 10]];
    for (const [n, hi, lo, up] of [[12, 10, -5, 5], [100, 100, -50, 200], [600, 1000, 0, 5000], [2000, 100000, -100000, 100000], [3000, 5, -3, 3], [3000, 100000, -1000000000, 1000000000], [4000, 100000, 20000, 50000]]) tests.push([arr(r, n, -hi, hi), lo, up]);
    return tests;
  },
};
