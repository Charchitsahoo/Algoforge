import { rng, int } from '../lib.js';

export default {
  slug: 'combinations-of-k',
  title: 'Choose K Numbers',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'recursion', 'combinations'],
  description: `Given two integers \`n\` and \`k\`, return **all** possible combinations of \`k\` different numbers chosen from the range \`1..n\`.

Each combination is listed in increasing order, and the combinations themselves are returned in lexicographic order: compare two combinations from the left, and the one with the smaller number at the first difference comes first.`,
  constraints: ['1 <= n <= 12', '1 <= k <= n', 'The number of combinations C(n, k) is at most 800'],
  signature: { name: 'combinations', params: [{ name: 'n', type: 'int' }, { name: 'k', type: 'int' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [4, 2], explanation: 'The six pairs from 1..4 in lexicographic order.' },
    { args: [3, 3], explanation: 'Only one way to choose all three numbers.' },
    { args: [3, 1], explanation: 'Each single number is its own combination.' },
  ],
  hints: [
    'Build a combination in increasing order, so the same set is never produced twice in a different order.',
    'At each step choose the next number from (last chosen + 1) up to n.',
    'Stop and record when you have k numbers. You can also stop early when too few numbers remain to reach size k.',
  ],
  approach: `Backtracking with a start value. The function takes the next candidate start and the current partial combination. When the partial combination has k numbers, copy it into the results. Otherwise, loop v from start to n, push v, recurse with start = v + 1, and pop. Choosing numbers in increasing order avoids duplicates and generates the combinations in lexicographic order. Pruning when n - v + 1 < k - current.length speeds it up.`,
  timeComplexity: 'O(k * C(n, k))',
  spaceComplexity: 'O(k) recursion plus the output',
  solve([n, k]) {
    const out = [];
    const cur = [];
    const go = (start) => {
      if (cur.length === k) { out.push([...cur]); return; }
      for (let v = start; v <= n - (k - cur.length) + 1; v++) { cur.push(v); go(v + 1); cur.pop(); }
    };
    go(1);
    return out;
  },
  brute([n, k]) {
    // enumerate all subsets by bitmask, keep those of size k, then sort
    const out = [];
    for (let m = 0; m < 1 << n; m++) {
      const pick = [];
      for (let b = 0; b < n; b++) if (m & (1 << b)) pick.push(b + 1);
      if (pick.length === k) out.push(pick);
    }
    return out.sort((a, b) => { for (let i = 0; i < k; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; });
  },
  hidden() {
    const tests = [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [3, 3], [4, 2], [4, 4], [5, 3], [6, 3], [6, 1], [6, 6], [7, 3], [8, 2], [8, 3], [9, 2], [10, 2], [10, 3], [12, 2], [12, 1], [12, 11], [12, 12], [9, 4], [10, 9]];
    return tests.filter(([n, k]) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c <= 800; });
  },
};
