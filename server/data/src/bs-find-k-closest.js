import { rng, int, arr } from '../lib.js';

export default {
  slug: 'find-k-closest',
  title: 'Find K Closest Elements',
  topic: 'binary-search',
  difficulty: 'medium',
  tags: ['binary-search', 'sliding-window', 'array'],
  description: `Given a **sorted** integer array \`arr\`, an integer \`k\` and a target \`x\`, return the \`k\` elements closest to \`x\`, sorted ascending. Element \`a\` is closer than \`b\` if \`|a - x| < |b - x|\`, or the distances are equal and \`a < b\`.`,
  constraints: ['1 <= k <= arr.length <= 5000', 'arr is sorted in ascending order', '-10^4 <= arr[i], x <= 10^4'],
  signature: { name: 'findClosestElements', params: [{ name: 'arr', type: 'int[]' }, { name: 'k', type: 'int' }, { name: 'x', type: 'int' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5], 4, 3], explanation: '3, 2 and 4 are nearest; 1 and 5 tie on distance and the smaller value 1 wins.' },
    { args: [[1, 2, 3, 4, 5], 4, -1], explanation: 'Everything is to the right of -1, so the first four are chosen.' },
    { args: [[1, 1, 2, 3], 2, 2], explanation: '2 is nearest; the 1s and the 3 tie at distance 1 and the smaller value 1 wins, giving [1, 2].' },
  ],
  hints: [
    'The answer is always a contiguous window of length k.',
    'Binary search the window start between 0 and n - k.',
    'Compare x - arr[mid] with arr[mid + k] - x to decide whether to move the window left or right.',
  ],
  approach: `The k closest elements form a window arr[i..i+k-1]. Binary search i in [0, n - k]: if x - arr[mid] > arr[mid + k] - x then the element just right of the window is closer, so lo = mid + 1; otherwise hi = mid. The ties favour the smaller element, which is why the comparison is strict. Return the window.`,
  timeComplexity: 'O(log(n - k) + k)',
  spaceComplexity: 'O(1)',
  solve([a, k, x]) {
    let lo = 0;
    let hi = a.length - k;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (x - a[mid] > a[mid + k] - x) lo = mid + 1; else hi = mid;
    }
    return a.slice(lo, lo + k);
  },
  brute([a, k, x]) {
    return [...a].sort((p, q) => Math.abs(p - x) - Math.abs(q - x) || p - q).slice(0, k).sort((p, q) => p - q);
  },
  hidden() {
    const r = rng(7205);
    const tests = [[[1, 2, 3, 4, 5], 4, 3], [[1, 2, 3, 4, 5], 4, -1], [[1, 1, 2, 3], 2, 2], [[1], 1, 5], [[1, 3], 1, 2], [[1, 1, 1, 10, 10, 10], 1, 9], [[0, 0, 1, 2, 3, 3, 4, 7, 7, 8], 3, 5], [[1, 2, 3, 4, 5], 5, 100]];
    for (const [n, k, hi] of [[10, 3, 20], [100, 10, 300], [1000, 50, 10000], [5000, 1, 10000], [5000, 2500, 10000], [5000, 100, 50], [5000, 4999, 10000]]) {
      const a = arr(r, n, -hi, hi).sort((p, q) => p - q);
      tests.push([a, k, int(r, -10000, 10000)]);
    }
    return tests;
  },
};
