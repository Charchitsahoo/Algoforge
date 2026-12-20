import { rng, arr } from '../lib.js';

export default {
  slug: 'swap-pairs',
  title: 'Swap Nodes in Pairs',
  topic: 'linked-lists',
  difficulty: 'medium',
  tags: ['linked-list', 'pointers'],
  description: `Given the head of a linked list, swap every two **adjacent nodes** and return the new head. Swap the **nodes themselves**, not just their values. If the length is odd, the last node stays where it is.`,
  constraints: ['0 <= number of nodes <= 2000', '0 <= Node.val <= 100'],
  signature: { name: 'swapPairs', params: [{ name: 'head', type: 'ListNode' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4]], explanation: 'Pairs (1,2) and (3,4) swap: 2 -> 1 -> 4 -> 3.' },
    { args: [[1, 2, 3]], explanation: 'Only the first pair swaps; 3 is left alone: 2 -> 1 -> 3.' },
    { args: [[]], explanation: 'An empty list stays empty.' },
  ],
  hints: [
    'A dummy node before the head removes special cases for the first pair.',
    'For each pair, rewire prev -> second -> first -> next.',
    'After a swap, move prev to the first node (now second in the pair).',
  ],
  approach: `Use a dummy node pointing to head and a pointer prev = dummy. While prev.next and prev.next.next exist, let a = prev.next and b = a.next. Set a.next = b.next, b.next = a, prev.next = b, then prev = a. The dummy's next is the new head. Each node is touched a constant number of times.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head]) {
    const a = [...head];
    for (let i = 0; i + 1 < a.length; i += 2) [a[i], a[i + 1]] = [a[i + 1], a[i]];
    return a;
  },
  brute([head]) {
    const out = [];
    for (let i = 0; i < head.length; i += 2) { if (i + 1 < head.length) out.push(head[i + 1]); out.push(head[i]); }
    return out;
  },
  hidden() {
    const r = rng(7603);
    const tests = [[[1, 2, 3, 4]], [[1, 2, 3]], [[]], [[1]], [[1, 2]], [[1, 2, 3, 4, 5]], [[7, 7, 7, 7]], [[0, 100]]];
    for (const n of [10, 11, 100, 999, 2000]) tests.push([arr(r, n, 0, 100)]);
    return tests;
  },
};
