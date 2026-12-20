import { rng, int, str } from '../lib.js';

const PAIRS = { ')': '(', ']': '[', '}': '{' };

export default {
  slug: 'valid-brackets',
  title: 'Valid Brackets',
  topic: 'stacks-queues',
  difficulty: 'easy',
  tags: ['stack', 'string'],
  description: `Given a string \`s\` made only of the characters \`(\`, \`)\`, \`[\`, \`]\`, \`{\` and \`}\`, return \`true\` if the brackets are valid.

A string is valid when:

1. every opening bracket is closed by a bracket of the same type, and
2. brackets are closed in the correct order, so the most recently opened one is closed first.

An empty string is valid.`,
  constraints: ['0 <= s.length <= 10^4', 's consists only of ()[]{}'],
  signature: { name: 'isValidBrackets', params: [{ name: 's', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['()[]{}'], explanation: 'Each bracket is closed immediately by its partner.' },
    { args: ['([{}])'], explanation: 'Brackets nest correctly: the innermost pair closes first.' },
    { args: ['(]'], explanation: 'The closing bracket does not match the open one.' },
    { args: ['([)]'], explanation: 'The pairs overlap instead of nesting, so the string is invalid.' },
  ],
  hints: [
    'The bracket you must close next is always the most recent one you opened. What data structure behaves like that?',
    'Push opening brackets onto a stack. On a closing bracket, look at the top of the stack.',
    'Remember the edge cases: a closing bracket with an empty stack, and leftover openers at the end.',
  ],
  approach: `Scan left to right with a stack. Push every opening bracket. For a closing bracket, the stack must be non-empty and its top must be the matching opener; pop it, otherwise return false. After the scan the stack must be empty, or some bracket was never closed. Every character is handled once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([s]) {
    const stack = [];
    for (const c of s) {
      if (c in PAIRS) { if (stack.pop() !== PAIRS[c]) return false; }
      else stack.push(c);
    }
    return stack.length === 0;
  },
  brute([s]) {
    // repeatedly delete adjacent matching pairs
    let prev;
    let cur = s;
    do { prev = cur; cur = cur.replace('()', '').replace('[]', '').replace('{}', ''); } while (cur !== prev);
    return cur.length === 0;
  },
  hidden() {
    const r = rng(1313);
    const tests = [
      [''], ['('], [')'], ['()'], [')('], ['(('], ['))'], ['[{()}]'], ['{[}]'], ['((()))'], ['(()'], ['())'], ['{}[]()'], ['{[(])}'], ['[(])'], ['((((((()))))))'],
    ];
    for (const n of [8, 30, 200]) tests.push([str(r, n, '()[]{}')]);
    const valid = (n) => { // random valid string with n pairs
      let out = '';
      const stack = [];
      let opens = 0;
      while (opens < n || stack.length) {
        if (opens < n && (!stack.length || int(r, 0, 1))) { const o = '([{'[int(r, 0, 2)]; stack.push(o); out += o; opens++; }
        else { const o = stack.pop(); out += o === '(' ? ')' : o === '[' ? ']' : '}'; }
      }
      return out;
    };
    for (const n of [4, 25, 150, 2500]) tests.push([valid(n)]);
    tests.push(['(' .repeat(5000) + ')'.repeat(5000)], ['('.repeat(5000) + ')'.repeat(4999) + ']']);
    return tests;
  },
};
