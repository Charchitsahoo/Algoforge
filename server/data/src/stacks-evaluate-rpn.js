import { rng, int } from '../lib.js';

const OPS = ['+', '-', '*', '/'];
const apply = (op, a, b) => (op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.trunc(a / b));

export default {
  slug: 'evaluate-rpn',
  title: 'Evaluate Postfix Expression',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['stack', 'math', 'expression'],
  description: `Evaluate an arithmetic expression written in **postfix** (reverse Polish) notation. In postfix, an operator comes after its two operands, so \`["2", "3", "+"]\` means 2 + 3.

\`tokens\` is an array of strings. Each token is either an integer (such as \`"13"\` or \`"-4"\`) or one of the operators \`+\`, \`-\`, \`*\`, \`/\`. Division **truncates toward zero** (so 7 / -2 is -3). The expression is always valid, there is no division by zero, and every intermediate result and the final answer fit in a 32-bit signed integer.`,
  constraints: ['1 <= tokens.length <= 10^4', 'Each token is an operator (+ - * /) or an integer in the range [-200, 200].', 'The expression is valid and evaluates without division by zero or 32-bit overflow.'],
  signature: { name: 'evaluatePostfix', params: [{ name: 'tokens', type: 'string[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [['2', '1', '+', '3', '*']], explanation: '(2 + 1) * 3 = 9.' },
    { args: [['4', '13', '5', '/', '+']], explanation: '4 + (13 / 5) = 4 + 2 = 6.' },
    { args: [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], explanation: 'The value is 22; the division 6 / (-132) truncates to 0.' },
  ],
  hints: [
    'Operands must wait until their operator arrives. A stack holds the waiting operands.',
    'Push each number. When you read an operator, pop two operands, apply the operator, and push the result.',
    'The order matters for - and /: the first popped value is the right operand, the second popped is the left operand. Truncate division toward zero.',
  ],
  approach: `Scan the tokens left to right with a stack of integers. A number is pushed. For an operator, pop \`b\` then \`a\`, compute \`a op b\` (with division truncating toward zero) and push the result. At the end the stack holds a single value: the answer. Each token is handled once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([tokens]) {
    const st = [];
    for (const t of tokens) {
      if (OPS.includes(t)) { const b = st.pop(); const a = st.pop(); st.push(apply(t, a, b)); } else st.push(parseInt(t, 10));
    }
    return st[0] === 0 ? 0 : st[0];
  },
  brute([tokens]) {
    // evaluate recursively from the last token: the last token is the root of the expression tree
    let i = tokens.length - 1;
    const go = () => {
      const t = tokens[i--];
      if (!OPS.includes(t)) return parseInt(t, 10);
      const b = go();
      const a = go();
      return apply(t, a, b);
    };
    const v = go();
    return v === 0 ? 0 : v;
  },
  hidden() {
    const r = rng(3002);
    const tests = [[['5']], [['-7']], [['2', '1', '+', '3', '*']], [['4', '13', '5', '/', '+']], [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], [['7', '-2', '/']], [['-7', '2', '/']], [['-7', '-2', '/']], [['3', '4', '-']], [['0', '3', '/']], [['2', '3', '4', '*', '+']], [['100', '200', '*', '200', '*']]];
    const INT = 2147483647;
    const gen = (ops) => {
      for (;;) {
        // random postfix: build with a counter so the expression stays valid
        const tokens = [];
        const vals = [];
        let need = ops + 1; // operands still to emit
        let depth = 0;
        let okay = true;
        while (need > 0 || depth > 1) {
          const canOp = depth >= 2;
          if (need > 0 && (!canOp || int(r, 0, 1))) { const v = int(r, -20, 20); tokens.push(String(v)); vals.push(v); depth++; need--; } else {
            const op = OPS[int(r, 0, 3)];
            const b = vals.pop();
            const a = vals.pop();
            if (op === '/' && b === 0) { okay = false; break; }
            const v = apply(op, a, b);
            if (Math.abs(v) > INT) { okay = false; break; }
            tokens.push(op); vals.push(v); depth--;
          }
        }
        if (okay && tokens.length === 2 * ops + 1) return tokens;
      }
    };
    for (const ops of [2, 5, 12, 40, 150, 500]) tests.push([gen(ops)]);
    return tests;
  },
};
