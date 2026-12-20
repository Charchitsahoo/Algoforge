import { rng, str } from '../lib.js';

export default {
  slug: 'isomorphic-strings',
  title: 'Isomorphic Strings',
  topic: 'strings',
  difficulty: 'easy',
  tags: ['string', 'hash-map', 'mapping'],
  description: `Two strings \`s\` and \`t\` of the same length are **isomorphic** if the characters of \`s\` can be replaced to get \`t\`, where every occurrence of a character is replaced by the same character, order is preserved, and no two different characters map to the same character. A character may map to itself. Return \`true\` if they are isomorphic.`,
  constraints: ['1 <= s.length <= 5000', 't.length == s.length', 's and t consist of lowercase English letters'],
  signature: { name: 'isIsomorphic', params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['egg', 'add'], explanation: 'e -> a and g -> d works.' },
    { args: ['foo', 'bar'], explanation: 'o would have to map to both a and r.' },
    { args: ['ab', 'aa'], explanation: 'a and b would both map to a, which is not allowed.' },
  ],
  hints: [
    'You need a mapping from s to t that is a function and also one-to-one.',
    'Keep two maps: s-char to t-char and t-char to s-char.',
    'At each position both maps must agree with what was recorded earlier, otherwise return false.',
  ],
  approach: `Walk both strings together. Maintain forward (s to t) and backward (t to s) maps. At index i, if forward already has s[i] it must equal t[i]; if backward already has t[i] it must equal s[i]. Otherwise record both. Any conflict means the strings are not isomorphic. Checking both directions rules out two characters sharing one target.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([s, t]) {
    const f = {};
    const b = {};
    for (let i = 0; i < s.length; i++) {
      if (f[s[i]] !== undefined && f[s[i]] !== t[i]) return false;
      if (b[t[i]] !== undefined && b[t[i]] !== s[i]) return false;
      f[s[i]] = t[i];
      b[t[i]] = s[i];
    }
    return true;
  },
  brute([s, t]) {
    const norm = (x) => { const m = new Map(); return [...x].map((c) => { if (!m.has(c)) m.set(c, m.size); return m.get(c); }).join(','); };
    return norm(s) === norm(t);
  },
  hidden() {
    const r = rng(7102);
    const tests = [['egg', 'add'], ['foo', 'bar'], ['ab', 'aa'], ['a', 'z'], ['paper', 'title'], ['badc', 'baba'], ['abab', 'cdcd'], ['aaaa', 'bbbb'], ['abc', 'abc']];
    const rename = (s) => { const al = shuffle2(r); const m = {}; let k = 0; return [...s].map((c) => (m[c] ??= al[k++])).join(''); };
    for (const [n, al] of [[8, 'abc'], [50, 'abcdef'], [500, 'abcdefghij'], [5000, 'abcdefghijklmnopqrstuvwxyz'], [5000, 'ab']]) {
      const s = str(r, n, al);
      tests.push([s, rename(s)]);
      const t = [...rename(s)];
      t[n - 1] = t[n - 1] === 'z' ? 'y' : 'z';
      tests.push([s, t.join('')]);
    }
    return tests;
  },
};
function shuffle2(r) {
  const a = [...'abcdefghijklmnopqrstuvwxyz'];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
