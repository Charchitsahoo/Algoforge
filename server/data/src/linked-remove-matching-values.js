import { rng, int, arr } from '../lib.js';

export default {
  slug: 'remove-matching-values',
  title: 'Remove Matching Nodes',
  topic: 'linked-lists',
  difficulty: 'easy',
  tags: ['linked-list', 'dummy-node', 'pointers'],
  description: `Given the head of a singly linked list and an integer \`val\`, remove **every node** whose value equals \`val\` and return the new head. The relative order of the remaining nodes must not change. The list may become empty.`,
  constraints: ['0 <= number of nodes <= 1000', '0 <= Node.val <= 50', '0 <= val <= 50'],
  signature: { name: 'removeElements', params: [{ name: 'head', type: 'ListNode' }, { name: 'val', type: 'int' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 6, 3, 4, 5, 6], 6], explanation: 'Both nodes with value 6 are unlinked.' },
    { args: [[], 1], explanation: 'An empty list stays empty.' },
    { args: [[7, 7, 7, 7], 7], explanation: 'Every node matches, so the result is empty.' },
  ],
  hints: [
    'Removing the head node is a special case. A dummy node placed before the head removes that special case.',
    'Keep a pointer to the last node you decided to keep.',
    'If the next node matches val, skip it by linking prev.next to prev.next.next; otherwise move prev forward.',
  ],
  approach: `Create a dummy node whose next is the head. Walk with a pointer cur starting at the dummy: while cur.next exists, if cur.next.val == val set cur.next = cur.next.next (do not advance, since the new next may also match), otherwise advance cur. Return dummy.next. The dummy node handles the case where the leading nodes need to be removed.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head, val]) {
    return head.filter((v) => v !== val);
  },
  brute([head, val]) {
    const out = [];
    let i = 0;
    const copy = [...head];
    while (i < copy.length) { if (copy[i] === val) copy.splice(i, 1); else i++; }
    for (const v of copy) out.push(v);
    return out;
  },
  hidden() {
    const r = rng(6506);
    const tests = [[[1, 2, 6, 3, 4, 5, 6], 6], [[], 1], [[7, 7, 7, 7], 7], [[1], 1], [[1], 2], [[1, 2], 1], [[1, 2], 2], [[0, 0, 1, 0], 0], [[50, 50], 49]];
    for (const [n, hi, v] of [[10, 5, 3], [50, 10, 4], [200, 50, 25], [1000, 50, 7], [1000, 3, 1], [1000, 1, 1], [1000, 50, 50]]) tests.push([arr(r, n, 0, hi), v]);
    return tests;
  },
};
