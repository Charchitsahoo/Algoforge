import { rng, int } from '../lib.js';

export default {
  slug: 'delete-duplicates-sorted',
  title: 'Remove Duplicates from a Sorted List',
  topic: 'linked-lists',
  difficulty: 'easy',
  tags: ['linked-list', 'two-pointers'],
  description: `Given the head of a **sorted** singly linked list, delete nodes so that every value appears **only once**, keeping the first node of each value. Return the resulting list (still sorted).`,
  constraints: ['0 <= number of nodes <= 300', '-100 <= Node.val <= 100', 'The list is sorted in non-decreasing order'],
  signature: { name: 'deleteDuplicates', params: [{ name: 'head', type: 'ListNode' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 1, 2]], explanation: 'The second 1 is removed, leaving 1 -> 2.' },
    { args: [[1, 1, 2, 3, 3]], explanation: 'Duplicates of 1 and 3 are removed: 1 -> 2 -> 3.' },
    { args: [[]], explanation: 'An empty list stays empty.' },
  ],
  hints: [
    'Because the list is sorted, equal values are adjacent.',
    'Compare each node with the next one.',
    'If they are equal, skip the next node by changing the link; otherwise advance.',
  ],
  approach: `Walk with a pointer cur. While cur and cur.next exist: if cur.next.val equals cur.val, set cur.next = cur.next.next (dropping the duplicate) and stay on cur; otherwise move cur forward. The first node of each run is kept, and the list is modified in place.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head]) {
    const out = [];
    for (const v of head) if (!out.length || out[out.length - 1] !== v) out.push(v);
    return out;
  },
  brute([head]) { return [...new Set(head)]; },
  hidden() {
    const r = rng(7601);
    const tests = [[[1, 1, 2]], [[1, 1, 2, 3, 3]], [[]], [[5]], [[2, 2, 2, 2]], [[1, 2, 3]], [[-100, -100, 100, 100]], [[0, 0, 1, 1, 1, 2]]];
    for (const [n, hi] of [[10, 5], [50, 20], [300, 100], [300, 3], [300, 100]]) tests.push([Array.from({ length: n }, () => int(r, -hi, hi)).sort((a, b) => a - b)]);
    return tests;
  },
};
