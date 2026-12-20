import { rng, arr } from '../lib.js';

export default {
  slug: 'maximum-gap',
  title: 'Maximum Gap in Sorted Order',
  topic: 'sorting',
  difficulty: 'hard',
  tags: ['sorting', 'bucket-sort', 'pigeonhole'],
  description: `Given an integer array \`nums\`, return the **maximum difference between two successive elements in its sorted form**. If the array has fewer than two elements, return \`0\`. A linear-time solution (bucket or radix sort) is the goal, although a simple sort is accepted here.`,
  constraints: ['1 <= nums.length <= 5000', '0 <= nums[i] <= 10^9'],
  signature: { name: 'maximumGap', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 6, 9, 1]], explanation: 'Sorted: 1, 3, 6, 9. The largest gap is 3 (from 3 to 6 and from 6 to 9).' },
    { args: [[10]], explanation: 'Fewer than two elements gives 0.' },
    { args: [[1, 1000000000]], explanation: 'The only gap is 999999999.' },
  ],
  hints: [
    'After sorting, the answer is the largest difference between neighbours.',
    'For a linear solution use the pigeonhole principle: the maximum gap is at least (max - min) / (n - 1).',
    'Split the range into n - 1 buckets of that size, keep only each bucket min and max, and compare across buckets.',
  ],
  approach: `Let min and max be the extremes. The average gap g = ceil((max - min) / (n - 1)) is a lower bound for the answer, so the maximum gap never lies inside one bucket of width g. Put each value into bucket floor((x - min) / g) tracking only the bucket min and max, then scan non-empty buckets and take the largest (min of this bucket minus max of the previous non-empty bucket). Equal values give 0.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    const n = nums.length;
    if (n < 2) return 0;
    const mn = Math.min(...nums);
    const mx = Math.max(...nums);
    if (mn === mx) return 0;
    const g = Math.max(1, Math.ceil((mx - mn) / (n - 1)));
    const k = Math.floor((mx - mn) / g) + 1;
    const bmin = new Array(k).fill(Infinity);
    const bmax = new Array(k).fill(-Infinity);
    for (const x of nums) { const b = Math.floor((x - mn) / g); bmin[b] = Math.min(bmin[b], x); bmax[b] = Math.max(bmax[b], x); }
    let best = 0;
    let prev = mn;
    for (let b = 0; b < k; b++) {
      if (bmin[b] === Infinity) continue;
      best = Math.max(best, bmin[b] - prev);
      prev = bmax[b];
    }
    return best;
  },
  brute([nums]) {
    const s = [...nums].sort((a, b) => a - b);
    let best = 0;
    for (let i = 1; i < s.length; i++) best = Math.max(best, s[i] - s[i - 1]);
    return best;
  },
  hidden() {
    const r = rng(7306);
    const tests = [[[3, 6, 9, 1]], [[10]], [[1, 1000000000]], [[5, 5, 5]], [[1, 2, 3, 4, 5]], [[0, 1000000000, 500000000]], [[1, 10, 5]], [[100, 3, 2, 1]]];
    for (const [n, hi] of [[10, 20], [100, 1000], [1000, 1000000000], [5000, 1000000000], [5000, 10000], [5000, 3], [2, 1000000000], [4999, 100000]]) tests.push([arr(r, n, 0, hi)]);
    return tests;
  },
};
