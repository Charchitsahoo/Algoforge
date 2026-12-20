import { rng, int, arr } from '../lib.js';

export default {
  slug: 'smallest-divisor-threshold',
  title: 'Smallest Divisor Within Budget',
  topic: 'binary-search',
  difficulty: 'medium',
  tags: ['binary-search', 'search-on-answer'],
  description: `You are given an array \`nums\` of positive integers and a positive integer \`limit\`. Choose a positive integer divisor \`d\`, divide every element by it, **round each result up** to the nearest integer, and add the results together.

Return the **smallest** divisor \`d\` for which that sum is at most \`limit\`. A valid divisor is guaranteed to exist.`,
  constraints: ['1 <= nums.length <= 5 * 10^4', '1 <= nums[i] <= 10^6', 'nums.length <= limit <= 10^6'],
  signature: { name: 'smallestDivisor', params: [{ name: 'nums', type: 'int[]' }, { name: 'limit', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 5, 9], 6], explanation: 'With d = 5 the rounded-up quotients are 1, 1, 1, 2 and sum to 5. With d = 4 they are 1, 1, 2, 3 = 7 > 6. So the answer is 5.' },
    { args: [[44, 22, 33, 11, 1], 5], explanation: 'Each element needs at least 1, so the sum is 5 only when d is at least 44.' },
    { args: [[7], 7], explanation: 'With d = 1 the sum is 7, which is within the limit.' },
  ],
  hints: [
    'As the divisor grows, the rounded sum can only stay the same or shrink. That monotonic behavior is what binary search needs.',
    'The answer lies between 1 and the maximum element. Why is max(nums) always enough?',
    'For a candidate d, compute the sum of ceil(x / d) in O(n) and compare it with limit.',
  ],
  approach: `Binary search on the divisor. The sum of ceil(nums[i] / d) is non-increasing in d. Search d in [1, max(nums)]: if the sum for mid is within limit, mid might be the answer so keep the left half including mid; otherwise move right of mid. With d = max(nums) every term is 1, giving a sum of n, which never exceeds limit, so the upper bound is always valid. Each check costs O(n), for O(n log max) in total.`,
  timeComplexity: 'O(n log M)',
  spaceComplexity: 'O(1)',
  solve([nums, limit]) {
    const total = (d) => { let s = 0; for (const x of nums) s += Math.ceil(x / d); return s; };
    let lo = 1;
    let hi = Math.max(...nums);
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (total(mid) <= limit) hi = mid; else lo = mid + 1;
    }
    return lo;
  },
  brute([nums, limit]) {
    const mx = Math.max(...nums);
    for (let d = 1; d <= mx; d++) {
      let s = 0;
      for (const x of nums) s += Math.floor((x + d - 1) / d);
      if (s <= limit) return d;
    }
    return undefined;
  },
  hidden() {
    const r = rng(5012);
    const tests = [[[1], 1], [[5], 1], [[5], 5], [[1, 1, 1], 3], [[2, 3, 5, 7, 11], 5], [[2, 3, 5, 7, 11], 100], [[1000000], 1], [[1000000, 1], 2], [[10, 10, 10], 4], [[1, 2, 5, 9], 6], [[44, 22, 33, 11, 1], 5]];
    for (const [n, hi] of [[10, 30], [100, 1000], [800, 10000], [2000, 20000]]) {
      const a = arr(r, n, 1, hi);
      tests.push([a, n]);
      tests.push([a, n + int(r, 1, n * 4)]);
      tests.push([a, n + int(r, 0, 3)]);
    }
    return tests;
  },
};
