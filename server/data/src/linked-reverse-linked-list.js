import { rng, arr } from '../lib.js';

export default {
  slug: 'reverse-linked-list',
  title: 'Reverse a Linked List',
  topic: 'linked-lists',
  difficulty: 'easy',
  tags: ['linked-list', 'pointers'],
  description: `Given the head of a singly linked list, reverse the list and return the new head.

Try to reverse it in place by changing the \`next\` pointers rather than building a new list.`,
  constraints: ['0 <= length of the list <= 5000', '-5000 <= Node.val <= 5000'],
  signature: { name: 'reverseLinkedList', params: [{ name: 'head', type: 'ListNode' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5]], explanation: 'The nodes come back in the order 5, 4, 3, 2, 1.' },
    { args: [[1, 2]], explanation: 'Two nodes simply swap places.' },
    { args: [[]], explanation: 'An empty list stays empty.' },
  ],
  hints: [
    'Each node needs its next pointer to point backwards instead. What do you need to remember before you overwrite it?',
    'Walk the list with a pointer to the current node and a pointer to the node behind it (initially null).',
    'At every step: save current.next, point current.next at the previous node, then advance both pointers.',
  ],
  approach: `Keep \`prev = null\` and \`curr = head\`. For each node, store \`next = curr.next\`, set \`curr.next = prev\`, then move \`prev = curr\` and \`curr = next\`. When \`curr\` becomes null, \`prev\` is the new head. One pass, constant extra memory. A recursive version also works but uses O(n) stack space.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head]) {
    const out = [];
    for (let i = head.length - 1; i >= 0; i--) out.push(head[i]);
    return out;
  },
  brute([head]) {
    // pointer-style reversal over an explicit node chain
    let nodes = null;
    for (let i = head.length - 1; i >= 0; i--) nodes = { val: head[i], next: nodes };
    let prev = null;
    while (nodes) { const next = nodes.next; nodes.next = prev; prev = nodes; nodes = next; }
    const out = [];
    for (let n = prev; n; n = n.next) out.push(n.val);
    return out;
  },
  hidden() {
    const r = rng(1010);
    const tests = [[[]], [[0]], [[7]], [[1, 2]], [[2, 1]], [[1, 1, 1]], [[-5000, 5000]], [[1, 2, 3]], [[9, 8, 7, 6]], [[1, 2, 3, 2, 1]]];
    for (const n of [8, 50, 400, 3000]) tests.push([arr(r, n, -5000, 5000)]);
    return tests;
  },
};
