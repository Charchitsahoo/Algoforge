import { rng, int } from '../lib.js';

export default {
  slug: 'valid-perfect-square',
  title: 'Valid Perfect Square',
  topic: 'binary-search',
  difficulty: 'easy',
  tags: ['binary-search', 'math'],
  description: `Given a positive integer \`num\`, return \`true\` if it is a **perfect square** (equal to \`k * k\` for some integer \`k\`) and \`false\` otherwise. Do not use any built-in square root function.`,
  constraints: ['1 <= num <= 2^31 - 1'],
  signature: { name: 'isPerfectSquare', params: [{ name: 'num', type: 'int' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [16], explanation: '4 * 4 = 16.' },
    { args: [14], explanation: '3 * 3 = 9 and 4 * 4 = 16, so 14 is not a square.' },
    { args: [1], explanation: '1 * 1 = 1.' },
  ],
  hints: [
    'If num is a square, its root lies between 1 and num (in fact at most 46341).',
    'The function k * k is increasing, so you can binary search for k.',
    'Compare k * k with num using 64-bit arithmetic to avoid overflow.',
  ],
  approach: `Binary search k in [1, min(num, 46341)]. If k*k equals num return true; if it is smaller move lo up, otherwise move hi down. When the range empties no integer root exists. Products are computed in a 64-bit type.`,
  timeComplexity: 'O(log num)',
  spaceComplexity: 'O(1)',
  solve([num]) {
    let lo = 1;
    let hi = Math.min(num, 46341);
    while (lo <= hi) {
      const m = Math.floor((lo + hi) / 2);
      const sq = m * m;
      if (sq === num) return true;
      if (sq < num) lo = m + 1; else hi = m - 1;
    }
    return false;
  },
  brute([num]) { for (let k = 1; k * k <= num; k++) if (k * k === num) return true; return false; },
  hidden() {
    const r = rng(7202);
    const tests = [[16], [14], [1], [2], [4], [9], [15], [2147395600], [2147483647], [2147395599], [46340 * 46340], [808201]];
    for (let i = 0; i < 4; i++) { const k = int(r, 1, 46340); tests.push([k * k]); tests.push([k * k + int(r, 1, Math.min(2 * k, 2147483647 - k * k))]); }
    return tests;
  },
};
