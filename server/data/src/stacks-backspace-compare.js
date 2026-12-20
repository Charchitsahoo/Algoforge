import { rng, str } from '../lib.js';

const finalText = (s) => { const out = []; for (const c of s) { if (c === '#') out.pop(); else out.push(c); } return out.join(''); };

export default {
  slug: 'backspace-compare',
  title: 'Same After Backspaces',
  topic: 'stacks-queues',
  difficulty: 'easy',
  tags: ['stack', 'two-pointers', 'string'],
  description: `Two strings \`s\` and \`t\` were typed into empty text editors. The character \`#\` means **backspace**: it deletes the character just before the cursor, if there is one (backspacing on empty text does nothing).

Return \`true\` if the two editors end up showing exactly the same text.`,
  constraints: ['0 <= s.length, t.length <= 10^4', 's and t contain lowercase letters and the character #.'],
  signature: { name: 'sameAfterBackspaces', params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['ab#c', 'ad#c'], explanation: 'Both become "ac".' },
    { args: ['ab##', 'c#d#'], explanation: 'Both end up empty.' },
    { args: ['a#c', 'b'], explanation: 'The first becomes "c", the second stays "b".' },
  ],
  hints: [
    'Simulate the typing with a stack: push letters, and pop on #.',
    'Compare the two resulting stacks.',
    'For O(1) extra space, scan both strings from the right and skip characters that a backspace erases, counting pending backspaces.',
  ],
  approach: `Build each final string with a stack: letters are pushed, and # pops the top if the stack is not empty. The strings are equal exactly when the two stacks are equal. This takes O(n) time and space. A constant-space variant walks both strings backwards, skipping erased characters by counting backspaces, and compares the surviving letters pairwise.`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m), or O(1) with the backwards scan',
  solve([s, t]) {
    // backwards scan with skip counters
    let i = s.length - 1;
    let j = t.length - 1;
    const next = (x, k) => {
      let skip = 0;
      while (k >= 0) {
        if (x[k] === '#') { skip++; k--; } else if (skip > 0) { skip--; k--; } else break;
      }
      return k;
    };
    for (;;) {
      i = next(s, i);
      j = next(t, j);
      if (i < 0 || j < 0) return i < 0 && j < 0;
      if (s[i] !== t[j]) return false;
      i--; j--;
    }
  },
  brute([s, t]) { return finalText(s) === finalText(t); },
  hidden() {
    const r = rng(3001);
    const tests = [['', ''], ['#', ''], ['a', 'a'], ['a', 'b'], ['ab#c', 'ad#c'], ['ab##', 'c#d#'], ['a#c', 'b'], ['a##c', '#a#c'], ['xywrrmp', 'xywrrmu#p'], ['###', ''], ['abc', 'abc#'], ['a#', ''], ['bxj##tw', 'bxo#j##tw'], ['nzp#o#g', 'b#nzp#o#g']];
    for (const [n, m] of [[10, 10], [100, 100], [3000, 3000], [9000, 9000]]) {
      const s = str(r, n, 'abc##');
      tests.push([s, s], [s, str(r, m, 'abc##')]);
      const same = str(r, n, 'ab#');
      tests.push([same, 'zz#z#' + same]);
    }
    return tests;
  },
};
