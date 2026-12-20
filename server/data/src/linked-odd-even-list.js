import { rng, arr } from '../lib.js';

export default {
  slug: 'odd-even-list',
  title: 'Odd Positions Then Even Positions',
  topic: 'linked-lists',
  difficulty: 'medium',
  tags: ['linked-list', 'two-pointers'],
  description: `Given the head of a singly linked list, group all nodes at **odd positions** (1st, 3rd, 5th, ...) together, followed by all nodes at **even positions** (2nd, 4th, ...). The relative order inside each group must stay the same. Return the reordered list. Aim for \`O(1)\` extra space and \`O(n)\` time.`,
  constraints: ['0 <= number of nodes <= 10000', '-10^6 <= Node.val <= 10^6'],
  signature: { name: 'oddEvenList', params: [{ name: 'head', type: 'ListNode' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5]], explanation: 'Odd positions hold 1, 3, 5 and even positions hold 2, 4: 1 -> 3 -> 5 -> 2 -> 4.' },
    { args: [[2, 1, 3, 5, 6, 4, 7]], explanation: 'Positions 1,3,5,7 give 2, 3, 6, 7; positions 2,4,6 give 1, 5, 4.' },
    { args: [[]], explanation: 'An empty list stays empty.' },
  ],
  hints: [
    'Keep two chains: one for odd positions and one for even positions.',
    'Walk once, linking odd.next = odd.next.next and even.next = even.next.next.',
    'Remember the head of the even chain and attach it after the last odd node.',
  ],
  approach: `Let odd = head and even = head.next, keeping evenHead = even. While even and even.next exist: odd.next = even.next, odd = odd.next, even.next = odd.next, even = even.next. Finally odd.next = evenHead. The nodes are relinked in place with a single pass.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head]) {
    return [...head.filter((_, i) => i % 2 === 0), ...head.filter((_, i) => i % 2 === 1)];
  },
  brute([head]) {
    const odd = []; const even = [];
    head.forEach((v, i) => ((i + 1) % 2 ? odd : even).push(v));
    return odd.concat(even);
  },
  hidden() {
    const r = rng(7602);
    const tests = [[[1, 2, 3, 4, 5]], [[2, 1, 3, 5, 6, 4, 7]], [[]], [[1]], [[1, 2]], [[1, 2, 3]], [[1, 2, 3, 4]], [[5, 5, 5, 5, 5, 5]]];
    for (const n of [10, 11, 100, 1001, 3000]) tests.push([arr(r, n, -1000000, 1000000)]);
    return tests;
  },
};
