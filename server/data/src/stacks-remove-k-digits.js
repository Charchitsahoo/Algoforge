import { rng, int, str } from '../lib.js';

export default {
  slug: 'remove-k-digits',
  title: 'Remove K Digits',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['monotonic-stack', 'greedy', 'string'],
  description: `Given a non-negative integer \`num\` as a string and an integer \`k\`, remove exactly \`k\` digits so that the remaining number is as **small** as possible. Return it as a string without leading zeros; if nothing is left, return \`"0"\`.`,
  constraints: ['1 <= num.length <= 5000', '0 <= k <= num.length', 'num contains only digits and has no leading zero unless it is "0"'],
  signature: { name: 'removeKdigits', params: [{ name: 'num', type: 'string' }, { name: 'k', type: 'int' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['1432219', 3], explanation: 'Remove 4, 3 and 2 to get 1219.' },
    { args: ['10200', 1], explanation: 'Remove the leading 1 to get 0200, which becomes 200.' },
    { args: ['10', 2], explanation: 'Removing everything leaves 0.' },
  ],
  hints: [
    'Removing a digit that is larger than the digit after it makes the number smaller.',
    'Scan left to right with a stack; while the top is larger than the current digit and you still can remove, pop.',
    'After the scan, remove leftover digits from the end, then strip leading zeros.',
  ],
  approach: `Greedy with a monotonic stack. For each digit, while k > 0 and the stack top is greater than the digit, pop it and decrement k. Push the digit. If k remains, drop that many digits from the end (the stack is non-decreasing). Strip leading zeros and return "0" if the result is empty.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([num, k]) {
    const st = [];
    for (const c of num) {
      while (k > 0 && st.length && st[st.length - 1] > c) { st.pop(); k--; }
      st.push(c);
    }
    while (k-- > 0) st.pop();
    const s = st.join('').replace(/^0+/, '');
    return s === '' ? '0' : s;
  },
  brute([num, k]) {
    const n = num.length;
    const keep = n - k;
    let out = '';
    let start = 0;
    for (let t = 0; t < keep; t++) {
      const end = n - (keep - t);
      let bi = start;
      for (let i = start; i <= end; i++) if (num[i] < num[bi]) bi = i;
      out += num[bi];
      start = bi + 1;
    }
    const s = out.replace(/^0+/, '');
    return s === '' ? '0' : s;
  },
  hidden() {
    const r = rng(7502);
    const num = (n, al) => (n === 1 ? str(r, 1, al) : String(int(r, 1, 9)) + str(r, n - 1, al));
    const tests = [['1432219', 3], ['10200', 1], ['10', 2], ['9', 1], ['9', 0], ['112', 1], ['1234567890', 9], ['100', 1], ['5337', 2], ['10001', 4]];
    for (const [n, k, al] of [[10, 3, '0123456789'], [30, 10, '01'], [60, 30, '0123456789'], [500, 100, '0123456789'], [2000, 1000, '0123'], [5000, 2500, '0123456789'], [5000, 4990, '0123456789'], [5000, 1, '0123456789']]) tests.push([num(n, al), k]);
    return tests;
  },
};
