import { rng, int, arr } from '../lib.js';

export default {
  slug: 'merge-two-sorted-lists',
  title: 'Merge Two Sorted Lists',
  topic: 'linked-lists',
  difficulty: 'easy',
  tags: ['linked-list', 'two-pointers'],
  description: `You are given the heads of two singly linked lists, \`list1\` and \`list2\`, each already sorted in non-decreasing order.

Merge them into one sorted linked list by splicing together the existing nodes, and return the head of the merged list.

Either list may be empty.`,
  constraints: ['0 <= length of each list <= 5000', '-1000 <= Node.val <= 1000', 'Both lists are sorted in non-decreasing order.'],
  signature: { name: 'mergeTwoSortedLists', params: [{ name: 'list1', type: 'ListNode' }, { name: 'list2', type: 'ListNode' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 4], [1, 3, 4]], explanation: 'Taking the smaller head each time gives 1, 1, 2, 3, 4, 4.' },
    { args: [[], []], explanation: 'Two empty lists merge into an empty list.' },
    { args: [[], [0]], explanation: 'If one list is empty, the result is the other list.' },
  ],
  hints: [
    'At every step only the two current heads matter. Which one must come next in the result?',
    'A dummy node in front of the result removes the special case for the first node.',
    'When one list runs out, attach whatever is left of the other list in one step.',
  ],
  approach: `Create a dummy node and a \`tail\` pointer. While both lists are non-empty, attach the node with the smaller value to \`tail\` and advance that list and \`tail\`. When one list is exhausted, point \`tail.next\` at the remainder of the other. Return \`dummy.next\`. Every node is visited once and relinked, with no new nodes allocated.`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(1)',
  solve([a, b]) {
    const out = [];
    let i = 0, j = 0;
    while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
    while (i < a.length) out.push(a[i++]);
    while (j < b.length) out.push(b[j++]);
    return out;
  },
  brute([a, b]) {
    return [...a, ...b].sort((x, y) => x - y);
  },
  hidden() {
    const r = rng(909);
    const tests = [
      [[1], []], [[], [1]], [[1], [2]], [[2], [1]], [[1, 1, 1], [1, 1]], [[1, 2, 3], [4, 5, 6]], [[4, 5, 6], [1, 2, 3]],
      [[-3, -1, 0], [-2, 2]], [[5], [1, 2, 3, 4]], [[1, 3, 5, 7], [2, 4, 6, 8]], [[1000], [-1000]],
    ];
    for (const [n, m] of [[5, 9], [30, 30], [200, 100], [1000, 1000]]) {
      tests.push([arr(r, n, -1000, 1000).sort((x, y) => x - y), arr(r, m, -1000, 1000).sort((x, y) => x - y)]);
    }
    tests.push([arr(r, 500, 0, 3).sort((x, y) => x - y), arr(r, 500, 0, 3).sort((x, y) => x - y)]);
    return tests;
  },
};
