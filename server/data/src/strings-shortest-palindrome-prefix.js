import { rng, str } from '../lib.js';

export default {
  slug: 'shortest-palindrome-prefix',
  title: 'Shortest Palindrome by Prepending',
  topic: 'strings',
  difficulty: 'hard',
  tags: ['string', 'kmp', 'prefix-function', 'palindrome'],
  description: `You may add characters only to the **front** of the string \`s\`. Return the **shortest palindrome** you can obtain this way.`,
  constraints: ['0 <= s.length <= 6000', 's consists of lowercase English letters'],
  signature: { name: 'shortestPalindrome', params: [{ name: 's', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['aacecaaa'], explanation: 'The prefix aacecaa is already a palindrome, so only one a is added: aaacecaaa.' },
    { args: ['abcd'], explanation: 'Only the prefix a is a palindrome, so add dcb in front: dcbabcd.' },
    { args: [''], explanation: 'The empty string is already a palindrome.' },
  ],
  hints: [
    'Only the longest palindromic prefix of s can stay in place; the rest must be mirrored in front.',
    'Finding the longest palindromic prefix naively is quadratic. Look for a way to use string matching.',
    'Build t = s + "#" + reverse(s) and compute its KMP failure function; the last value is the length of the longest palindromic prefix.',
  ],
  approach: `Let p be the length of the longest palindromic prefix of s. The answer is reverse(s[p:]) + s. To find p quickly, compute the KMP prefix function of s + '#' + reverse(s); its last value is the longest prefix of s that equals a suffix of reverse(s), i.e. a palindromic prefix of s. Then build the answer in O(n).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([s]) {
    if (s.length === 0) return '';
    const t = s + '#' + [...s].reverse().join('');
    const f = new Array(t.length).fill(0);
    for (let i = 1; i < t.length; i++) {
      let k = f[i - 1];
      while (k > 0 && t[i] !== t[k]) k = f[k - 1];
      if (t[i] === t[k]) k++;
      f[i] = k;
    }
    const p = f[t.length - 1];
    return [...s.slice(p)].reverse().join('') + s;
  },
  brute([s]) {
    const isP = (x) => x === [...x].reverse().join('');
    for (let p = s.length; p >= 0; p--) if (isP(s.slice(0, p))) return [...s.slice(p)].reverse().join('') + s;
    return s;
  },
  hidden() {
    const r = rng(7107);
    const tests = [['aacecaaa'], ['abcd'], [''], ['a'], ['aa'], ['ab'], ['abb'], ['aba'], ['abab'], ['aaab']];
    for (const [n, al] of [[20, 'ab'], [200, 'abc'], [2000, 'ab'], [6000, 'abcdefghijklmnopqrstuvwxyz'], [3000, 'a']]) tests.push([str(r, n, al)]);
    const h = str(r, 1500, 'ab');
    tests.push([h + 'c' + [...h].reverse().join('') + 'dd']);
    tests.push(['a'.repeat(1500) + 'b' + 'a'.repeat(1499)]);
    return tests;
  },
};
