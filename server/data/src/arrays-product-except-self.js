import { rng, int } from '../lib.js';

const LIMIT = 2147483647;

export default {
  slug: 'product-except-self',
  title: 'Product of Everything Else',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['array', 'prefix-product'],
  description: `Given an integer array \`nums\`, return an array \`answer\` where \`answer[i]\` is the product of every element of \`nums\` **except** \`nums[i]\`.

Do it in O(n) time and **without using division**.`,
  constraints: ['2 <= nums.length <= 5000', '-30 <= nums[i] <= 30', 'The product of any prefix and of any suffix of nums fits in a signed 32-bit integer, and so does every answer[i].'],
  signature: { name: 'productOfOthers', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4]], explanation: 'answer = [2*3*4, 1*3*4, 1*2*4, 1*2*3] = [24, 12, 8, 6].' },
    { args: [[-1, 1, 0, -3, 3]], explanation: 'Because of the zero, every product is 0 except the one that leaves the zero out: 9.' },
    { args: [[5, 2]], explanation: 'Each answer is simply the other element.' },
  ],
  hints: [
    'answer[i] equals (product of everything to the left of i) times (product of everything to the right of i).',
    'Build the left products in one pass and the right products in another pass.',
    'You can store left products directly in the answer array and multiply by a running right product on the way back, using O(1) extra space.',
  ],
  approach: `Make one left-to-right pass storing in \`answer[i]\` the product of all elements before i. Then make a right-to-left pass with a running product of the elements after i, multiplying it into \`answer[i]\`. No division is needed, so zeros are handled naturally. Two linear passes and no extra array besides the output.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1) extra',
  solve([nums]) {
    const n = nums.length;
    const out = new Array(n).fill(1);
    let left = 1;
    for (let i = 0; i < n; i++) { out[i] = left; left *= nums[i]; }
    let right = 1;
    for (let i = n - 1; i >= 0; i--) { out[i] *= right; right *= nums[i]; }
    return out.map((v) => (v === 0 ? 0 : v)); // avoid -0
  },
  brute([nums]) {
    return nums.map((_, i) => {
      let p = 1n;
      nums.forEach((x, j) => { if (j !== i) p *= BigInt(x); });
      return Number(p);
    });
  },
  hidden() {
    const r = rng(2104);
    const big = (p) => p > BigInt(LIMIT) || p < -BigInt(LIMIT) - 1n;
    const ok = (a) => { // the stated guarantee: every prefix product, suffix product and answer fits in 32 bits
      let p = 1n;
      for (const x of a) { p *= BigInt(x); if (big(p)) return false; }
      p = 1n;
      for (let i = a.length - 1; i >= 0; i--) { p *= BigInt(a[i]); if (big(p)) return false; }
      return true;
    };
    const tests = [[[1, 2]], [[0, 0]], [[0, 5]], [[-3, 4]], [[2, 3, 4]], [[0, 1, 2, 3]], [[1, 1, 1, 1, 1]], [[-1, -1, -1]], [[2, 2, 2, 2, 2, 2, 2, 2, 2, 2]], [[30, 30, 30, 1]], [[1, -1, 1, -1, 1, -1]], [[0, 0, 3]]];
    const mk = (n, bigCount) => { // mostly +-1 with a few larger values so products stay in range
      for (let tries = 0; tries < 500; tries++) {
        const a = Array.from({ length: n }, () => (int(r, 0, 1) ? 1 : -1));
        for (let k = 0; k < bigCount; k++) a[int(r, 0, n - 1)] = int(r, 2, 6) * (int(r, 0, 1) ? 1 : -1);
        if (ok(a)) return a;
      }
      throw new Error('could not build a valid product-except-self test');
    };
    tests.push([mk(10, 3)], [mk(100, 4)], [mk(1000, 5)], [mk(2000, 6)], [mk(5000, 6)]);
    const withZero = mk(50, 3); withZero[17] = 0; tests.push([withZero]);
    for (const t of tests) if (!ok(t[0])) throw new Error('hidden test breaks the 32-bit guarantee');
    return tests;
  },
};
