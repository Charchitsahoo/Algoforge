import { rng, int, str } from '../lib.js';

export default {
  slug: 'decode-nested-string',
  title: 'Decode Repeated Groups',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['stack', 'string', 'recursion', 'parsing'],
  description: `An encoded string uses the rule \`k[text]\`, which means the \`text\` inside the brackets is repeated exactly \`k\` times. Groups can be nested, and plain letters can appear between groups.

Given a valid encoded string \`s\`, return the decoded string. You may assume the input is well-formed, with no extra spaces, every repeat count \`k\` is a positive integer written with digits, and digits only ever appear as repeat counts (never inside \`text\`).`,
  constraints: ['1 <= s.length <= 300', 's contains lowercase letters, digits, "[" and "]"', 'Every repeat count is between 1 and 300', 'The decoded string has at most 5000 characters'],
  signature: { name: 'decodeString', params: [{ name: 's', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['3[a]2[bc]'], explanation: '"a" three times followed by "bc" twice.' },
    { args: ['3[a2[c]]'], explanation: 'The inner group gives "cc", so the outer text is "acc", repeated 3 times.' },
    { args: ['2[abc]3[cd]ef'], explanation: 'Two groups followed by the plain letters "ef".' },
  ],
  hints: [
    'When you see "]", you need the text of the group that just closed and the number that came before its "[".',
    'Use two stacks (or one stack of pairs): one for the strings built so far and one for repeat counts.',
    'On "[", push the current string and the count and start fresh. On "]", pop them and append the current string repeated count times to the popped string.',
  ],
  approach: `Scan left to right keeping the current string being built and the current number being read. On a digit, extend the number. On "[", push (current string, number) onto a stack and reset both. On a letter, append it to the current string. On "]", pop (previous string, k) and set the current string to previous + current repeated k times. When the scan ends, the current string is the answer. A recursive-descent parser is an equivalent solution.`,
  timeComplexity: 'O(output length)',
  spaceComplexity: 'O(output length)',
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
    // recursive descent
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
    const r = rng(5032);
    const tests = [['a'], ['abc'], ['1[a]'], ['3[a]'], ['3[a]2[bc]'], ['3[a2[c]]'], ['2[abc]3[cd]ef'], ['10[a]'], ['2[2[2[a]]]'], ['a2[b]c'], ['100[z]'], ['2[ab3[c]]d'], ['3[]'.replace('[]', '[x]')], ['12[ab]3[c]']];
    // random well-formed expressions with bounded decoded size
    const gen = (depth, budget) => {
      let out = '';
      let len = 0;
      const parts = int(r, 1, 3);
      for (let p = 0; p < parts; p++) {
        if (depth > 0 && r() < 0.6) {
          const k = int(r, 1, 6);
          const innerBudget = Math.floor((budget - len) / k);
          if (innerBudget < 1) break;
          const [t, l] = gen(depth - 1, innerBudget);
          out += `${k}[${t}]`;
          len += k * l;
        } else { const t = str(r, int(r, 1, 3), 'abcxyz'); if (len + t.length > budget) break; out += t; len += t.length; }
      }
      if (!out) { out = 'q'; len = 1; }
      return [out, len];
    };
    for (let k = 0; k < 8; k++) tests.push([gen(int(r, 2, 4), int(r, 50, 4000))[0]]);
    return tests;
  },
};
