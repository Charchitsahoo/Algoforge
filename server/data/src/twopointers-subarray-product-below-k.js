import { rng, int, arr } from '../lib.js';

export default {
  slug: 'subarray-product-below-k',
  title: 'Subarrays With Small Product',
  topic: 'two-pointers-sliding-window',
  difficulty: 'medium',
  tags: ['sliding-window', 'two-pointers', 'array'],
  description: `Given an array \`nums\` of **positive** integers and an integer \`k\`, return the number of contiguous, non-empty subarrays whose elements multiply to a value **strictly less than** \`k\`.`,
  constraints: ['0 <= nums.length <= 3 * 10^4', '1 <= nums[i] <= 1000', '0 <= k <= 10^6'],
  signature: { name: 'countProductBelow', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[10, 5, 2, 6], 100], explanation: 'The valid subarrays are [10], [5], [2], [6], [10,5], [5,2], [2,6] and [5,2,6], giving 8. The subarray [10,5,2] has product 100, which is not below 100.' },
    { args: [[1, 2, 3], 0], explanation: 'Every product is at least 1, so nothing is below 0.' },
    { args: [[1, 1, 1], 2], explanation: 'All 6 subarrays have product 1.' },
  ],
  hints: [
    'All numbers are positive, so extending a window to the right never decreases the product and shrinking from the left never increases it.',
    'Use a window [left, right] with a running product. When the product reaches k or more, move left forward and divide.',
    'For each right end, every start between left and right gives a valid subarray, so add right - left + 1.',
  ],
  approach: `Sliding window. Maintain a product of the window nums[left..right]. For each right, multiply it in; while the product is at least k (and left <= right), divide by nums[left] and advance left. All subarrays ending at right and starting anywhere from left to right are valid, so add right - left + 1 to the answer. If k <= 1 nothing can qualify (the smallest product is 1). Each index enters and leaves the window once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums, k]) {
    if (k <= 1) return 0;
    let prod = 1;
    let left = 0;
    let ans = 0;
    for (let right = 0; right < nums.length; right++) {
      prod *= nums[right];
      while (prod >= k) prod /= nums[left++];
      ans += right - left + 1;
    }
    return ans;
  },
  brute([nums, k]) {
    let ans = 0;
    for (let i = 0; i < nums.length; i++) {
      let p = 1;
      for (let j = i; j < nums.length; j++) {
        p *= nums[j];
        if (p >= k) break;
        ans++;
      }
    }
    return ans;
  },
  hidden() {
    const r = rng(5019);
    const tests = [[[], 5], [[1], 1], [[1], 2], [[5], 5], [[5], 6], [[1, 2, 3], 0], [[1, 1, 1], 2], [[10, 5, 2, 6], 100], [[1000, 1000, 1000], 1000000], [[1000, 1000], 1000000], [[2, 2, 2, 2], 5]];
    for (const [n, hi, k] of [[12, 6, 50], [100, 10, 1000], [800, 4, 5000], [3000, 2, 1000000], [3000, 1, 2], [5000, 1000, 1000000], [5000, 3, 999999]]) tests.push([arr(r, n, 1, hi), k]);
    return tests;
  },
};
