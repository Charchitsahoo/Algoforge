import { rng, int, arr } from '../lib.js';

export default {
  slug: 'longest-two-distinct-window',
  title: 'Longest Window With Two Kinds',
  topic: 'two-pointers-sliding-window',
  difficulty: 'medium',
  tags: ['sliding-window', 'hash-map'],
  description: `You walk along a row of fruit trees. The array \`trees\` gives the type of fruit on each tree, as an integer. You carry two baskets and each basket holds only **one type** of fruit, in any quantity.

Starting from any tree, you move right and pick exactly one fruit from every tree you pass, and you must stop as soon as you meet a tree whose fruit does not fit in either basket. Return the maximum number of fruits you can pick. Equivalently: the length of the longest contiguous subarray with **at most two distinct values**.`,
  constraints: ['0 <= trees.length <= 10^5', '0 <= trees[i] < 10^5'],
  signature: { name: 'longestTwoKinds', params: [{ name: 'trees', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 1]], explanation: 'All three trees hold only types 1 and 2.' },
    { args: [[0, 1, 2, 2]], explanation: 'Starting at index 1 gives [1,2,2], three fruits.' },
    { args: [[1, 2, 3, 2, 2]], explanation: 'The best window is [2,3,2,2] with types 2 and 3, length 4.' },
  ],
  hints: [
    'This is a sliding window problem: grow the right end, and shrink the left end when the window becomes invalid.',
    'Track how many of each type are currently inside the window, for example with a hash map.',
    'When the map has three distinct types, move left forward and remove a type when its count reaches zero.',
  ],
  approach: `Keep a window [left, right] and a map from fruit type to its count in the window. Add trees[right]; while the map holds more than two types, decrement the count of trees[left], delete the entry when it reaches zero, and advance left. After restoring validity, record right - left + 1 as a candidate. The window never moves backwards, so the total work is linear.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([trees]) {
    const cnt = new Map();
    let left = 0;
    let best = 0;
    for (let right = 0; right < trees.length; right++) {
      cnt.set(trees[right], (cnt.get(trees[right]) || 0) + 1);
      while (cnt.size > 2) {
        const t = trees[left++];
        cnt.set(t, cnt.get(t) - 1);
        if (cnt.get(t) === 0) cnt.delete(t);
      }
      best = Math.max(best, right - left + 1);
    }
    return best;
  },
  brute([trees]) {
    let best = 0;
    for (let i = 0; i < trees.length; i++) {
      const s = new Set();
      for (let j = i; j < trees.length; j++) {
        s.add(trees[j]);
        if (s.size > 2) break;
        best = Math.max(best, j - i + 1);
      }
    }
    return best;
  },
  hidden() {
    const r = rng(5020);
    const tests = [[[]], [[4]], [[4, 4]], [[1, 2]], [[1, 2, 3]], [[1, 2, 1]], [[0, 1, 2, 2]], [[1, 2, 3, 2, 2]], [[3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]], [[1, 2, 3, 4, 5]], [[99999, 0, 99999, 0, 5]]];
    for (const [n, k] of [[12, 3], [100, 4], [1000, 3], [4000, 6], [4000, 2], [5000, 50]]) tests.push([arr(r, n, 0, k)]);
    // long stretch of two kinds hidden inside noise
    const noise = arr(r, 1500, 10, 20);
    tests.push([[...noise.slice(0, 500), ...arr(r, 2000, 1, 2), ...noise.slice(500)]]);
    return tests;
  },
};
