import { rng, int, arr, shuffle } from '../lib.js';

export default {
  slug: 'smallest-absent-positive',
  title: 'Smallest Absent Positive',
  topic: 'arrays-hashing',
  difficulty: 'hard',
  tags: ['array', 'in-place', 'index-as-hash'],
  description: `Given an unsorted integer array \`nums\`, return the smallest **positive** integer (1, 2, 3, ...) that does not appear in it.

Aim for a solution that runs in O(n) time and uses only O(1) extra space beyond the input array. You may rearrange \`nums\` while you work.`,
  constraints: ['0 <= nums.length <= 10^5', '-2^31 <= nums[i] <= 2^31 - 1'],
  signature: { name: 'smallestAbsentPositive', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 0]], explanation: '1 and 2 are present, so the smallest missing positive is 3.' },
    { args: [[3, 4, -1, 1]], explanation: '2 is missing; 1 is present.' },
    { args: [[7, 8, 9, 11, 12]], explanation: '1 is missing.' },
  ],
  hints: [
    'With n elements, the answer must be between 1 and n + 1. Why?',
    'A hash set would give O(n) time but uses O(n) space. Think about using the array itself as the set.',
    'Try placing each value v in 1..n at index v - 1 by swapping. Afterwards, the first index i with nums[i] != i + 1 gives the answer i + 1.',
  ],
  approach: `Only values in 1..n can influence the answer, since n elements can cover at most n distinct positives. Walk through the array and, while nums[i] is in 1..n and not already at its home index nums[i] - 1, swap it into that home position (this loop is guarded against duplicates). Each swap puts one value at its final place, so the total work is O(n). Finally scan for the first index i where nums[i] != i + 1 and return i + 1, or n + 1 if every position is correct.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    const a = [...nums];
    const n = a.length;
    for (let i = 0; i < n; i++) {
      while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] !== a[i]) {
        const j = a[i] - 1;
        [a[i], a[j]] = [a[j], a[i]];
      }
    }
    for (let i = 0; i < n; i++) if (a[i] !== i + 1) return i + 1;
    return n + 1;
  },
  brute([nums]) {
    const s = new Set(nums);
    let x = 1;
    while (s.has(x)) x++;
    return x;
  },
  hidden() {
    const r = rng(5005);
    const tests = [[[]], [[1]], [[2]], [[0]], [[-1, -2]], [[1, 1]], [[2, 1]], [[1, 2, 3]], [[2147483647, -2147483648, 1]], [[1, 1000000, 2, 3, 5]], [[4, 3, 2, 1, 6]], [[5, 5, 5, 5, 5]]];
    for (const n of [10, 80, 600, 3000]) {
      const full = shuffle(r, Array.from({ length: n }, (_, i) => i + 1));
      tests.push([full]);
      const holed = [...full];
      holed[int(r, 0, n - 1)] = int(r, -100, 0);
      tests.push([holed]);
      tests.push([arr(r, n, -n, n + 3)]);
    }
    tests.push([arr(r, 3000, 1, 2000000000)]);
    return tests;
  },
};
