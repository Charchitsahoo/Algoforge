import { rng } from '../lib.js';

export default {
  slug: 'tribonacci-number',
  title: 'Tribonacci Numbers',
  topic: 'dynamic-programming',
  difficulty: 'easy',
  tags: ['dp', 'recurrence', 'memoization'],
  description: `The Tribonacci sequence \`T\` is defined by \`T(0) = 0\`, \`T(1) = 1\`, \`T(2) = 1\`, and for \`n >= 3\`:

\`T(n) = T(n - 1) + T(n - 2) + T(n - 3)\`

Given \`n\`, return \`T(n)\`. The answer always fits in a 32-bit signed integer.`,
  constraints: ['0 <= n <= 37'],
  signature: { name: 'tribonacci', params: [{ name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [4], explanation: 'T(3) = 0 + 1 + 1 = 2 and T(4) = 1 + 1 + 2 = 4.' },
    { args: [25], explanation: 'Following the recurrence up to index 25 gives 1389537.' },
    { args: [0], explanation: 'The base case T(0) is 0.' },
  ],
  hints: [
    'A direct recursive implementation recomputes the same values again and again.',
    'Each term depends on only the previous three terms.',
    'Iterate from 3 up to n, keeping just three variables.',
  ],
  approach: `Bottom-up DP with three rolling values a = T(i-3), b = T(i-2), c = T(i-1). For each i from 3 to n compute the next term as a + b + c and shift the window. Return the stored base value directly for n < 3. This uses O(n) time and O(1) space; naive recursion would take exponential time.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([n]) {
    if (n === 0) return 0;
    if (n < 3) return 1;
    let a = 0;
    let b = 1;
    let c = 1;
    for (let i = 3; i <= n; i++) { const d = a + b + c; a = b; b = c; c = d; }
    return c;
  },
  brute([n]) {
    const memo = new Map();
    const f = (k) => {
      if (k === 0) return 0;
      if (k <= 2) return 1;
      if (memo.has(k)) return memo.get(k);
      const v = f(k - 1) + f(k - 2) + f(k - 3);
      memo.set(k, v);
      return v;
    };
    return f(n);
  },
  hidden() {
    rng(6201);
    return [0, 1, 2, 3, 4, 5, 8, 10, 15, 20, 25, 30, 36, 37].map((n) => [n]);
  },
};
