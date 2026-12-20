import { rng, int, arr } from '../lib.js';

export default {
  slug: 'subsets-with-duplicates',
  title: 'Distinct Subsets',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'recursion', 'subsets', 'duplicates'],
  description: `Given an integer array \`nums\` that **may contain duplicates**, return all possible **distinct subsets** (the power set). Two subsets are the same if they contain the same values with the same counts, no matter which positions they came from.

First sort \`nums\` in ascending order. Write every subset in ascending order, and return the subsets in lexicographic order, where a subset comes before any longer subset that starts with it (so the empty subset is first).`,
  constraints: ['0 <= nums.length <= 10', '-10 <= nums[i] <= 10', 'The number of distinct subsets is at most 600'],
  signature: { name: 'distinctSubsets', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 2]], explanation: 'Six distinct subsets; the two ways to pick a single 2 count once.' },
    { args: [[0]], explanation: 'Only the empty subset and [0].' },
    { args: [[]], explanation: 'An empty input has only the empty subset.' },
  ],
  hints: [
    'Sort the array first so equal values sit next to each other.',
    'Use a start index so each subset is built in increasing index order.',
    'To skip duplicates, when the loop is at index i > start and nums[i] equals nums[i - 1], do not use it as the next choice again.',
  ],
  approach: `Sort nums, then backtrack. Each call records the current subset, then loops i from start to the end. If i > start and nums[i] equals nums[i - 1], skip it: choosing the same value again at this depth would build a subset already produced. Otherwise add nums[i], recurse with start = i + 1, and remove it. Recording the subset on entry produces the empty subset first and keeps lexicographic order.`,
  timeComplexity: 'O(n * 2^n)',
  spaceComplexity: 'O(n) recursion plus the output',
  solve([nums]) {
    const a = [...nums].sort((x, y) => x - y);
    const out = [];
    const cur = [];
    const go = (start) => {
      out.push([...cur]);
      for (let i = start; i < a.length; i++) {
        if (i > start && a[i] === a[i - 1]) continue;
        cur.push(a[i]);
        go(i + 1);
        cur.pop();
      }
    };
    go(0);
    return out;
  },
  brute([nums]) {
    const a = [...nums].sort((x, y) => x - y);
    const seen = new Map();
    for (let m = 0; m < 1 << a.length; m++) {
      const sub = [];
      for (let b = 0; b < a.length; b++) if (m & (1 << b)) sub.push(a[b]);
      seen.set(JSON.stringify(sub), sub);
    }
    const cmp = (p, q) => { for (let i = 0; i < Math.min(p.length, q.length); i++) if (p[i] !== q[i]) return p[i] - q[i]; return p.length - q.length; };
    return [...seen.values()].sort(cmp);
  },
  hidden() {
    const r = rng(5026);
    const tests = [[[]], [[0]], [[1, 1]], [[1, 2]], [[2, 1]], [[1, 2, 2]], [[2, 2, 1]], [[4, 4, 4, 1, 4]], [[-1, -1, 0, 1]], [[5, 5, 5, 5]], [[-10, 10]], [[3, 1, 2]]];
    for (const [n, lo, hi] of [[6, 0, 2], [8, 0, 3], [9, -3, 3], [10, 0, 4], [7, -10, 10], [10, 0, 1]]) {
      for (let tries = 0; tries < 30; tries++) {
        const a = arr(r, n, lo, hi);
        const counts = new Map(); for (const x of a) counts.set(x, (counts.get(x) || 0) + 1);
        let c = 1; for (const v of counts.values()) c *= v + 1;
        if (c <= 600) { tests.push([a]); break; }
      }
    }
    return tests;
  },
};
