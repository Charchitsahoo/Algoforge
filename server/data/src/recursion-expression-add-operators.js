import { rng, int } from '../lib.js';

export default {
  slug: 'expression-add-operators',
  title: 'Insert Operators to Reach a Target',
  topic: 'recursion-backtracking',
  difficulty: 'hard',
  tags: ['backtracking', 'math', 'strings'],
  description: `Given a string \`num\` of digits and an integer \`target\`, insert the binary operators \`+\`, \`-\` or \`*\` **between some of the digits** (you may also insert nothing, which joins digits into a longer number) so that the resulting expression evaluates to \`target\`. Return **all** such expressions.

Standard precedence applies: \`*\` binds tighter than \`+\` and \`-\`. Operands must **not have leading zeros**, so \`"05"\` is not a valid operand (but \`"0"\` is). Return the expressions sorted in **ascending string order**.`,
  constraints: ['1 <= num.length <= 8', 'num consists of digits only', '-1000 <= target <= 100000000'],
  signature: { name: 'addOperators', params: [{ name: 'num', type: 'string' }, { name: 'target', type: 'int' }], returns: 'string[]' },
  compare: 'exact',
  examples: [
    { args: ['123', 6], explanation: '"1+2+3" and "1*2*3" both equal 6.' },
    { args: ['232', 8], explanation: '"2*3+2" and "2+3*2" both equal 8.' },
    { args: ['105', 5], explanation: '"1*0+5" and "10-5" equal 5; "1*05" is invalid because of the leading zero.' },
  ],
  hints: [
    'At each step choose the next operand (one or more digits) and the operator that precedes it.',
    'Track the value so far and the value of the last multiplied term, so that "a + b * c" can undo b when it meets the *.',
    'When the new operator is *, the new total is total - last + last * operand, and the new "last" is last * operand.',
  ],
  approach: `Backtracking over the position, the running total and the last term. For each operand num[i..j] (skipping those with a leading zero), if it is the first operand start with total = last = value. Otherwise branch: '+' gives total + v with last = v; '-' gives total - v with last = -v; '*' gives total - last + last * v with last = last * v. When all digits are consumed and total == target, record the expression string. All values stay below 10^8 because the operands together have at most 8 digits. Sort the results.`,
  timeComplexity: 'O(4^n)',
  spaceComplexity: 'O(n) recursion depth',
  solve([num, target]) {
    const out = [];
    const go = (i, expr, total, last) => {
      if (i === num.length) { if (total === target) out.push(expr); return; }
      for (let j = i; j < num.length; j++) {
        if (j > i && num[i] === '0') break;
        const piece = num.slice(i, j + 1);
        const v = Number(piece);
        if (i === 0) go(j + 1, piece, v, v);
        else {
          go(j + 1, `${expr}+${piece}`, total + v, v);
          go(j + 1, `${expr}-${piece}`, total - v, -v);
          go(j + 1, `${expr}*${piece}`, total - last + last * v, last * v);
        }
      }
    };
    go(0, '', 0, 0);
    return out.sort();
  },
  brute([num, target]) {
    const n = num.length;
    const out = [];
    const total = 4 ** (n - 1);
    for (let code = 0; code < total; code++) {
      // choice per gap: 0 join, 1 plus, 2 minus, 3 times
      const tokens = [num[0]];
      let c = code;
      for (let g = 1; g < n; g++) {
        const ch = c % 4;
        c = Math.floor(c / 4);
        if (ch === 0) tokens[tokens.length - 1] += num[g];
        else { tokens.push('+-*'[ch - 1]); tokens.push(num[g]); }
      }
      const nums = tokens.filter((_, i) => i % 2 === 0);
      if (nums.some((t) => t.length > 1 && t[0] === '0')) continue;
      const ops = tokens.filter((_, i) => i % 2 === 1);
      // evaluate with precedence
      const terms = [];
      let sign = 1;
      let cur = Number(nums[0]);
      for (let k = 0; k < ops.length; k++) {
        const v = Number(nums[k + 1]);
        if (ops[k] === '*') cur *= v;
        else { terms.push(sign * cur); sign = ops[k] === '+' ? 1 : -1; cur = v; }
      }
      terms.push(sign * cur);
      if (terms.reduce((a, b) => a + b, 0) === target) out.push(tokens.join(''));
    }
    return out.sort();
  },
  hidden() {
    const r = rng(6407);
    const tests = [['123', 6], ['232', 8], ['105', 5], ['00', 0], ['3456237490', 9191], ['1', 1], ['1', 2], ['12', 3], ['12', 12], ['999', 81], ['000', 0], ['123456', 100], ['12345678', 12345678], ['12345678', 0], ['99999999', 81], ['00000', 0], ['1234567', 1000]];
    for (let i = 0; i < 6; i++) {
      const n = int(r, 3, 8);
      tests.push([Array.from({ length: n }, () => String(int(r, 0, 9))).join('').replace(/^$/, '1'), int(r, -50, 200)]);
    }
    return tests.filter((t) => t[0].length <= 8);
  },
};
