import { rng, int } from '../lib.js';

export default {
  slug: 'insert-interval-merge',
  title: 'Insert and Merge an Interval',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['intervals', 'array', 'merge'],
  description: `You are given a list \`intervals\` of **non-overlapping** intervals \`[start, end]\`, sorted by \`start\`, and a new interval \`newInterval = [start, end]\`.

Insert \`newInterval\` into the list so that the result is still sorted and has no overlapping intervals, merging any intervals that overlap with it. Two intervals overlap if they share at least one point, so \`[1, 3]\` and \`[3, 5]\` merge into \`[1, 5]\`. Return the resulting list of intervals.`,
  constraints: ['0 <= intervals.length <= 1500', '0 <= start <= end <= 10^5', 'intervals are sorted by start and do not overlap one another', 'newInterval.length == 2'],
  signature: { name: 'insertInterval', params: [{ name: 'intervals', type: 'int[][]' }, { name: 'newInterval', type: 'int[]' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[[1, 3], [6, 9]], [2, 5]], explanation: 'The new interval overlaps [1,3], so they merge into [1,5].' },
    { args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], explanation: 'The new interval overlaps [3,5], [6,7] and [8,10], giving [3,10].' },
    { args: [[], [5, 7]], explanation: 'Inserting into an empty list gives just the new interval.' },
  ],
  hints: [
    'Split the existing intervals into three groups: those that end before the new interval starts, those that overlap it, and those that start after it ends.',
    'Intervals in the first and last group are copied unchanged.',
    'For the overlapping group, grow the new interval: take the minimum start and the maximum end.',
  ],
  approach: `One left-to-right pass in three phases. First copy every interval whose end is less than newInterval's start. Then, while the next interval's start is at most newInterval's end, merge it by setting newInterval to [min(starts), max(ends)]. Add the merged interval, then copy the remaining intervals. Because the input is sorted, this is linear.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([intervals, ni]) {
    const out = [];
    let i = 0;
    let [s, e] = ni;
    while (i < intervals.length && intervals[i][1] < s) out.push(intervals[i++]);
    while (i < intervals.length && intervals[i][0] <= e) { s = Math.min(s, intervals[i][0]); e = Math.max(e, intervals[i][1]); i++; }
    out.push([s, e]);
    while (i < intervals.length) out.push(intervals[i++]);
    return out;
  },
  brute([intervals, ni]) {
    // append, sort, then merge the standard way
    const all = [...intervals, ni].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const out = [];
    for (const [s, e] of all) {
      if (out.length && s <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
      else out.push([s, e]);
    }
    return out;
  },
  hidden() {
    const r = rng(5017);
    const tests = [[[], [1, 1]], [[[1, 5]], [2, 3]], [[[1, 5]], [6, 8]], [[[1, 5]], [0, 0]], [[[1, 5]], [5, 9]], [[[1, 5]], [0, 1]], [[[3, 5], [12, 15]], [6, 6]], [[[1, 2], [3, 4], [5, 6]], [0, 100]], [[[1, 2], [4, 5]], [3, 3]], [[[1, 2], [3, 4]], [2, 3]], [[[0, 0]], [0, 0]]];
    const mk = (n, gap, maxLen) => { const out = []; let cur = int(r, 0, 5); for (let i = 0; i < n; i++) { const e = cur + int(r, 0, maxLen); out.push([cur, e]); cur = e + int(r, 1, gap); } return out; };
    for (const [n, gap, L] of [[8, 5, 4], [40, 10, 8], [200, 30, 20], [500, 20, 15], [1000, 5, 3]]) {
      const base = mk(n, gap, L);
      const last = base[base.length - 1][1];
      for (let k = 0; k < (n >= 500 ? 2 : 3); k++) { const s = int(r, 0, last + 3); tests.push([base, [s, Math.min(100000, s + int(r, 0, Math.floor(last / 3) + 2))]]); }
    }
    return tests.map(([a, b]) => [a, b]);
  },
};
