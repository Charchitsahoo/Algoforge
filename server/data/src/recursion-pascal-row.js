import { int } from '../lib.js';

export default {
  slug: 'pascal-row',
  title: 'A Row of Pascal\'s Triangle',
  topic: 'recursion-backtracking',
  difficulty: 'easy',
  tags: ['recursion', 'dynamic-programming', 'math'],
  description: `Pascal's triangle starts with a single \`1\` in row 0. Each following row begins and ends with \`1\`, and every other entry is the sum of the two entries directly above it in the previous row.

The first rows are \`[1]\`, \`[1, 1]\`, \`[1, 2, 1]\`, \`[1, 3, 3, 1]\` and \`[1, 4, 6, 4, 1]\`.

Given \`rowIndex\`, return that row as an array. Rows are numbered from 0.`,
  constraints: ['0 <= rowIndex <= 30'],
  signature: { name: 'pascalRow', params: [{ name: 'rowIndex', type: 'int' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [3], explanation: 'Row 3 is [1, 3, 3, 1].' },
    { args: [0], explanation: 'Row 0 is just [1].' },
    { args: [4], explanation: 'Row 4: [1, 4, 6, 4, 1].' },
  ],
  hints: [
    'Row i is built from row i - 1: each inner entry is the sum of two neighbours above it.',
    'You can build the rows one after another, keeping only the previous row.',
    'Updating a single array from right to left lets you use O(rowIndex) space, because new values do not overwrite the ones you still need.',
  ],
  approach: `Start with the row [1]. To get the next row, add a new 1 at the end and then, going from the second-to-last index down to index 1, set \`row[j] += row[j - 1]\` (right to left, so the old values are still intact). Repeat rowIndex times. The recursive view is the same recurrence: C(n, k) = C(n - 1, k - 1) + C(n - 1, k).`,
  timeComplexity: 'O(rowIndex^2)',
  spaceComplexity: 'O(rowIndex)',
  solve([rowIndex]) {
    const row = [1];
    for (let i = 1; i <= rowIndex; i++) {
      row.push(1);
      for (let j = i - 1; j >= 1; j--) row[j] += row[j - 1];
    }
    return row;
  },
  brute([rowIndex]) {
    const memo = new Map();
    const c = (n, k) => {
      if (k === 0 || k === n) return 1;
      const key = `${n},${k}`;
      if (!memo.has(key)) memo.set(key, c(n - 1, k - 1) + c(n - 1, k));
      return memo.get(key);
    };
    return Array.from({ length: rowIndex + 1 }, (_, k) => c(rowIndex, k));
  },
  hidden() {
    return Array.from({ length: 31 }, (_, i) => [i]);
  },
};
