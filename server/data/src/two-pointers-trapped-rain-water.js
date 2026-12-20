import { rng, arr } from '../lib.js';

export default {
  slug: 'trapped-rain-water',
  title: 'Trapped Rain Water',
  topic: 'two-pointers-sliding-window',
  difficulty: 'hard',
  tags: ['two-pointers', 'array', 'stack'],
  description: `An elevation map is given as an array \`heights\`, where \`heights[i]\` is the height of the bar at position \`i\` and every bar is 1 unit wide.

After it rains, water collects between the bars. Return the total number of units of water that stay trapped.

Water above a position is held up by the tallest bar to its left and the tallest bar to its right.`,
  constraints: ['0 <= heights.length <= 20000', '0 <= heights[i] <= 10^5'],
  signature: { name: 'trappedRainWater', params: [{ name: 'heights', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], explanation: 'Six units of water collect in the dips between the taller bars.' },
    { args: [[4, 2, 0, 3, 2, 5]], explanation: 'Water fills between the bars of height 4 and 5, for a total of 9 units.' },
  ],
  hints: [
    'Think about one position at a time. How much water can sit exactly above index i?',
    'It is min(tallest bar to the left, tallest bar to the right) - heights[i], never below zero. How could you get both maxima without rescanning?',
    'Use two pointers from the ends. Always move the side with the lower wall, because that side is the limiting one.',
  ],
  approach: `The water above index \`i\` is \`min(maxLeft, maxRight) - heights[i]\`. Instead of precomputing two arrays, keep pointers \`l\` and \`r\` plus the best wall seen on each side. Move the pointer whose current bar is lower: if that bar is below its side's best wall, it traps \`best - bar\` units, otherwise it becomes the new best. The lower side is always the limiting side, so its answer is already decided. One pass, constant extra space.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([h]) {
    let l = 0, r = h.length - 1, leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
      if (h[l] < h[r]) { leftMax = Math.max(leftMax, h[l]); water += leftMax - h[l]; l++; }
      else { rightMax = Math.max(rightMax, h[r]); water += rightMax - h[r]; r--; }
    }
    return water;
  },
  brute([h]) {
    let water = 0;
    for (let i = 0; i < h.length; i++) {
      let lm = 0, rm = 0;
      for (let a = 0; a <= i; a++) lm = Math.max(lm, h[a]);
      for (let b = i; b < h.length; b++) rm = Math.max(rm, h[b]);
      water += Math.min(lm, rm) - h[i];
    }
    return water;
  },
  hidden() {
    const r = rng(303);
    const tests = [
      [[]], [[0]], [[5]], [[3, 1]], [[1, 0, 1]], [[2, 0, 2]], [[0, 0, 0, 0]], [[1, 2, 3, 4, 5]], [[5, 4, 3, 2, 1]],
      [[3, 0, 0, 2, 0, 4]], [[5, 2, 1, 2, 1, 5]], [[0, 7, 1, 4, 6]], [[2, 1, 0, 1, 2, 1, 0, 1, 2]],
    ];
    for (const [n, hi] of [[10, 5], [30, 10], [200, 100], [1500, 1000]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([Array.from({ length: 3000 }, (_, i) => (i % 2 ? 0 : 100000))]); // many deep dips
    tests.push([Array.from({ length: 2000 }, (_, i) => Math.abs(1000 - i))]); // one big valley
    return tests;
  },
};
