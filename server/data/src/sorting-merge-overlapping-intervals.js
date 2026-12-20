import { rng, int } from '../lib.js';

export default {
  slug: 'merge-overlapping-intervals',
  title: 'Merge Overlapping Intervals',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['sorting', 'intervals', 'array'],
  description: `You are given a list of closed intervals \`intervals\`, where \`intervals[i] = [start, end]\`. Merge every group of intervals that overlap, and return the merged intervals sorted by start.

Two intervals overlap when they share at least one point, so \`[1, 4]\` and \`[4, 5]\` merge into \`[1, 5]\`.`,
  constraints: ['0 <= intervals.length <= 10^4', 'intervals[i].length == 2', '0 <= start <= end <= 10^6'],
  signature: { name: 'mergeIntervals', params: [{ name: 'intervals', type: 'int[][]' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], explanation: '[1,3] and [2,6] overlap and become [1,6].' },
    { args: [[[1, 4], [4, 5]]], explanation: 'They touch at 4, which counts as overlapping.' },
    { args: [[[5, 6], [1, 2]]], explanation: 'The input need not be sorted, and these do not overlap.' },
  ],
  hints: [
    'If the intervals were sorted by start, which ones could overlap with the current interval?',
    'After sorting by start, an interval can only overlap with the last merged interval.',
    'Compare the new start with the end of the last merged interval; if start <= that end, extend that end to the larger of the two ends.',
  ],
  approach: `Sort the intervals by start. Keep a result list. For each interval, if the result is empty or its start is greater than the end of the last result interval, append it; otherwise set the last result's end to the maximum of the two ends. Sorting dominates the cost.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([intervals]) {
    const s = intervals.map((x) => [...x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const out = [];
    for (const [a, b] of s) {
      if (out.length && a <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], b);
      else out.push([a, b]);
    }
    return out;
  },
  brute([intervals]) {
    let cur = intervals.map((x) => [...x]);
    for (let changed = true; changed;) { // keep merging any overlapping pair until none is left
      changed = false;
      outer: for (let i = 0; i < cur.length; i++) for (let j = i + 1; j < cur.length; j++) {
        if (cur[i][0] <= cur[j][1] && cur[j][0] <= cur[i][1]) {
          cur[i] = [Math.min(cur[i][0], cur[j][0]), Math.max(cur[i][1], cur[j][1])];
          cur.splice(j, 1);
          changed = true;
          break outer;
        }
      }
    }
    return cur.sort((a, b) => a[0] - b[0]);
  },
  hidden() {
    const r = rng(2404);
    const tests = [[[]], [[[1, 1]]], [[[1, 3], [2, 6], [8, 10], [15, 18]]], [[[1, 4], [4, 5]]], [[[5, 6], [1, 2]]], [[[1, 10], [2, 3], [4, 5]]], [[[1, 2], [3, 4]]], [[[2, 2], [2, 2]]], [[[0, 0], [0, 1000000]]], [[[1, 4], [0, 4]]], [[[1, 4], [2, 3]]], [[[6, 7], [2, 4], [5, 5], [0, 1], [9, 9]]]];
    const gen = (n, span, maxLen) => Array.from({ length: n }, () => { const a = int(r, 0, span); return [a, a + int(r, 0, maxLen)]; });
    for (const [n, span, len] of [[10, 50, 5], [60, 500, 10], [150, 1000, 8], [150, 100000, 50]]) tests.push([gen(n, span, len)]);
    tests.push([gen(150, 1000000 - 100, 100)]);
    return tests;
  },
};
