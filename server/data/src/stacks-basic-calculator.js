import { rng, int } from '../lib.js';

export default {
  slug: 'basic-calculator',
  title: 'Basic Calculator',
  topic: 'stacks-queues',
  difficulty: 'hard',
  tags: ['stack', 'string', 'parsing', 'math'],
  description: `Evaluate an arithmetic expression given as a string \`s\` and return its integer value. The expression contains non-negative integers, the operators \`+\` and \`-\`, parentheses \`(\` and \`)\`, and spaces. The minus sign may also be **unary** (as in \`-(2+3)\` or \`(-4)\`). You may not use \`eval\`. Every intermediate result fits in a 32-bit signed integer.`,
  constraints: ['1 <= s.length <= 3000', 's contains digits, +, -, (, ) and spaces', 'The expression is always valid', 'A + never appears as a unary operator'],
  signature: { name: 'calculate', params: [{ name: 's', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['1 + 1'], explanation: '1 + 1 = 2.' },
    { args: [' 2-1 + 2 '], explanation: '2 - 1 + 2 = 3; spaces are ignored.' },
    { args: ['(1+(4+5+2)-3)+(6+8)'], explanation: '(1 + 11 - 3) + 14 = 23.' },
  ],
  hints: [
    'Only + and - exist, so the whole difficulty is how parentheses flip signs.',
    'Keep a running result and the current sign. On "(" push the result and sign on a stack, and restart.',
    'On ")" combine: result = popped result + popped sign * current result.',
  ],
  approach: `Scan once with result, sign (+1 or -1) and number. Digits build number. On + or - add sign * number to result and set the new sign. On '(' push result and sign onto a stack and reset result = 0, sign = 1. On ')' add sign * number to result, then result = result * popped sign + popped result. After the scan add the final number. A unary minus works because the number before it is 0.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([s]) {
    const st = [];
    let res = 0; let num = 0; let sign = 1;
    for (const c of s) {
      if (c >= '0' && c <= '9') num = num * 10 + (c.charCodeAt(0) - 48);
      else if (c === '+' || c === '-') { res += sign * num; num = 0; sign = c === '+' ? 1 : -1; }
      else if (c === '(') { st.push(res, sign); res = 0; sign = 1; num = 0; }
      else if (c === ')') { res += sign * num; num = 0; const sg = st.pop(); const prev = st.pop(); res = prev + sg * res; sign = 1; }
    }
    return res + sign * num;
  },
  brute([s]) {
    // recursive-descent parser (independent of the stack method)
    const t = s.replace(/ /g, '');
    let i = 0;
    const expr = () => { let v = term(); while (i < t.length && (t[i] === '+' || t[i] === '-')) { const op = t[i++]; const w = term(); v = op === '+' ? v + w : v - w; } return v; };
    const term = () => {
      if (t[i] === '-') { i++; return -term(); }
      if (t[i] === '(') { i++; const v = expr(); i++; return v; }
      let v = 0;
      while (i < t.length && t[i] >= '0' && t[i] <= '9') v = v * 10 + (t.charCodeAt(i++) - 48);
      return v;
    };
    return expr();
  },
  hidden() {
    const r = rng(7504);
    const gen = (depth, terms) => {
      let out = '';
      for (let k = 0; k < terms; k++) {
        if (k > 0) out += r() < 0.5 ? ' + ' : ' - ';
        else if (r() < 0.2) out += '-';
        if (depth > 0 && r() < 0.4) out += '(' + gen(depth - 1, int(r, 1, 4)) + ')';
        else out += String(int(r, 0, 99));
      }
      return out;
    };
    const tests = [['1 + 1'], [' 2-1 + 2 '], ['(1+(4+5+2)-3)+(6+8)'], ['0'], ['-(2+3)'], ['(-4)'], ['10-(2-(3-(4-5)))'], ['2147483647'], ['1-(     -2)'], ['((((7))))'], ['-(-(-1))']];
    for (const [d, t] of [[1, 3], [2, 5], [3, 8], [4, 10], [5, 12], [3, 40]]) tests.push([gen(d, t)]);
    return tests;
  },
};
