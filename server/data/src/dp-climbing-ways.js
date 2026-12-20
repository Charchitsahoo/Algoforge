export default {
  slug: 'climbing-ways',
  title: 'Ways to Climb the Stairs',
  topic: 'dynamic-programming',
  difficulty: 'easy',
  tags: ['dp', 'fibonacci', 'math'],
  description: `You are climbing a staircase with \`n\` steps. Each move you can climb either 1 step or 2 steps.

Return the number of distinct sequences of moves that take you exactly to the top. For example, 1 + 2 and 2 + 1 are different sequences.`,
  constraints: ['1 <= n <= 45'],
  signature: { name: 'climbingWays', params: [{ name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [2], explanation: 'Two ways: 1 + 1, or 2.' },
    { args: [3], explanation: 'Three ways: 1 + 1 + 1, 1 + 2, or 2 + 1.' },
  ],
  hints: [
    'Think about the very last move you make. Which step were you on right before it?',
    'You were either on step n - 1 (and took 1 step) or on step n - 2 (and took 2 steps). So ways(n) = ways(n - 1) + ways(n - 2).',
    'A plain recursion repeats work exponentially. Compute from the bottom up, keeping only the last two values.',
  ],
  approach: `Let \`ways(i)\` be the number of ways to reach step \`i\`. The last move came from \`i - 1\` or \`i - 2\`, so \`ways(i) = ways(i - 1) + ways(i - 2)\` with \`ways(1) = 1\` and \`ways(2) = 2\`. This is the Fibonacci sequence. Iterate upward and keep just the previous two values, which needs O(n) time and O(1) space. For n = 45 the answer is 1,836,311,903, which fits in a 32-bit signed integer.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([n]) {
    let a = 1, b = 1; // ways(0) = ways(1) = 1
    for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
    return b;
  },
  brute([n]) {
    // count sequences by the number k of 2-steps: C(n - k, k)
    let total = 0n;
    for (let k = 0; 2 * k <= n; k++) {
      let c = 1n;
      for (let i = 1; i <= k; i++) c = (c * BigInt(n - k - i + 1)) / BigInt(i);
      total += c;
    }
    return Number(total);
  },
  hidden() {
    const tests = [];
    for (let n = 1; n <= 12; n++) tests.push([n]);
    tests.push([20], [30], [40], [44], [45]);
    return tests;
  },
};
