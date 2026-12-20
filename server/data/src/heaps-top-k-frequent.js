import { rng, int, shuffle } from '../lib.js';

const ranked = (nums) => {
  const c = new Map();
  for (const x of nums) c.set(x, (c.get(x) || 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
};

export default {
  slug: 'top-k-frequent',
  title: 'Top K Frequent Values',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['heap', 'hash-map', 'bucket-sort'],
  description: `Given an integer array \`nums\` and an integer \`k\`, return the \`k\` values that appear **most often** in \`nums\`. You may return them in any order.

The input is built so that the answer is unique: the value in position \`k\` of the frequency ranking appears strictly more often than the value in position \`k + 1\` (if there is one). Your algorithm should be faster than O(n log n) when \`k\` is small.`,
  constraints: ['1 <= nums.length <= 10^4', '-10^4 <= nums[i] <= 10^4', '1 <= k <= number of distinct values in nums', 'The set of the k most frequent values is unique.'],
  signature: { name: 'topKFrequent', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int[]' },
  compare: 'unordered',
  examples: [
    { args: [[1, 1, 1, 2, 2, 3], 2], explanation: '1 appears 3 times, 2 appears twice, 3 once. The top two are 1 and 2.' },
    { args: [[7], 1], explanation: 'A single value is trivially the most frequent.' },
    { args: [[4, 4, 4, 5, 5, 6, 6, 6, 6], 1], explanation: '6 appears four times, more than anything else.' },
  ],
  hints: [
    'Start by counting how many times each value occurs.',
    'You need the k entries with the largest counts. A min-heap of size k keeps the best k seen so far in O(n log k).',
    'Alternatively, a count can never exceed n, so you can put values into buckets indexed by frequency and read the buckets from the highest index down.',
  ],
  approach: `Count frequencies with a hash map. Then keep a min-heap ordered by frequency holding at most k entries: push each (value, count) and pop the smallest when the heap grows beyond k. The heap ends with the k most frequent values. A bucket-sort variant places each value in bucket[count] and collects values from the highest bucket downward in O(n) time.`,
  timeComplexity: 'O(n log k)',
  spaceComplexity: 'O(n)',
  solve([nums, k]) {
    const c = new Map();
    for (const x of nums) c.set(x, (c.get(x) || 0) + 1);
    const buckets = Array.from({ length: nums.length + 1 }, () => []);
    for (const [v, n] of c) buckets[n].push(v);
    const out = [];
    for (let f = nums.length; f >= 1 && out.length < k; f--) for (const v of buckets[f]) if (out.length < k) out.push(v);
    return out;
  },
  brute([nums, k]) {
    const rk = ranked(nums);
    if (k < rk.length && rk[k - 1][1] === rk[k][1]) return undefined; // tie at the boundary: input would be ambiguous
    return rk.slice(0, k).map((e) => e[0]);
  },
  hidden() {
    const r = rng(3101);
    const tests = [[[7], 1], [[1, 1, 1, 2, 2, 3], 2], [[4, 4, 4, 5, 5, 6, 6, 6, 6], 1], [[1, 2], 2], [[1, 1, 2, 2, 3, 3], 3], [[-1, -1, 5, 5, 5], 2], [[3, 3, 3, 2, 2, 1], 3], [[0, 0, 0, 0, 1], 1]];
    for (const [distinctN, maxF, k] of [[6, 6, 3], [30, 40, 5], [200, 40, 20], [1500, 6, 400], [60, 160, 1]]) {
      for (let attempt = 0; attempt < 200; attempt++) {
        const vals = new Set();
        while (vals.size < distinctN) vals.add(int(r, -10000, 10000));
        const nums = [];
        for (const v of vals) nums.push(...new Array(int(r, 1, maxF)).fill(v));
        if (nums.length > 10000) continue;
        const rk = ranked(nums);
        if (k < rk.length && rk[k - 1][1] === rk[k][1]) continue;
        tests.push([shuffle(r, nums), k]);
        break;
      }
    }
    return tests;
  },
};
