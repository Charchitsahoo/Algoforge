import { rng, int, arr } from '../lib.js';

export default {
  slug: 'palindrome-list',
  title: 'Palindrome Linked List',
  topic: 'linked-lists',
  difficulty: 'easy',
  tags: ['linked-list', 'two-pointers', 'palindrome'],
  description: `Given the head of a singly linked list, return \`true\` if the values read the same from head to tail as from tail to head (a palindrome), and \`false\` otherwise.

A list with zero or one node is a palindrome. For a challenge, try to solve it in O(n) time and O(1) extra space.`,
  constraints: ['0 <= number of nodes <= 10^5', '0 <= Node.val <= 9'],
  signature: { name: 'isPalindromeList', params: [{ name: 'head', type: 'ListNode' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 2, 1]], explanation: 'The values read 1, 2, 2, 1 in both directions.' },
    { args: [[1, 2]], explanation: '1, 2 reversed is 2, 1, which is different.' },
    { args: [[7]], explanation: 'A single node is a palindrome.' },
  ],
  hints: [
    'Copying the values into an array and checking it with two pointers works in O(n) extra space.',
    'To avoid extra space, find the middle of the list with a slow pointer and a fast pointer.',
    'Reverse the second half in place, then compare it with the first half node by node.',
  ],
  approach: `Find the middle with slow and fast pointers, reverse the second half of the list, and walk the first half and the reversed second half together, comparing values. If any pair differs the list is not a palindrome. (You can reverse the second half back afterwards to restore the list.) The simpler array-copy approach uses O(n) extra memory.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([head]) {
    // simulate the in-place technique on the array representation
    const n = head.length;
    const half = Math.floor(n / 2);
    const first = head.slice(0, half);
    const second = head.slice(n - half).reverse();
    return first.every((v, i) => v === second[i]);
  },
  brute([head]) { return head.join(',') === [...head].reverse().join(','); },
  hidden() {
    const r = rng(5021);
    const tests = [[[]], [[0]], [[1, 1]], [[1, 2]], [[1, 2, 1]], [[1, 2, 3]], [[1, 2, 2, 1]], [[1, 2, 3, 2, 1]], [[1, 2, 3, 4, 2, 1]], [[9, 9, 9, 9, 9]], [[1, 0, 0, 1, 0]]];
    for (const n of [10, 11, 100, 101, 2000]) {
      const half = arr(r, Math.floor(n / 2), 0, 9);
      const mid = n % 2 ? [int(r, 0, 9)] : [];
      tests.push([[...half, ...mid, ...[...half].reverse()]]);
      const broken = [...half, ...mid, ...[...half].reverse()];
      const p = int(r, 0, n - 1);
      if (n > 1 && p !== (n - 1) - p) broken[p] = (broken[p] + 1) % 10;
      tests.push([broken]);
    }
    tests.push([arr(r, 4000, 0, 9)]);
    return tests;
  },
};
