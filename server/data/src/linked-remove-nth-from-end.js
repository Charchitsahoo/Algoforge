import { rng, arr } from '../lib.js';

export default {
  slug: 'remove-nth-from-end',
  title: 'Remove the Nth Node From the End',
  topic: 'linked-lists',
  difficulty: 'medium',
  tags: ['linked-list', 'two-pointers'],
  description: `Given the head of a singly linked list and an integer \`n\`, remove the \`n\`-th node counted from the **end** of the list (the last node is the 1st from the end) and return the head of the resulting list.

Try to do it in a single pass over the list.`,
  constraints: ['1 <= length of the list <= 30', '0 <= Node.val <= 100', '1 <= n <= length of the list'],
  signature: { name: 'removeNthFromEnd', params: [{ name: 'head', type: 'ListNode' }, { name: 'n', type: 'int' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5], 2], explanation: 'The 2nd node from the end is 4, so the result is 1 -> 2 -> 3 -> 5.' },
    { args: [[1], 1], explanation: 'Removing the only node leaves an empty list.' },
    { args: [[1, 2], 1], explanation: 'Removing the last node leaves 1.' },
  ],
  hints: [
    'You need to reach the node just before the one to delete. How can you find it without knowing the length?',
    'Move one pointer n steps ahead first, then move both pointers together until the leading one reaches the end.',
    'A dummy node placed before the head makes removing the first node a normal case instead of a special one.',
  ],
  approach: `Add a dummy node before the head. Advance a \`fast\` pointer n + 1 steps from the dummy, keep \`slow\` at the dummy, then move both one step at a time until fast falls off the end. Now slow is just before the node to remove, so set \`slow.next = slow.next.next\`. Return \`dummy.next\`. This is one pass with O(1) extra space.`,
  timeComplexity: 'O(L)',
  spaceComplexity: 'O(1)',
  solve([head, n]) {
    // pointer simulation with explicit nodes and a dummy head
    const dummy = { val: 0, next: null };
    let tail = dummy;
    for (const v of head) { tail.next = { val: v, next: null }; tail = tail.next; }
    let fast = dummy;
    let slow = dummy;
    for (let i = 0; i <= n; i++) fast = fast.next;
    while (fast) { fast = fast.next; slow = slow.next; }
    slow.next = slow.next.next;
    const out = [];
    for (let p = dummy.next; p; p = p.next) out.push(p.val);
    return out;
  },
  brute([head, n]) { const a = [...head]; a.splice(a.length - n, 1); return a; },
  hidden() {
    const r = rng(2602);
    const tests = [[[1], 1], [[1, 2], 1], [[1, 2], 2], [[1, 2, 3, 4, 5], 2], [[1, 2, 3], 3], [[1, 2, 3], 1], [[5, 5, 5], 2], [[0, 100], 2]];
    for (const len of [5, 10, 17, 30]) for (const n of [1, Math.ceil(len / 2), len]) tests.push([arr(r, len, 0, 100), n]);
    return tests;
  },
};
