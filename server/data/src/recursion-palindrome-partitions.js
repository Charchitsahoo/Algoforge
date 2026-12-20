import { rng, int } from '../lib.js';

export default {
  slug: 'palindrome-partitions',
  title: 'Palindrome Partitioning',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'strings', 'palindrome'],
  description: `Given a string \`s\`, split it into pieces so that **every piece is a palindrome**, and return **all possible ways** to do so. Pieces are consecutive, non-empty and cover the whole string.

Order the answers by their piece lengths: a partition whose first piece is shorter comes first; if the first pieces have the same length compare the second pieces, and so on. This is the order a depth-first search produces when it tries shorter pieces first.`,
  constraints: ['1 <= s.length <= 10', 's contains only lowercase English letters'],
  signature: { name: 'partition', params: [{ name: 's', type: 'string' }], returns: 'string[][]' },
  compare: 'exact',
  examples: [
    { args: ['aab'], explanation: 'Either cut after every character, or keep "aa" together.' },
    { args: ['a'], explanation: 'A single character is a palindrome.' },
    { args: ['abc'], explanation: 'Only single characters are palindromes here.' },
  ],
  hints: [
    'Decide the first piece: it must be a palindromic prefix. Then partition what is left.',
    'Try prefix lengths from 1 upward, recursing on the remaining suffix and building the current list.',
    'When the whole string is consumed, copy the current list into the answer.',
  ],
  approach: `Backtracking over the start index. From index i, try every end j >= i such that s[i..j] is a palindrome (checked directly with two indices), push that piece, recurse from j + 1, then pop it. When the start index reaches the end of the string, the current list of pieces is a complete partition and is added to the result. Trying j in increasing order gives the required output order.`,
  timeComplexity: 'O(n * 2^n)',
  spaceComplexity: 'O(n) recursion depth',
  solve([s]) {
    const out = [];
    const isPal = (a, b) => { while (a < b) if (s[a++] !== s[b--]) return false; return true; };
    const cur = [];
    const go = (i) => {
      if (i === s.length) { out.push([...cur]); return; }
      for (let j = i; j < s.length; j++) if (isPal(i, j)) { cur.push(s.slice(i, j + 1)); go(j + 1); cur.pop(); }
    };
    go(0);
    return out;
  },
  brute([s]) {
    const n = s.length;
    const res = [];
    for (let mask = 0; mask < 1 << (n - 1); mask++) {
      const parts = [];
      let start = 0;
      for (let i = 0; i < n - 1; i++) if (mask & (1 << i)) { parts.push(s.slice(start, i + 1)); start = i + 1; }
      parts.push(s.slice(start));
      if (parts.every((p) => p === [...p].reverse().join(''))) res.push(parts);
    }
    const key = (p) => p.map((x) => x.length);
    res.sort((a, b) => { const x = key(a); const y = key(b); for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i]; return x.length - y.length; });
    return res;
  },
  hidden() {
    const r = rng(6404);
    const tests = [['aab'], ['a'], ['abc'], ['aa'], ['aba'], ['aaa'], ['abba'], ['abcba'], ['aaaaaaaaaa'], ['abababab'], ['racecar'], ['noonmoon']];
    for (let i = 0; i < 6; i++) tests.push([Array.from({ length: int(r, 3, 10) }, () => String.fromCharCode(97 + int(r, 0, 1))).join('')]);
    return [...new Map(tests.map((t) => [t[0], t])).values()];
  },
};
