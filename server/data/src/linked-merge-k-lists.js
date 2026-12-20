import { rng, int } from '../lib.js';

export default {
  slug: 'merge-k-lists',
  title: 'Merge K Sorted Lists',
  topic: 'linked-lists',
  difficulty: 'hard',
  tags: ['linked-list', 'heap', 'divide-and-conquer'],
  description: `You are given \`k\` sorted linked lists. Each list is written as an array of its values in non-decreasing order (so \`lists[i]\` is the \`i\`-th list). Merge all lists into **one sorted list** and return its values as an array.

A heap of the current heads, or merging lists pairwise, achieves \`O(N log k)\` where \`N\` is the total number of nodes.`,
  constraints: ['0 <= k <= 100', '0 <= lists[i].length <= 100', '-10^4 <= lists[i][j] <= 10^4', 'Every lists[i] is sorted in non-decreasing order'],
  signature: { name: 'mergeKLists', params: [{ name: 'lists', type: 'int[][]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[[1, 4, 5], [1, 3, 4], [2, 6]]], explanation: 'Merging all values in order gives 1,1,2,3,4,4,5,6.' },
    { args: [[]], explanation: 'With no lists the result is empty.' },
    { args: [[[], []]], explanation: 'Two empty lists merge into an empty list.' },
  ],
  hints: [
    'Merging two sorted lists is easy; merging them one after another is slow if k is large.',
    'Keep the current head of every list in a min-heap and repeatedly take the smallest.',
    'Alternatively merge the lists pairwise like a tournament, halving the number of lists each round.',
  ],
  approach: `Divide and conquer: repeatedly merge lists in pairs (list 0 with list 1, list 2 with list 3, and so on) until one remains. Each round processes all N values once and there are log k rounds, so the cost is O(N log k). A min-heap holding one head per list gives the same bound.`,
  timeComplexity: 'O(N log k)',
  spaceComplexity: 'O(N)',
  solve([lists]) {
    const merge = (a, b) => { const o = []; let i = 0; let j = 0; while (i < a.length && j < b.length) o.push(a[i] <= b[j] ? a[i++] : b[j++]); while (i < a.length) o.push(a[i++]); while (j < b.length) o.push(b[j++]); return o; };
    let cur = lists.map((l) => [...l]);
    if (!cur.length) return [];
    while (cur.length > 1) { const nx = []; for (let i = 0; i < cur.length; i += 2) nx.push(i + 1 < cur.length ? merge(cur[i], cur[i + 1]) : cur[i]); cur = nx; }
    return cur[0];
  },
  brute([lists]) { return lists.flat().sort((a, b) => a - b); },
  hidden() {
    const r = rng(7604);
    const mk = (k, maxLen, lo, hi) => Array.from({ length: k }, () => Array.from({ length: int(r, 0, maxLen) }, () => int(r, lo, hi)).sort((a, b) => a - b));
    const tests = [[[[1, 4, 5], [1, 3, 4], [2, 6]]], [[]], [[[], []]], [[[1]]], [[[], [1]]], [[[1, 2, 3], [4, 5, 6]]], [[[4, 5, 6], [1, 2, 3]]], [[[1, 1], [1, 1], [1]]]];
    for (const [k, len, hi] of [[3, 5, 10], [7, 10, 100], [20, 30, 10000], [50, 60, 10000], [100, 100, 10000], [100, 5, 3]]) tests.push([mk(k, len, -hi, hi)]);
    return tests;
  },
};
