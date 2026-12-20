import { rng, int, str } from '../lib.js';

export default {
  slug: 'expand-repeat-pattern',
  title: 'Expand a Repeat Pattern',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'stack', 'recursion'],
  description: `A compressed string uses the form \`k[text]\`, which means "write \`text\` exactly \`k\` times". Patterns can be nested, for example \`2[a3[b]]\` expands to \`abbbabbb\`.

Given a valid compressed string \`s\`, return its fully expanded form. The input contains only lowercase letters, digits and square brackets. Digits appear only as repeat counts, and every count is directly followed by \`[\`.`,
  constraints: ['1 <= s.length <= 300', '1 <= k <= 300', 'The expanded string has at most 10^5 characters.', 's is a valid compressed string.'],
  signature: { name: 'expandPattern', params: [{ name: 's', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['3[a]2[bc]'], explanation: '"a" three times followed by "bc" twice.' },
    { args: ['3[a2[c]]'], explanation: 'The inner 2[c] gives "cc", so each of the three copies is "acc".' },
    { args: ['ab2[x]y'], explanation: 'Plain letters are copied as they are.' },
  ],
  hints: [
    'Brackets nest, so the most recently opened bracket is always the first to close. Think stack.',
    'When you see "[", remember the text built so far and the repeat count that came just before it.',
    'When you see "]", repeat the current text k times and append it to the text you saved before the matching "[".',
  ],
  approach: `Scan the string while keeping a stack of (previous text, repeat count) pairs. Digits accumulate into the current number. On "[" push the text built so far with the number and start a fresh text. On "]" pop the pair and set the current text to previous + current repeated count times. Letters are appended to the current text. A recursive descent parser works equally well.`,
  timeComplexity: 'O(length of the output)',
  spaceComplexity: 'O(length of the output)',
  solve([s]) {
    const stack = [];
    let cur = '';
    let num = 0;
    for (const c of s) {
      if (c >= '0' && c <= '9') num = num * 10 + (c.charCodeAt(0) - 48);
      else if (c === '[') { stack.push([cur, num]); cur = ''; num = 0; }
      else if (c === ']') { const [prev, k] = stack.pop(); cur = prev + cur.repeat(k); }
      else cur += c;
    }
    return cur;
  },
  brute([s]) {
    // recursive descent parser
    let i = 0;
    const parse = () => {
      let out = '';
      while (i < s.length && s[i] !== ']') {
        if (s[i] >= '0' && s[i] <= '9') {
          let k = 0;
          while (s[i] >= '0' && s[i] <= '9') k = k * 10 + (s.charCodeAt(i++) - 48);
          i++; // [
          const inner = parse();
          i++; // ]
          out += inner.repeat(k);
        } else out += s[i++];
      }
      return out;
    };
    return parse();
  },
  hidden() {
    const r = rng(2204);
    const tests = [['a'], ['abc'], ['1[a]'], ['2[a]'], ['3[a]2[bc]'], ['3[a2[c]]'], ['ab2[x]y'], ['2[2[2[2[a]]]]'], ['10[ab]'], ['2[a]2[b]2[c]'], ['x2[y3[z]]w'], ['100[a]'], ['2[abc]3[cd]ef']];
    const build = (depth) => {
      let out = '';
      const parts = int(r, 1, 3);
      for (let p = 0; p < parts; p++) {
        if (depth > 0 && int(r, 0, 1)) out += `${int(r, 1, 4)}[${build(depth - 1)}]`;
        else out += str(r, int(r, 1, 3), 'abcxyz');
      }
      return out;
    };
    for (let i = 0; i < 6; i++) tests.push([build(1 + (i % 3))]);
    tests.push(['300[a]'], ['9[9[9[ab]]]'], ['20[20[ab]]']);
    for (const t of tests) if (t[0].length > 300) throw new Error('pattern too long');
    return tests;
  },
};
