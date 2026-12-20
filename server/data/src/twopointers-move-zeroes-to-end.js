import { rng, int, arr } from '../lib.js';

export default {
  slug: 'move-zeroes-to-end',
  title: 'Move Zeroes to the End',
  topic: 'two-pointers-sliding-window',
  difficulty: 'easy',
  tags: ['two-pointers', 'array'],
  description: `Given an integer array \`nums\`, return a new array in which all the zeros have been moved to the end and the **non-zero elements keep their original relative order**.

A one-pass solution with two pointers (read and write) needs no sorting.`,
  constraints: ['0 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9'],
  signature: { name: 'moveZeroesToEnd', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[0, 1, 0, 3, 12]], explanation: 'Non-zeros 1, 3, 12 keep their order; the two zeros go last.' },
    { args: [[0, 0, 0]], explanation: 'Nothing but zeros stays the same.' },
    { args: [[4, 5]], explanation: 'No zeros, so nothing changes.' },
  ],
  hints: [
    'Think of two indices: one reads every element, the other marks where the next non-zero value belongs.',
    'Whenever the read index sees a non-zero value, write it at the write index and advance the write index.',
    'After the pass, everything from the write index to the end must be zero.',
  ],
  approach: `Keep a write position \`w = 0\`. Scan with a read position; every non-zero value is written to \`out[w++]\`. The remaining slots, from \`w\` to the end, stay zero. One pass, and stable by construction because values are written in the order they are read.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n) for the output, O(1) extra',
  solve([nums]) {
    const out = new Array(nums.length).fill(0);
    let w = 0;
    for (const x of nums) if (x !== 0) out[w++] = x;
    return out;
  },
  brute([nums]) { return [...nums.filter((x) => x !== 0), ...nums.filter((x) => x === 0)]; },
  hidden() {
    const r = rng(2501);
    const tests = [[[]], [[0]], [[7]], [[0, 1]], [[1, 0]], [[0, 0, 0]], [[4, 5]], [[0, 1, 0, 3, 12]], [[1, 0, 0, 2, 0, 3]], [[-1, 0, -2, 0]], [[1000000000, 0, -1000000000]]];
    for (const [n, hi] of [[20, 1], [200, 3], [2000, 1000000000], [4000, 1]]) tests.push([arr(r, n, -hi, hi).map((x) => (int(r, 0, 2) === 0 ? 0 : x))]);
    tests.push([new Array(3000).fill(0)]);
    return tests;
  },
};
