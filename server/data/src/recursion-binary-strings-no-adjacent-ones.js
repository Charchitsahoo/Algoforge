import { rng } from '../lib.js';

export default {
  slug: 'binary-strings-no-adjacent-ones',
  title: 'Binary Strings Without Adjacent Ones',
  topic: 'recursion-backtracking',
  difficulty: 'easy',
  tags: ['backtracking', 'strings', 'generation'],
  description: `Given a positive integer \`n\`, return **all binary strings of length \`n\`** that do **not** contain two consecutive \`'1'\` characters.

Return the strings in **ascending lexicographic order** (so \`"0..."\` strings come before \`"1..."\` strings).`,
  constraints: ['1 <= n <= 12'],
  signature: { name: 'generateStrings', params: [{ name: 'n', type: 'int' }], returns: 'string[]' },
  compare: 'exact',
  examples: [
    { args: [1], explanation: 'Both single-character strings are allowed.' },
    { args: [2], explanation: '"11" is excluded because it has two adjacent ones.' },
    { args: [3], explanation: 'Strings such as "011", "110" and "111" are excluded.' },
  ],
  hints: [
    'Build the string one character at a time.',
    'You may always append "0". You may append "1" only if the previous character is not "1".',
    'Trying "0" before "1" at every step produces the strings already in lexicographic order.',
  ],
  approach: `Backtracking. Keep the current prefix. At each position first try appending '0' (always allowed), recurse, then try appending '1' only if the prefix does not end with '1', recurse. When the prefix reaches length n, record it. Because '0' is tried before '1', the results come out in ascending lexicographic order. The number of results is a Fibonacci number, so the work is proportional to the output.`,
  timeComplexity: 'O(n * F(n)) where F(n) is the number of valid strings',
  spaceComplexity: 'O(n) recursion depth',
  solve([n]) {
    const out = [];
    const go = (cur) => {
      if (cur.length === n) { out.push(cur); return; }
      go(cur + '0');
      if (!cur.endsWith('1')) go(cur + '1');
    };
    go('');
    return out;
  },
  brute([n]) {
    const out = [];
    for (let m = 0; m < 1 << n; m++) {
      if (m & (m >> 1)) continue;
      out.push(m.toString(2).padStart(n, '0'));
    }
    return out;
  },
  hidden() {
    rng(6401);
    return Array.from({ length: 12 }, (_, i) => [i + 1]);
  },
};
