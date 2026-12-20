import { rng, arr } from '../lib.js';

export default {
  slug: 'out-of-line',
  title: 'Out of Line',
  topic: 'sorting',
  difficulty: 'easy',
  tags: ['sorting', 'counting-sort', 'array'],
  description: `A class lines up for a photo. The teacher wants the students ordered by height from shortest to tallest, and \`heights[i]\` is the height of the student currently standing at position \`i\`.

Return the number of positions where the current height differs from the height that student would have in the correctly sorted line.`,
  constraints: ['1 <= heights.length <= 10^4', '1 <= heights[i] <= 100'],
  signature: { name: 'countOutOfLine', params: [{ name: 'heights', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 1, 4, 2, 1, 3]], explanation: 'Sorted: [1, 1, 1, 2, 3, 4]. Positions 2, 4 and 5 differ.' },
    { args: [[5, 1, 2, 3, 4]], explanation: 'Sorted: [1, 2, 3, 4, 5]. Every position differs.' },
    { args: [[1, 2, 3, 4, 5]], explanation: 'Already in order, so no position differs.' },
  ],
  hints: [
    'Build the correctly sorted version of the array, then compare position by position.',
    'Heights are small (at most 100), so a counting sort is possible and avoids a comparison sort.',
    'Count how many times each height appears, then rebuild the sorted order from the counts as you compare.',
  ],
  approach: `Make a sorted copy, either with a normal sort or with a counting sort over the 100 possible heights, and count the indices where the original and the sorted copy differ. The counting-sort version runs in O(n + 100): tally each height, then walk through the heights in increasing order while consuming the tally and comparing against the original array.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1) extra besides the copy',
  solve([heights]) {
    const cnt = new Array(101).fill(0);
    for (const h of heights) cnt[h]++;
    let h = 1;
    let bad = 0;
    for (const v of heights) {
      while (cnt[h] === 0) h++;
      cnt[h]--;
      if (v !== h) bad++;
    }
    return bad;
  },
  brute([heights]) {
    const s = [...heights];
    for (let i = 0; i < s.length; i++) { // selection sort
      let m = i;
      for (let j = i + 1; j < s.length; j++) if (s[j] < s[m]) m = j;
      [s[i], s[m]] = [s[m], s[i]];
    }
    return heights.filter((v, i) => v !== s[i]).length;
  },
  hidden() {
    const r = rng(2403);
    const tests = [[[1]], [[2, 1]], [[1, 2]], [[1, 1, 4, 2, 1, 3]], [[5, 1, 2, 3, 4]], [[1, 2, 3, 4, 5]], [[3, 3, 3]], [[5, 4, 3, 2, 1]], [[100, 1]], [[2, 2, 1, 1]]];
    for (const [n, lo, hi] of [[12, 1, 5], [100, 1, 100], [800, 1, 100], [2000, 1, 3], [2500, 1, 100]]) tests.push([arr(r, n, lo, hi)]);
    tests.push([Array.from({ length: 2500 }, (_, i) => 1 + Math.floor(i / 25))]);
    return tests;
  },
};
