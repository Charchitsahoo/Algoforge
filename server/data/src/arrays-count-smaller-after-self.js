import { rng, arr } from '../lib.js';

export default {
  slug: 'count-smaller-after-self',
  title: 'Count of Smaller Numbers to the Right',
  topic: 'arrays-hashing',
  difficulty: 'hard',
  tags: ['merge-sort', 'fenwick-tree', 'divide-and-conquer'],
  description: `Given an integer array \`nums\`, return an array \`counts\` where \`counts[i]\` is the number of elements to the **right** of \`nums[i]\` that are **strictly smaller** than \`nums[i]\`.`,
  constraints: ['1 <= nums.length <= 2000', '-10^4 <= nums[i] <= 10^4'],
  signature: { name: 'countSmaller', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[5, 2, 6, 1]], explanation: '5 has 2 smaller elements to its right (2 and 1), 2 has 1, 6 has 1, 1 has 0.' },
    { args: [[-1]], explanation: 'A single element has nothing to its right.' },
    { args: [[-1, -1]], explanation: 'Equal values do not count as smaller.' },
  ],
  hints: [
    'Checking every pair costs O(n^2). Can you count while sorting?',
    'In merge sort, when an element of the left half is placed, the right-half elements already placed before it are smaller than it and were originally to its right.',
    'Alternatively use a Fenwick tree over compressed values and scan from right to left.',
  ],
  approach: `Scan from right to left with a Fenwick tree (BIT) indexed by the value rank. For each element, the answer is the prefix count of values strictly smaller than it among the elements already inserted (those to its right); then insert the element. Values are shifted into 1..20001. Each query and update takes O(log V).`,
  timeComplexity: 'O(n log V)',
  spaceComplexity: 'O(V)',
  solve([nums]) {
    const OFF = 10001;
    const size = 20003;
    const bit = new Array(size + 1).fill(0);
    const add = (i) => { for (; i <= size; i += i & -i) bit[i]++; };
    const sum = (i) => { let s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; };
    const out = new Array(nums.length);
    for (let i = nums.length - 1; i >= 0; i--) {
      out[i] = sum(nums[i] + OFF - 1);
      add(nums[i] + OFF);
    }
    return out;
  },
  brute([nums]) {
    return nums.map((x, i) => { let c = 0; for (let j = i + 1; j < nums.length; j++) if (nums[j] < x) c++; return c; });
  },
  hidden() {
    const r = rng(7006);
    const tests = [[[5, 2, 6, 1]], [[-1]], [[-1, -1]], [[1, 2, 3]], [[3, 2, 1]], [[0, 0, 0, 0]], [[10000, -10000]], [[2, 0, 1]]];
    for (const [n, hi] of [[10, 5], [100, 50], [500, 10000], [2000, 10000], [2000, 10], [2000, 1]]) tests.push([arr(r, n, -hi, hi)]);
    tests.push([Array.from({ length: 2000 }, (_, i) => 2000 - i)]);
    return tests;
  },
};
