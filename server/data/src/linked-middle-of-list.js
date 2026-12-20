import { rng, arr } from '../lib.js';

export default {
  slug: 'middle-of-list',
  title: 'Middle of the List',
  topic: 'linked-lists',
  difficulty: 'easy',
  tags: ['linked-list', 'fast-slow-pointers'],
  description: `Given the head of a singly linked list, return the **middle node**. The answer is the middle node together with everything after it (the tail of the list from that node).

If the list has two middle nodes (an even length), return the **second** one.`,
  constraints: ['1 <= length of the list <= 100', '1 <= Node.val <= 100'],
  signature: { name: 'middleOfList', params: [{ name: 'head', type: 'ListNode' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5]], explanation: 'The middle node is 3, and the list from there is 3 -> 4 -> 5.' },
    { args: [[1, 2, 3, 4, 5, 6]], explanation: 'Two middle nodes (3 and 4): return the second, giving 4 -> 5 -> 6.' },
    { args: [[7]], explanation: 'A single node is its own middle.' },
  ],
  hints: [
    'You could count the nodes first and walk to the middle on a second pass. Can you do it in one pass?',
    'Use two pointers that start at the head: slow moves one step at a time, fast moves two.',
    'When fast reaches the end, slow is at the middle. Check the loop condition so the second middle is picked for even lengths.',
  ],
  approach: `Run a slow and a fast pointer from the head. In each iteration slow advances one node and fast advances two, continuing while fast and fast.next exist. When the loop stops, slow is at the middle (the second middle if the length is even). Return slow; the nodes after it are already attached.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head]) {
    let slow = 0;
    let fast = 0;
    while (fast < head.length && fast + 1 < head.length) { slow++; fast += 2; }
    return head.slice(slow);
  },
  brute([head]) { return head.slice(Math.floor(head.length / 2)); },
  hidden() {
    const r = rng(2601);
    const tests = [[[1]], [[1, 2]], [[1, 2, 3]], [[1, 2, 3, 4]], [[1, 2, 3, 4, 5]], [[1, 2, 3, 4, 5, 6]], [[5, 5, 5, 5]], [[100, 1]], [[9, 8, 7, 6, 5, 4, 3]]];
    for (const n of [10, 11, 50, 99, 100]) tests.push([arr(r, n, 1, 100)]);
    return tests;
  },
};
