import { rng, int } from '../lib.js';

export default {
  slug: 'floor-square-root',
  title: 'Floor of the Square Root',
  topic: 'binary-search',
  difficulty: 'easy',
  tags: ['binary-search', 'math'],
  description: `Given a non-negative integer \`x\`, return the largest integer \`r\` such that \`r * r <= x\`. This is the square root of \`x\` rounded down.

Do not use a built-in square root, power or exponent function.`,
  constraints: ['0 <= x <= 2^31 - 1'],
  signature: { name: 'floorSquareRoot', params: [{ name: 'x', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [16], explanation: '4 * 4 = 16, so the answer is exactly 4.' },
    { args: [8], explanation: '2 * 2 = 4 <= 8 but 3 * 3 = 9 > 8, so the answer is 2.' },
    { args: [0], explanation: 'The square root of 0 is 0.' },
  ],
  hints: [
    'The answer lies between 0 and x. The function r * r only grows as r grows.',
    'Because r * r is monotonic, you can binary search for the largest r with r * r <= x.',
    'Beware overflow: for x near 2^31, multiplying two 32-bit values needs a 64-bit type, or compare r <= x / r instead.',
  ],
  approach: `Binary search r in [0, x] (or [0, 46340], since 46341^2 exceeds the int range). If mid * mid <= x, mid is a candidate and the answer is at least mid, so search higher; otherwise search lower. Use a 64-bit product, or the check mid <= x / mid, to avoid overflow. The result is the last candidate found.`,
  timeComplexity: 'O(log x)',
  spaceComplexity: 'O(1)',
  solve([x]) {
    let lo = 0;
    let hi = Math.min(x, 46341);
    let ans = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (mid * mid <= x) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  },
  brute([x]) { let r = 0; while ((r + 1) * (r + 1) <= x) r++; return r; },
  hidden() {
    const r = rng(2301);
    const tests = [[0], [1], [2], [3], [4], [8], [9], [15], [16], [17], [99], [100], [2147483647], [2147395600], [2147395599], [46340 * 46340], [46340 * 46340 - 1]];
    for (let i = 0; i < 8; i++) tests.push([int(r, 0, 2147483647)]);
    for (let i = 0; i < 4; i++) tests.push([int(r, 0, 100000)]);
    return tests;
  },
};
