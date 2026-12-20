import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'max-points-on-a-line',
  title: 'Most Points on One Line',
  topic: 'arrays-hashing',
  difficulty: 'hard',
  tags: ['geometry', 'hash-map', 'gcd'],
  description: `Given an array \`points\` where \`points[i] = [x, y]\` is a point on the 2D plane, return the **maximum number of points that lie on the same straight line**.

All points are distinct. Any single point, or any two points, always lie on some line.`,
  constraints: ['1 <= points.length <= 100', '-10^4 <= x, y <= 10^4', 'All points are distinct'],
  signature: { name: 'maxPoints', params: [{ name: 'points', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[1, 1], [2, 2], [3, 3]]], explanation: 'All three points lie on the line y = x.' },
    { args: [[[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]]], explanation: 'The points (1,4), (2,3), (3,2) and (4,1) lie on x + y = 5.' },
    { args: [[[0, 0]]], explanation: 'A single point.' },
  ],
  hints: [
    'Fix one point as an anchor and group the other points by the direction from the anchor.',
    'Two points are on the same line through the anchor when the direction vectors are parallel.',
    'Avoid floating-point slopes: reduce (dx, dy) by their greatest common divisor and fix the sign, then use the pair as a hash key.',
  ],
  approach: `For each anchor point i, compute the direction (dx, dy) to every other point j > i. Divide both by gcd(|dx|, |dy|) and normalize the sign (make dx positive, or dy positive when dx is 0), so parallel directions get identical keys. Count the most common key; that count plus one (the anchor) is the best line through i. The answer is the maximum over all anchors (at least min(n, 2)). Using exact integers avoids rounding problems.`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(n)',
  solve([pts]) {
    const n = pts.length;
    if (n <= 2) return n;
    const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
    let best = 2;
    for (let i = 0; i < n; i++) {
      const cnt = new Map();
      for (let j = i + 1; j < n; j++) {
        let dx = pts[j][0] - pts[i][0];
        let dy = pts[j][1] - pts[i][1];
        const g = gcd(Math.abs(dx), Math.abs(dy));
        dx /= g;
        dy /= g;
        if (dx < 0 || (dx === 0 && dy < 0)) { dx = -dx; dy = -dy; }
        const key = `${dx},${dy}`;
        const c = (cnt.get(key) || 0) + 1;
        cnt.set(key, c);
        if (c + 1 > best) best = c + 1;
      }
    }
    return best;
  },
  brute([pts]) {
    const n = pts.length;
    if (n <= 2) return n;
    let best = 2;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      let c = 2;
      for (let k = 0; k < n; k++) {
        if (k === i || k === j) continue;
        const cross = (pts[j][0] - pts[i][0]) * (pts[k][1] - pts[i][1]) - (pts[j][1] - pts[i][1]) * (pts[k][0] - pts[i][0]);
        if (cross === 0) c++;
      }
      if (c > best) best = c;
    }
    return best;
  },
  hidden() {
    const r = rng(6504);
    const tests = [[[[1, 1], [2, 2], [3, 3]]], [[[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]]], [[[0, 0]]], [[[0, 0], [1, 1]]], [[[0, 0], [0, 5], [0, -3]]], [[[0, 0], [5, 0], [-3, 0], [1, 1]]], [[[-10000, -10000], [10000, 10000], [0, 0]]], [[[0, 0], [1, 2], [2, 4], [3, 6], [1, 1]]]];
    for (const [n, span] of [[10, 4], [30, 6], [60, 8], [100, 10], [100, 50], [100, 10000], [100, 200], [100, 5]]) {
      const set = new Set();
      while (set.size < Math.min(n, (2 * span + 1) ** 2)) set.add(`${int(r, -span, span)},${int(r, -span, span)}`);
      tests.push([shuffle(r, [...set].map((e) => e.split(',').map(Number)))]);
    }
    return tests;
  },
};
