import { rng, int, arr } from '../lib.js';

export default {
  slug: 'asteroid-collision',
  title: 'Asteroid Collisions',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['stack', 'simulation', 'array'],
  description: `You are given an array \`asteroids\` of non-zero integers lined up in a row. The absolute value of each number is the asteroid's size, and its sign is its direction: **positive moves right**, **negative moves left**. All asteroids move at the same speed.

When two asteroids meet, the smaller one explodes. If both have the same size, both explode. Two asteroids moving in the same direction never meet. Return the sizes and directions of the asteroids that remain, in their original left-to-right order.`,
  constraints: ['0 <= asteroids.length <= 10^4', '-1000 <= asteroids[i] <= 1000', 'asteroids[i] != 0'],
  signature: { name: 'asteroidCollision', params: [{ name: 'asteroids', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[5, 10, -5]], explanation: 'The 10 and -5 meet, and -5 explodes. The 5 and the 10 never meet.' },
    { args: [[8, -8]], explanation: 'They have equal size, so both explode.' },
    { args: [[10, 2, -5]], explanation: 'The -5 destroys the 2, then meets 10 and explodes, leaving [10].' },
    { args: [[-2, -1, 1, 2]], explanation: 'The negative ones move left and the positive ones move right, so nothing collides.' },
  ],
  hints: [
    'A collision can only happen between a right-moving asteroid on the left and a left-moving asteroid on its right.',
    'Process asteroids from left to right and keep the survivors on a stack.',
    'When a left-moving asteroid arrives, keep fighting the right-moving asteroid on top of the stack until one of them is gone.',
  ],
  approach: `Keep a stack of surviving asteroids. For each new asteroid a: if it is positive or the stack is empty or the top is negative, just push it (no collision is possible). Otherwise a is moving left and the top is moving right; compare sizes. If the top is smaller, pop it and keep fighting. If they are equal, pop the top and discard a. If the top is bigger, discard a. After a is resolved, push it if it survived. The stack at the end is the answer.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([asteroids]) {
    const st = [];
    for (let a of asteroids) {
      let alive = true;
      while (alive && a < 0 && st.length && st[st.length - 1] > 0) {
        const top = st[st.length - 1];
        if (top < -a) st.pop();
        else { if (top === -a) st.pop(); alive = false; }
      }
      if (alive) st.push(a);
    }
    return st;
  },
  brute([asteroids]) {
    // resolve the left-most colliding pair again and again
    let a = [...asteroids];
    for (;;) {
      let i = -1;
      for (let k = 0; k + 1 < a.length; k++) if (a[k] > 0 && a[k + 1] < 0) { i = k; break; }
      if (i < 0) return a;
      const l = a[i];
      const rr = -a[i + 1];
      if (l > rr) a.splice(i + 1, 1);
      else if (l < rr) a.splice(i, 1);
      else a.splice(i, 2);
    }
  },
  hidden() {
    const r = rng(5033);
    const nz = (n, lo, hi) => Array.from({ length: n }, () => { let v = 0; while (v === 0) v = int(r, lo, hi); return v; });
    const tests = [[[]], [[1]], [[-1]], [[1, -1]], [[-1, 1]], [[5, 10, -5]], [[8, -8]], [[10, 2, -5]], [[-2, -1, 1, 2]], [[1, 1, -1, -1]], [[1, 2, 3, -10]], [[-5, 5, -5, 5]], [[1000, -1000, 1000]]];
    for (const [n, hi] of [[10, 5], [50, 20], [300, 100], [2000, 1000], [3000, 10]]) tests.push([nz(n, -hi, hi)]);
    tests.push([[...Array(500).fill(0)].map((_, i) => i + 1).concat([-1000])]);
    return tests;
  },
};
