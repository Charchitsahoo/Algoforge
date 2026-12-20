import { rng, int } from '../lib.js';

export default {
  slug: 'max-product-subarray',
  title: 'Maximum Product Subarray',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dp', 'array', 'kadane'],
  description: `Given an integer array \`nums\`, find a **non-empty contiguous subarray** with the largest product and return that product.

The product of every subarray is guaranteed to fit in a 32-bit signed integer. Be careful: a negative number can turn the smallest product so far into the largest.`,
  constraints: ['1 <= nums.length <= 200', '-10 <= nums[i] <= 10', 'The product of any subarray fits in a 32-bit signed integer'],
  signature: { name: 'maxProduct', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[2, 3, -2, 4]], explanation: 'The subarray [2, 3] has the largest product, 6.' },
    { args: [[-2, 0, -1]], explanation: 'Every subarray with a nonzero product is negative; the single element [0] gives 0.' },
    { args: [[-2, 3, -4]], explanation: 'The whole array multiplies to 24 because the two negatives cancel.' },
  ],
  hints: [
    'Maximum sum can be done with Kadane. Why does the same idea fail for products?',
    'A very negative product multiplied by another negative number becomes a very large positive one.',
    'Track both the maximum and the minimum product of a subarray ending at the current index.',
  ],
  approach: `Keep hi and lo, the largest and smallest product of a subarray that ends at the current element. For a new value x, the candidates for the new product are x itself, hi * x and lo * x, so the new hi is their maximum and the new lo is their minimum. A zero resets both naturally because candidates become 0 and x. The answer is the maximum hi seen over the whole array.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let hi = nums[0];
    let lo = nums[0];
    let best = nums[0];
    for (let i = 1; i < nums.length; i++) {
      const x = nums[i];
      const c = [x, hi * x, lo * x];
      hi = Math.max(...c);
      lo = Math.min(...c);
      best = Math.max(best, hi);
    }
    return best;
  },
  brute([nums]) {
    let best = -Infinity;
    for (let i = 0; i < nums.length; i++) {
      let p = 1;
      for (let j = i; j < nums.length; j++) { p *= nums[j]; if (p > best) best = p; }
    }
    return best;
  },
  hidden() {
    const r = rng(6206);
    const fits = (a) => { for (let i = 0; i < a.length; i++) { let p = 1; for (let j = i; j < a.length; j++) { p *= a[j]; if (Math.abs(p) > 2147483647) return false; } } return true; };
    const tests = [[[2, 3, -2, 4]], [[-2, 0, -1]], [[-2, 3, -4]], [[0]], [[-1]], [[5]], [[-3, -3]], [[0, 0, 0]], [[1, -1, 1, -1, 1]], [[-1, -2, -3, 0, 2, 4]], [[10, 10, 10, 10, 10, 10, 10, 10, 10]], [[-10, -10, -10, -10, -10, -10, -10, -10, -10]]];
    for (const [n, lo, hi, p0] of [[10, -5, 5, 0.1], [30, -2, 2, 0.1], [60, -1, 2, 0.05], [100, -1, 1, 0.1], [200, -1, 1, 0.02], [200, -1, 1, 0.0], [20, -10, 10, 0.1], [200, -1, 3, 0.1], [30, -2, 2, 0.0]]) {
      let a;
      let tries = 0;
      do {
        a = Array.from({ length: n }, () => (r() < p0 ? 0 : int(r, lo, hi)));
        tries++;
        if (tries > 50) a = a.map((x) => Math.max(-1, Math.min(1, x)));
      } while (!fits(a));
      tests.push([a]);
    }
    return tests;
  },
};
