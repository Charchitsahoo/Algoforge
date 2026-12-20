import { rng, int, arr } from '../lib.js';

export default {
  slug: 'rotate-list-right',
  title: 'Rotate a List to the Right',
  topic: 'linked-lists',
  difficulty: 'medium',
  tags: ['linked-list', 'two-pointers'],
  description: `Given the head of a singly linked list and a non-negative integer \`k\`, rotate the list to the **right** by \`k\` places and return the new head.

Rotating right by one place moves the last node to the front. For example, rotating \`1 -> 2 -> 3 -> 4 -> 5\` right by 2 gives \`4 -> 5 -> 1 -> 2 -> 3\`. Note that \`k\` can be much larger than the length of the list.`,
  constraints: ['0 <= number of nodes <= 500', '-100 <= Node.val <= 100', '0 <= k <= 2 * 10^9'],
  signature: { name: 'rotateRight', params: [{ name: 'head', type: 'ListNode' }, { name: 'k', type: 'int' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5], 2], explanation: 'The last two nodes move to the front: 4, 5, 1, 2, 3.' },
    { args: [[0, 1, 2], 4], explanation: 'Rotating by 4 on a list of length 3 is the same as rotating by 1: 2, 0, 1.' },
    { args: [[], 3], explanation: 'An empty list stays empty.' },
  ],
  hints: [
    'Rotating by the list length returns the original list. How does that help with a very large k?',
    'Compute the length n and use k mod n. If it is zero, nothing changes.',
    'The new tail is the node at position n - k - 1; the node after it becomes the new head, and the old tail links to the old head.',
  ],
  approach: `Walk the list once to find its length n and the last node. Let k = k mod n; if it is zero return the list unchanged. Link the last node to the head to form a ring, then find the new tail, which sits n - k - 1 steps from the old head. The node after the new tail is the new head; cut the ring by setting the new tail's next to null.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head, k]) {
    const n = head.length;
    if (!n) return [];
    const s = k % n;
    if (!s) return [...head];
    return [...head.slice(n - s), ...head.slice(0, n - s)];
  },
  brute([head, k]) {
    // rotate one step at a time, but only up to the number of distinct rotations
    const n = head.length;
    if (!n) return [];
    const steps = k % n;
    let a = [...head];
    for (let i = 0; i < steps; i++) a = [a[a.length - 1], ...a.slice(0, a.length - 1)];
    return a;
  },
  hidden() {
    const r = rng(5023);
    const tests = [[[], 0], [[], 5], [[7], 0], [[7], 9], [[1, 2], 1], [[1, 2], 2], [[1, 2], 3], [[1, 2, 3, 4, 5], 0], [[1, 2, 3, 4, 5], 5], [[1, 2, 3, 4, 5], 2], [[0, 1, 2], 4], [[1, 2, 3], 2000000000], [[-100, 100, 0], 2147483646]];
    for (const n of [8, 50, 200, 500]) { tests.push([arr(r, n, -100, 100), int(r, 0, n * 3)]); tests.push([arr(r, n, -100, 100), int(r, 0, 2000000000)]); }
    return tests;
  },
};
