import { rng, int } from '../lib.js';

export default {
  slug: 'two-sum-sorted',
  title: 'Two Sum in a Sorted Array',
  topic: 'two-pointers-sliding-window',
  difficulty: 'easy',
  tags: ['two-pointers', 'array'],
  description: `Given a **1-indexed** array \`numbers\` sorted in non-decreasing order and a \`target\`, find the two numbers that add up to \`target\`. Return their indices \`[index1, index2]\` with \`index1 < index2\`. Each test has **exactly one** solution, and you may not use the same element twice. Use only constant extra space.`,
  constraints: ['2 <= numbers.length <= 2000', '-10^9 <= numbers[i] <= 10^9', 'numbers is sorted in non-decreasing order', 'Exactly one pair of indices sums to target'],
  signature: { name: 'twoSum', params: [{ name: 'numbers', type: 'int[]' }, { name: 'target', type: 'int' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[2, 7, 11, 15], 9], explanation: '2 + 7 = 9, at positions 1 and 2.' },
    { args: [[2, 3, 4], 6], explanation: '2 + 4 = 6, at positions 1 and 3.' },
    { args: [[-1, 0], -1], explanation: '-1 + 0 = -1.' },
  ],
  hints: [
    'The array is sorted, so you do not need a hash map.',
    'Start one pointer at each end and look at the sum.',
    'If the sum is too small move the left pointer right; if too large move the right pointer left.',
  ],
  approach: `Two pointers lo = 0 and hi = n - 1. Compute s = numbers[lo] + numbers[hi]. If s equals target return [lo + 1, hi + 1]; if s < target increment lo, otherwise decrement hi. Sortedness guarantees the discarded element cannot be part of the answer, so the scan is linear.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([a, t]) {
    let lo = 0; let hi = a.length - 1;
    while (lo < hi) { const s = a[lo] + a[hi]; if (s === t) return [lo + 1, hi + 1]; if (s < t) lo++; else hi--; }
    return [];
  },
  brute([a, t]) {
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === t) return [i + 1, j + 1];
    return [];
  },
  hidden() {
    const r = rng(7701);
    const mk = (n) => {
      for (;;) {
        const a = Array.from({ length: n }, () => int(r, -1000000000, 1000000000)).sort((x, y) => x - y);
        const i = int(r, 0, n - 2);
        const j = int(r, i + 1, n - 1);
        const t = a[i] + a[j];
        let c = 0;
        for (let p = 0; p < n && c < 2; p++) for (let q = p + 1; q < n; q++) if (a[p] + a[q] === t) { c++; if (c > 1) break; }
        if (c === 1) return [a, t];
      }
    };
    const tests = [[[2, 7, 11, 15], 9], [[2, 3, 4], 6], [[-1, 0], -1], [[1, 5], 6], [[1, 2, 4, 8], 12], [[-5, -3, 0, 4], -8]];
    for (const n of [5, 12, 40, 200, 1000, 2000]) tests.push(mk(n));
    tests.push([[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 19], [[-1000000000, 1000000000], 0]);
    return tests;
  },
};
