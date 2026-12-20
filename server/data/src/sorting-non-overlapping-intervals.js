import { rng, int } from '../lib.js';

export default {
  slug: 'non-overlapping-intervals',
  title: 'Fewest Intervals to Remove',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['sorting', 'greedy', 'intervals'],
  description: `Given an array of \`intervals\` where \`intervals[i] = [start, end]\`, return the **minimum number of intervals to remove** so that the remaining intervals do not overlap. Intervals that only touch at an endpoint (like \`[1,2]\` and \`[2,3]\`) do **not** overlap.`,
  constraints: ['1 <= intervals.length <= 2000', 'intervals[i].length == 2', '-10^4 <= start < end <= 10^4'],
  signature: { name: 'eraseOverlapIntervals', params: [{ name: 'intervals', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[1, 2], [2, 3], [3, 4], [1, 3]]], explanation: 'Remove [1,3]; the rest do not overlap.' },
    { args: [[[1, 2], [1, 2], [1, 2]]], explanation: 'Keep one of the three identical intervals and remove the other two.' },
    { args: [[[1, 2], [2, 3]]], explanation: 'They only touch, so nothing needs removing.' },
  ],
  hints: [
    'Keeping the maximum number of non-overlapping intervals is the same problem.',
    'Greedy: sort by end time, and always keep the interval that ends earliest.',
    'Skip any interval that starts before the last kept end, and count it as removed.',
  ],
  approach: `Sort intervals by end. Track the end of the last kept interval. For each interval, if its start is at least that end, keep it and update the end; otherwise it overlaps a kept interval that ends no later, so remove it (count it). Choosing the earliest finishing interval leaves the most room for the rest.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(1) extra',
  solve([iv]) {
    const s = [...iv].sort((a, b) => a[1] - b[1]);
    let end = -Infinity;
    let rem = 0;
    for (const [a, b] of s) { if (a >= end) end = b; else rem++; }
    return rem;
  },
  brute([iv]) {
    const s = [...iv].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const n = s.length;
    const dp = new Array(n).fill(1);
    let best = 0;
    for (let i = 0; i < n; i++) { for (let j = 0; j < i; j++) if (s[j][1] <= s[i][0]) dp[i] = Math.max(dp[i], dp[j] + 1); best = Math.max(best, dp[i]); }
    return n - best;
  },
  hidden() {
    const r = rng(7303);
    const mk = (n, span, maxLen) => Array.from({ length: n }, () => { const a = int(r, -span, span - 1); return [a, Math.min(span, a + int(r, 1, maxLen))]; });
    const tests = [[[[1, 2], [2, 3], [3, 4], [1, 3]]], [[[1, 2], [1, 2], [1, 2]]], [[[1, 2], [2, 3]]], [[[0, 1]]], [[[1, 100], [11, 22], [1, 11], [2, 12]]], [[[-5, 5], [-4, -3], [-2, -1], [0, 1]]]];
    for (const [n, span, len] of [[10, 20, 8], [50, 100, 20], [300, 1000, 100], [1000, 10000, 500], [2000, 10000, 50], [2000, 100, 5], [2000, 10000, 10000]]) tests.push([mk(n, span, len)]);
    return tests;
  },
};
