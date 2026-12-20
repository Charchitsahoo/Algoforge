import { rng, int, arr } from '../lib.js';

const hoursNeeded = (piles, speed) => piles.reduce((h, p) => h + Math.ceil(p / speed), 0);

export default {
  slug: 'slowest-workable-speed',
  title: 'Slowest Workable Speed',
  topic: 'binary-search',
  difficulty: 'medium',
  tags: ['binary-search', 'answer-space'],
  description: `A student has \`piles\` of pages to read, where \`piles[i]\` is the number of pages in pile \`i\`. The student has exactly \`hours\` hours before the deadline.

The student picks a reading speed of \`speed\` pages per hour and keeps it constant. Each hour they read from a **single** pile: if the pile has fewer than \`speed\` pages left, they finish it and waste the rest of that hour.

Return the smallest integer \`speed\` that lets the student finish all piles within \`hours\` hours.`,
  constraints: ['1 <= piles.length <= 200', 'piles.length <= hours <= 10^6', '1 <= piles[i] <= 10^5'],
  signature: { name: 'slowestWorkableSpeed', params: [{ name: 'piles', type: 'int[]' }, { name: 'hours', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 6, 7, 11], 8], explanation: 'At speed 4 the piles need 1 + 2 + 2 + 3 = 8 hours. Speed 3 would need 10.' },
    { args: [[30, 11, 23, 4, 20], 5], explanation: 'With exactly one hour per pile, the speed must match the largest pile: 30.' },
    { args: [[30, 11, 23, 4, 20], 6], explanation: 'One spare hour lets speed 23 work.' },
  ],
  hints: [
    'If a speed works, any faster speed also works. That is the shape binary search needs.',
    'The answer is at least 1 and at most the largest pile (at that speed each pile takes one hour).',
    'For a candidate speed, the hours needed are the sum of ceil(pile / speed). Find the smallest speed whose total is <= hours.',
  ],
  approach: `Search the speed in [1, max(piles)]. For a mid-value, compute the total hours as the sum of ceil(piles[i] / mid). If the total is within the limit, mid might be the answer so search lower (hi = mid); otherwise search higher (lo = mid + 1). Each check is O(n), and the search takes O(log max) steps.`,
  timeComplexity: 'O(n log max(piles))',
  spaceComplexity: 'O(1)',
  solve([piles, hours]) {
    let lo = 1;
    let hi = Math.max(...piles);
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (hoursNeeded(piles, mid) <= hours) hi = mid; else lo = mid + 1;
    }
    return lo;
  },
  brute([piles, hours]) {
    for (let speed = 1; ; speed++) if (hoursNeeded(piles, speed) <= hours) return speed;
  },
  hidden() {
    const r = rng(2303);
    const tests = [[[1], 1], [[1], 5], [[5], 1], [[5], 2], [[3, 6, 7, 11], 8], [[30, 11, 23, 4, 20], 5], [[30, 11, 23, 4, 20], 6], [[100000], 1], [[100000], 100000], [[1, 1, 1], 3], [[1, 1, 1], 100], [[2, 2, 2, 2], 5]];
    for (const [n, hi, extra] of [[10, 50, 5], [50, 1000, 20], [100, 100000, 100], [200, 100000, 3000], [200, 100000, 1], [200, 1000, 150000]]) {
      const piles = arr(r, n, 1, hi);
      tests.push([piles, n + int(r, 0, extra)]);
    }
    return tests;
  },
};
