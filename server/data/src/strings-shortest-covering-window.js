import { rng, int, str } from '../lib.js';

export default {
  slug: 'shortest-covering-window',
  title: 'Shortest Covering Window',
  topic: 'strings',
  difficulty: 'hard',
  tags: ['string', 'sliding-window', 'hash-map'],
  description: `Given two strings \`s\` and \`t\`, find the shortest substring of \`s\` that contains **every character of \`t\`, including duplicates**. For example, if \`t\` is \`"aab"\`, the window needs at least two \`a\`s and one \`b\`.

Return the **length** of that shortest window, or \`0\` if no such substring exists. The window may contain extra characters.`,
  constraints: ['1 <= s.length, t.length <= 5000', 's and t contain English letters (upper and lower case)'],
  signature: { name: 'shortestCoveringWindow', params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['ADOBECODEBANC', 'ABC'], explanation: 'The window "BANC" has length 4 and holds A, B and C. Nothing shorter does.' },
    { args: ['a', 'aa'], explanation: 'The string t needs two a characters but s only has one.' },
    { args: ['abcabc', 'cba'], explanation: 'The window "abc" (or "bca", "cab") has length 3.' },
  ],
  hints: [
    'First count how many of each character t requires. A window is valid when it meets every required count.',
    'Use two pointers. Grow the right end until the window is valid, then shrink from the left while it stays valid.',
    'Track how many distinct required characters are currently satisfied so that checking validity is O(1).',
  ],
  approach: `Sliding window with counts. Build a map of required counts from t and a counter of how many distinct characters still need their full count. Move the right pointer, adding characters; when a character's window count reaches its requirement, decrease the unsatisfied counter. While no characters are unsatisfied, record the window length and move the left pointer forward, removing characters (and reopening a requirement if a count drops below what is needed). Every character enters and leaves the window at most once.`,
  timeComplexity: 'O(|s| + |t|)',
  spaceComplexity: 'O(1)',
  solve([s, t]) {
    const need = new Map();
    for (const c of t) need.set(c, (need.get(c) || 0) + 1);
    let missing = need.size;
    const have = new Map();
    let best = 0;
    let l = 0;
    for (let r = 0; r < s.length; r++) {
      const c = s[r];
      if (need.has(c)) {
        have.set(c, (have.get(c) || 0) + 1);
        if (have.get(c) === need.get(c)) missing--;
      }
      while (missing === 0) {
        const len = r - l + 1;
        if (best === 0 || len < best) best = len;
        const d = s[l];
        if (need.has(d)) {
          have.set(d, have.get(d) - 1);
          if (have.get(d) < need.get(d)) missing++;
        }
        l++;
      }
    }
    return best;
  },
  brute([s, t]) {
    const need = {};
    for (const c of t) need[c] = (need[c] || 0) + 1;
    const keys = Object.keys(need);
    let best = 0;
    for (let i = 0; i < s.length; i++) {
      const cnt = {};
      for (let j = i; j < s.length; j++) {
        cnt[s[j]] = (cnt[s[j]] || 0) + 1;
        if (keys.every((k) => (cnt[k] || 0) >= need[k])) { const len = j - i + 1; if (best === 0 || len < best) best = len; break; }
      }
    }
    return best;
  },
  hidden() {
    const r = rng(5010);
    const tests = [['a', 'a'], ['a', 'b'], ['a', 'aa'], ['ab', 'b'], ['ab', 'a'], ['aab', 'aab'], ['aab', 'aba'], ['ADOBECODEBANC', 'ABC'], ['abcdef', 'fa'], ['xyz', 'abc'], ['aaaaaa', 'aaa'], ['bbaa', 'aba'], ['AaBb', 'ab']];
    for (const [n, m, al] of [[15, 3, 'abc'], [60, 5, 'abcd'], [300, 6, 'abcdef'], [1200, 10, 'abcdefg'], [3000, 12, 'abcdefgh']]) {
      const s = str(r, n, al);
      tests.push([s, str(r, m, al)]);
      const pick = []; for (let i = 0; i < m; i++) pick.push(s[int(r, 0, n - 1)]);
      tests.push([s, pick.join('')]);
    }
    tests.push([str(r, 2000, 'ab'), 'a'.repeat(40) + 'b'.repeat(40)]);
    return tests;
  },
};
