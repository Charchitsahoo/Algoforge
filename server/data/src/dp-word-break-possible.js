import { rng, int } from '../lib.js';

export default {
  slug: 'word-break-possible',
  title: 'Can the String Be Segmented?',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dp', 'strings', 'dictionary'],
  description: `Given a string \`s\` and a list of words \`wordDict\`, return \`true\` if \`s\` can be split into a sequence of one or more dictionary words, and \`false\` otherwise. The same dictionary word may be used any number of times.`,
  constraints: ['1 <= s.length <= 300', '1 <= wordDict.length <= 100', '1 <= wordDict[i].length <= 20', 'All strings consist of lowercase English letters', 'All words in wordDict are different'],
  signature: { name: 'wordBreak', params: [{ name: 's', type: 'string' }, { name: 'wordDict', type: 'string[]' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['applepenapple', ['apple', 'pen']], explanation: '"apple" + "pen" + "apple" covers the string; reusing "apple" is allowed.' },
    { args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], explanation: 'Both "cats" + "and" and "cat" + "sand" leave "og" at the end, which is not a dictionary word.' },
    { args: ['leetcode', ['leet', 'code']], explanation: '"leet" + "code" works.' },
  ],
  hints: [
    'Let ok[i] mean "the first i characters can be segmented". Then ok[0] is true.',
    'ok[i] is true if there is a j < i with ok[j] true and s[j..i) in the dictionary.',
    'Put the words in a hash set, and only try word lengths that occur in the dictionary.',
  ],
  approach: `Prefix DP. ok[0] = true. For each i from 1 to n, ok[i] is true if some dictionary word w ends at i (s.slice(i - w.length, i) == w) and ok[i - w.length] is true. The answer is ok[n]. Checking only the actual word lengths bounds the cost at O(n * |dict| * L) character comparisons.`,
  timeComplexity: 'O(n * D * L)',
  spaceComplexity: 'O(n)',
  solve([s, dict]) {
    const n = s.length;
    const ok = new Array(n + 1).fill(false);
    ok[0] = true;
    for (let i = 1; i <= n; i++) for (const w of dict) if (w.length <= i && ok[i - w.length] && s.slice(i - w.length, i) === w) { ok[i] = true; break; }
    return ok[n];
  },
  brute([s, dict]) {
    const seen = new Set([0]);
    const q = [0];
    for (let h = 0; h < q.length; h++) for (const w of dict) {
      const e = q[h] + w.length;
      if (e <= s.length && !seen.has(e) && s.startsWith(w, q[h])) { seen.add(e); q.push(e); }
    }
    return seen.has(s.length);
  },
  hidden() {
    const r = rng(6204);
    const tests = [['applepenapple', ['apple', 'pen']], ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], ['leetcode', ['leet', 'code']], ['a', ['a']], ['a', ['b']], ['aaaaaaa', ['aaaa', 'aaa']], ['aaaaaaa', ['aa', 'aaaa']], ['abcd', ['a', 'abc', 'b', 'cd']], ['cars', ['car', 'ca', 'rs']]];
    const word = (n, k) => Array.from({ length: n }, () => String.fromCharCode(97 + int(r, 0, k - 1))).join('');
    for (const [k, words, maxLen, pieces, spoil] of [[2, 6, 3, 6, false], [2, 10, 4, 20, false], [3, 15, 5, 30, true], [2, 20, 8, 40, true], [26, 50, 20, 15, false], [2, 30, 6, 50, false], [2, 12, 5, 55, true], [1, 20, 20, 15, false], [2, 100, 20, 20, true], [3, 40, 6, 60, true]]) {
      const set = new Set();
      while (set.size < words) set.add(word(int(r, 1, maxLen), k));
      const dict = [...set];
      let s = '';
      for (let i = 0; i < pieces && s.length < 280; i++) s += dict[int(r, 0, dict.length - 1)];
      s = s.slice(0, 300);
      if (spoil) { const p = int(r, 0, s.length - 1); s = s.slice(0, p) + String.fromCharCode(97 + ((s.charCodeAt(p) - 97 + 1) % Math.max(k, 2))) + s.slice(p + 1); }
      tests.push([s, dict]);
    }
    return tests;
  },
};
