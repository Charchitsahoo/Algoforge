import { rng, arr } from '../lib.js';

export default {
  slug: 'add-digit-lists',
  title: 'Add Two Digit Lists',
  topic: 'linked-lists',
  difficulty: 'medium',
  tags: ['linked-list', 'math', 'simulation'],
  description: `Two non-negative integers are stored in linked lists. Each node holds a single digit, and the digits are stored in **reverse order**: the head is the ones digit, the next node the tens digit, and so on. So the number 342 is stored as \`2 -> 4 -> 3\`.

Add the two numbers and return the sum in the same format. The numbers have no leading zeros, except the number 0 itself.`,
  constraints: ['1 <= length of each list <= 100', '0 <= Node.val <= 9', 'Neither number has leading zeros unless it is exactly 0.'],
  signature: { name: 'addDigitLists', params: [{ name: 'l1', type: 'ListNode' }, { name: 'l2', type: 'ListNode' }], returns: 'ListNode' },
  compare: 'exact',
  examples: [
    { args: [[2, 4, 3], [5, 6, 4]], explanation: '342 + 465 = 807, stored as 7 -> 0 -> 8.' },
    { args: [[0], [0]], explanation: '0 + 0 = 0.' },
    { args: [[9, 9, 9, 9], [1]], explanation: '9999 + 1 = 10000, stored as 0 -> 0 -> 0 -> 0 -> 1.' },
  ],
  hints: [
    'Because the least significant digit comes first, you can add the way you do on paper: from the start of both lists.',
    'Keep a carry. At every step the new digit is (digit1 + digit2 + carry) % 10 and the new carry is the integer division by 10.',
    'Keep going while either list has digits left or the carry is non-zero, so a final carry creates one more node.',
  ],
  approach: `Walk both lists together with a running carry. At each step add the current digits (zero for a list that has ended) and the carry, output sum % 10 as a new node and carry = floor(sum / 10). Continue until both lists are exhausted and the carry is zero. The numbers are never converted to integers, so the length is not limited by the integer type.`,
  timeComplexity: 'O(max(m, n))',
  spaceComplexity: 'O(max(m, n))',
  solve([l1, l2]) {
    const out = [];
    let carry = 0;
    for (let i = 0; i < Math.max(l1.length, l2.length) || carry; i++) {
      const s = (l1[i] || 0) + (l2[i] || 0) + carry;
      out.push(s % 10);
      carry = Math.floor(s / 10);
    }
    return out;
  },
  brute([l1, l2]) {
    const big = (d) => BigInt([...d].reverse().join(''));
    const sum = (big(l1) + big(l2)).toString();
    return [...sum].reverse().map(Number);
  },
  hidden() {
    const r = rng(2603);
    const num = (n) => { const d = arr(r, n, 0, 9); if (n > 1 && d[n - 1] === 0) d[n - 1] = 1; return d; };
    const tests = [[[2, 4, 3], [5, 6, 4]], [[0], [0]], [[9, 9, 9, 9], [1]], [[1], [9, 9, 9]], [[5], [5]], [[0], [7, 3]], [[9], [9]], [[1, 0, 1], [9, 9]], [[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], [[1], [1]]];
    for (const [a, b] of [[5, 5], [10, 3], [3, 10], [40, 40], [100, 100], [100, 1], [100, 99]]) tests.push([num(a), num(b)]);
    tests.push([new Array(100).fill(9), [1]], [new Array(100).fill(9), new Array(100).fill(9)]);
    return tests;
  },
};
