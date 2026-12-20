import { rng, int, arr } from '../lib.js';

export default {
  slug: 'all-missing-in-range',
  title: 'Every Number That Went Missing',
  topic: 'arrays-hashing',
  difficulty: 'easy',
  tags: ['array', 'in-place', 'index-as-hash'],
  description: `You are given an array \`nums\` of length \`n\` where every value is between \`1\` and \`n\` (inclusive). Some values appear more than once, so some numbers in the range \`1..n\` do not appear at all.

Return all the numbers in \`1..n\` that are missing from \`nums\`, in **ascending order**. A follow-up challenge: do it in O(n) time without extra space, using the input array itself as a marker.`,
  constraints: ['1 <= n <= 4000', 'nums.length == n', '1 <= nums[i] <= n'],
  signature: { name: 'findAllMissing', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[4, 3, 2, 7, 8, 2, 3, 1]], explanation: 'The numbers 5 and 6 never appear.' },
    { args: [[1, 1]], explanation: 'The value 2 is missing.' },
    { args: [[1, 2, 3]], explanation: 'Nothing is missing, so the result is empty.' },
  ],
  hints: [
    'A boolean array of size n answers the question in O(n) space. Can you reuse nums as that array?',
    'Because every value is in 1..n, the value v can be used as the index v - 1.',
    'For each value, flip the sign of nums[|v| - 1] to negative. Positions that are still positive after the pass are the missing numbers.',
  ],
  approach: `Index marking. For every element v, look at index |v| - 1 and make that entry negative if it is not already. After the pass, an index i that is still positive means the number i + 1 was never seen. Collect those i + 1 in order. The sign marks use the array itself, so no extra set is needed.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1) extra',
  solve([nums]) {
    const a = [...nums];
    for (const v of a) { const i = Math.abs(v) - 1; if (a[i] > 0) a[i] = -a[i]; }
    const out = [];
    for (let i = 0; i < a.length; i++) if (a[i] > 0) out.push(i + 1);
    return out;
  },
  brute([nums]) {
    const s = new Set(nums);
    const out = [];
    for (let v = 1; v <= nums.length; v++) if (!s.has(v)) out.push(v);
    return out;
  },
  hidden() {
    const r = rng(6002);
    const tests = [[[1]], [[1, 1]], [[2, 2]], [[1, 2]], [[2, 1]], [[1, 2, 3]], [[3, 3, 3]], [[4, 3, 2, 7, 8, 2, 3, 1]], [[1, 1, 1, 1]], [[2, 3, 4, 1]]];
    for (const n of [9, 40, 300, 1500, 4000]) {
      tests.push([arr(r, n, 1, n)]);
      tests.push([arr(r, n, 1, Math.max(1, Math.floor(n / 3)))]);
    }
    tests.push([Array(4000).fill(1)]);
    return tests;
  },
};
