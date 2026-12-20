import { rng, int, arr } from '../lib.js';

export default {
  slug: 'reorder-interleave-list',
  title: 'Interleave From Both Ends',
  topic: 'linked-lists',
  difficulty: 'medium',
  tags: ['linked-list', 'two-pointers', 'reverse'],
  description: `You are given the head of a singly linked list \`L0 -> L1 -> ... -> Ln-1 -> Ln\`. Reorder it into this shape:

\`L0 -> Ln -> L1 -> Ln-1 -> L2 -> Ln-2 -> ...\`

Take a node from the front, then one from the back, alternating until all nodes are used. You may not change the values stored in the nodes, only the links between them. Return the head of the reordered list.`,
  constraints: ['0 <= number of nodes <= 5 * 10^4', '1 <= Node.val <= 1000'],
  signature: { name: 'reorderList', params: [{ name: 'head', type: 'ListNode' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4]], explanation: 'The order becomes 1, 4, 2, 3.' },
    { args: [[1, 2, 3, 4, 5]], explanation: 'The order becomes 1, 5, 2, 4, 3.' },
    { args: [[8]], explanation: 'A single node stays as it is.' },
  ],
  hints: [
    'Think of the result as the first half of the list zipped together with the reversed second half.',
    'Find the middle with slow and fast pointers, split the list there, and reverse the second half.',
    'Merge the two halves by alternating nodes: one from the first half, one from the reversed second half.',
  ],
  approach: `Three steps, all in place. First, find the middle node using slow and fast pointers and cut the list into two halves. Second, reverse the second half. Third, merge the halves by taking one node from the first half, then one from the reversed second half, repeating until the second half is exhausted. The first half keeps the extra middle node when the length is odd.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head]) {
    const n = head.length;
    const firstLen = Math.ceil(n / 2);
    const first = head.slice(0, firstLen);
    const second = head.slice(firstLen).reverse();
    const out = [];
    for (let i = 0; i < first.length; i++) { out.push(first[i]); if (i < second.length) out.push(second[i]); }
    return out;
  },
  brute([head]) {
    const out = [];
    let i = 0;
    let j = head.length - 1;
    let front = true;
    while (i <= j) { if (front) out.push(head[i++]); else out.push(head[j--]); front = !front; }
    return out;
  },
  hidden() {
    const r = rng(5022);
    const tests = [[[]], [[1]], [[1, 2]], [[1, 2, 3]], [[1, 2, 3, 4]], [[1, 2, 3, 4, 5]], [[1, 2, 3, 4, 5, 6]], [[5, 5, 5, 5]], [[10, 20, 30, 40, 50, 60, 70]], [[1000, 1]]];
    for (const n of [9, 10, 100, 101, 3000, 3001]) tests.push([arr(r, n, 1, 1000)]);
    return tests;
  },
};
