import { rng, int } from '../lib.js';

export default {
  slug: 'minimum-arrows',
  title: 'Minimum Arrows to Burst Balloons',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['sorting', 'greedy', 'intervals'],
  description: `Balloons are drawn as horizontal segments \`points[i] = [xstart, xend]\` on a wall. An arrow shot straight up at x bursts every balloon with \`xstart <= x <= xend\`. Return the **minimum number of arrows** needed to burst all balloons.`,
  constraints: ['1 <= points.length <= 2000', 'points[i].length == 2', '-2^31 <= xstart < xend <= 2^31 - 1'],
  signature: { name: 'findMinArrowShots', params: [{ name: 'points', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[10, 16], [2, 8], [1, 6], [7, 12]]], explanation: 'Shoot at x = 6 (bursts [2,8] and [1,6]) and x = 11 (bursts [10,16] and [7,12]).' },
    { args: [[[1, 2], [3, 4], [5, 6], [7, 8]]], explanation: 'No two balloons overlap, so each needs its own arrow.' },
    { args: [[[1, 2], [2, 3], [3, 4], [4, 5]]], explanation: 'x = 2 bursts the first two, x = 4 the last two.' },
  ],
  hints: [
    'Sort balloons by their right end.',
    'Shoot an arrow at the end of the first balloon; it bursts every balloon starting at or before that point.',
    'When a balloon starts after the arrow position, you need a new arrow at its end.',
  ],
  approach: `Sort by xend. Place the first arrow at the first balloon's end. For each next balloon, if its start is greater than the current arrow position, the arrow misses it: place a new arrow at its end and count it. Otherwise the current arrow already bursts it. Shooting at the earliest end is never worse than shooting later.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(1) extra',
  solve([pts]) {
    const s = [...pts].sort((a, b) => a[1] - b[1]);
    let arrows = 1;
    let pos = s[0][1];
    for (const [a, b] of s) if (a > pos) { arrows++; pos = b; }
    return arrows;
  },
  brute([pts]) {
    // shoot at the earliest uncovered right end, independently via repeated scanning
    let left = pts.map((p) => p);
    let n = 0;
    while (left.length) {
      const x = Math.min(...left.map((p) => p[1]));
      left = left.filter((p) => !(p[0] <= x && x <= p[1]));
      n++;
    }
    return n;
  },
  hidden() {
    const r = rng(7304);
    const mk = (n, span, maxLen) => Array.from({ length: n }, () => { const a = int(r, -span, span - 1); return [a, Math.min(span, a + int(r, 1, maxLen))]; });
    const tests = [[[[10, 16], [2, 8], [1, 6], [7, 12]]], [[[1, 2], [3, 4], [5, 6], [7, 8]]], [[[1, 2], [2, 3], [3, 4], [4, 5]]], [[[1, 2]]], [[[-2147483648, 2147483647]]], [[[-2147483648, 2147483647], [2147483646, 2147483647], [-2147483648, -2147483647]]]];
    for (const [n, span, len] of [[10, 20, 8], [60, 100, 20], [400, 1000, 100], [2000, 100000, 500], [2000, 1000000, 100], [2000, 100, 100], [2000, 1000000000, 1000000000]]) tests.push([mk(n, span, len)]);
    return tests;
  },
};
