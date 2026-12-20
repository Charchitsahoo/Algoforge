import { rng, arr } from '../lib.js';

export default {
  slug: 'reverse-in-groups',
  title: 'Reverse Nodes in Groups',
  topic: 'linked-lists',
  difficulty: 'hard',
  tags: ['linked-list', 'pointers', 'simulation'],
  description: `Given the head of a linked list and an integer \`k\`, reverse the nodes of the list \`k\` at a time and return the modified list.

Take the nodes in consecutive groups of \`k\` starting from the head, and reverse each full group. If the number of nodes left at the end is less than \`k\`, leave that last group exactly as it is. You may only change the \`next\` pointers (not the node values), and extra memory should be O(1).`,
  constraints: ['1 <= length of the list <= 5000', '0 <= Node.val <= 1000', '1 <= k <= length of the list'],
  signature: { name: 'reverseInGroups', params: [{ name: 'head', type: 'ListNode' }, { name: 'k', type: 'int' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5], 2], explanation: 'Groups (1,2) and (3,4) are reversed; the lone 5 stays: 2 -> 1 -> 4 -> 3 -> 5.' },
    { args: [[1, 2, 3, 4, 5], 3], explanation: 'Only the first group of three is reversed: 3 -> 2 -> 1 -> 4 -> 5.' },
    { args: [[1, 2, 3], 1], explanation: 'Groups of size 1 change nothing.' },
  ],
  hints: [
    'Reversing a whole list is a loop with prev and curr. Here you do that loop on a segment of exactly k nodes.',
    'Before reversing a group, check that k nodes really exist. If not, stop and leave the rest unchanged.',
    'After reversing a group, its old first node becomes its tail. Connect it to the head of the next (reversed) group, and keep a dummy node so the very first group needs no special case.',
  ],
  approach: `Use a dummy node and a pointer \`groupPrev\` to the node before the current group. Find the group's k-th node; if it does not exist, stop. Reverse the k nodes in place with the usual prev/curr loop, starting with \`prev\` equal to the node after the group. Then reconnect: \`groupPrev.next\` becomes the group's new head, and \`groupPrev\` moves to the group's old head, which is now its tail. Every node is touched a constant number of times.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head, k]) {
    const dummy = { val: 0, next: null };
    let tail = dummy;
    for (const v of head) { tail.next = { val: v, next: null }; tail = tail.next; }
    let groupPrev = dummy;
    for (;;) {
      let kth = groupPrev;
      for (let i = 0; i < k && kth; i++) kth = kth.next;
      if (!kth) break;
      const groupNext = kth.next;
      let prev = groupNext;
      let curr = groupPrev.next;
      while (curr !== groupNext) { const nx = curr.next; curr.next = prev; prev = curr; curr = nx; }
      const oldHead = groupPrev.next;
      groupPrev.next = kth;
      groupPrev = oldHead;
    }
    const out = [];
    for (let p = dummy.next; p; p = p.next) out.push(p.val);
    return out;
  },
  brute([head, k]) {
    const out = [];
    for (let i = 0; i < head.length; i += k) {
      const g = head.slice(i, i + k);
      out.push(...(g.length === k ? g.reverse() : g));
    }
    return out;
  },
  hidden() {
    const r = rng(2604);
    const tests = [[[1], 1], [[1, 2], 1], [[1, 2], 2], [[1, 2, 3, 4, 5], 2], [[1, 2, 3, 4, 5], 3], [[1, 2, 3], 1], [[1, 2, 3, 4, 5, 6], 3], [[1, 2, 3, 4, 5, 6], 6], [[1, 2, 3, 4, 5, 6, 7], 4], [[5, 5, 5, 5], 2], [[1, 2, 3, 4], 4]];
    for (const [n, k] of [[10, 3], [50, 7], [500, 1], [500, 2], [999, 100], [1000, 500], [1000, 1000]]) tests.push([arr(r, n, 0, 1000), k]);
    return tests;
  },
};
