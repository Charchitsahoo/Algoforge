import { rng, int, str } from '../lib.js';

export default {
  slug: 'remove-adjacent-duplicates',
  title: 'Cancel Adjacent Pairs',
  topic: 'stacks-queues',
  difficulty: 'easy',
  tags: ['stack', 'string'],
  description: `You are given a string \`s\` of lowercase letters. A **cancel step** picks two **neighbouring equal** letters and deletes both of them. Repeat cancel steps until no two neighbouring letters are equal, and return the final string.

It can be shown that the final string does not depend on the order in which you cancel pairs. The final string may be empty.`,
  constraints: ['0 <= s.length <= 10^5', 's contains only lowercase English letters'],
  signature: { name: 'cancelAdjacent', params: [{ name: 's', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['abbaca'], explanation: 'Cancel "bb" to get "aaca", then cancel "aa" to get "ca".' },
    { args: ['azxxzy'], explanation: 'Cancel "xx", then "zz" is exposed and cancelled, leaving "ay".' },
    { args: ['aa'], explanation: 'Everything cancels, so the result is empty.' },
  ],
  hints: [
    'After cancelling a pair, the letters on both sides become neighbours. That is the part that makes repeated scanning slow.',
    'Process the letters left to right and keep the letters that are still alive on a stack.',
    'If the next letter equals the top of the stack, pop the stack; otherwise push the letter.',
  ],
  approach: `Use a stack of the kept characters. For each character c: if the stack is non-empty and its top equals c, pop it (the pair cancels); otherwise push c. The top of the stack is always the most recent surviving letter, which is the one that would become adjacent to c. At the end, the stack contents joined together are the answer.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([s]) {
    const st = [];
    for (const c of s) { if (st.length && st[st.length - 1] === c) st.pop(); else st.push(c); }
    return st.join('');
  },
  brute([s]) {
    let cur = s;
    for (;;) {
      let found = -1;
      for (let i = 0; i + 1 < cur.length; i++) if (cur[i] === cur[i + 1]) { found = i; break; }
      if (found < 0) return cur;
      cur = cur.slice(0, found) + cur.slice(found + 2);
    }
  },
  hidden() {
    const r = rng(5031);
    const tests = [[''], ['a'], ['aa'], ['ab'], ['aab'], ['baa'], ['abba'], ['abbaca'], ['azxxzy'], ['aaa'], ['aaaa'], ['abcddcba'], ['abcdedcba'.slice(0, 5)]];
    for (const [n, al] of [[20, 'ab'], [100, 'abc'], [600, 'ab'], [2000, 'abcd'], [3000, 'a'], [3000, 'ab']]) tests.push([str(r, n, al)]);
    // deeply nested cancel: x1 x2 ... xk xk ... x2 x1
    const half = str(r, 1000, 'abcdefghijklmnopqrstuvwxyz');
    const nested = [...half].map((c, i, a) => (i > 0 && c === a[i - 1] ? (c === 'z' ? 'y' : 'z') : c)).join('');
    tests.push([nested + [...nested].reverse().join('')]);
    return tests;
  },
};
