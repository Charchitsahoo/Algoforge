import { rng, str } from '../lib.js';

export default {
  slug: 'min-window-subsequence',
  title: 'Minimum Window Subsequence',
  topic: 'two-pointers-sliding-window',
  difficulty: 'hard',
  tags: ['two-pointers', 'string', 'dp', 'subsequence'],
  description: `Given strings \`s1\` and \`s2\`, return the **shortest contiguous substring** of \`s1\` such that \`s2\` is a **subsequence** of that substring (letters of \`s2\` appear in order, not necessarily adjacent). If several substrings share the minimum length, return the one with the **leftmost start**. If no such substring exists return the empty string.`,
  constraints: ['1 <= s1.length <= 2000', '1 <= s2.length <= 100', 's1 and s2 consist of lowercase English letters'],
  signature: { name: 'minWindow', params: [{ name: 's1', type: 'string' }, { name: 's2', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['abcdebdde', 'bde'], explanation: 'bcde (positions 1-4) contains b, d, e in order and is the shortest, ahead of bdde.' },
    { args: ['jmeqksfrsdcmsiwvaovztaqenprpvnbstl', 'u'], explanation: 'The letter u never appears in s1.' },
    { args: ['abc', 'abc'], explanation: 'The whole string is needed.' },
  ],
  hints: [
    'For each possible end, find the latest start that still lets s2 be matched as a subsequence.',
    'Scan forward to match all of s2 greedily, then scan backward from that end to shrink the start.',
    'After recording the window, restart the search from just after the window start.',
  ],
  approach: `Forward-backward greedy. Starting at i, advance through s1 matching characters of s2 in order until all of s2 is matched at some end index e. Then walk backward from e matching s2 from its last character to find the tightest start st. Record (st, e) if it is shorter than the best (strictly, so the leftmost wins ties), then continue the scan from st + 1. Each restart costs O(n), giving O(n * m) overall in the worst case.`,
  timeComplexity: 'O(n * m)',
  spaceComplexity: 'O(1)',
  solve([s1, s2]) {
    let best = '';
    let bestLen = Infinity;
    let i = 0;
    while (i < s1.length) {
      let j = 0;
      let k = i;
      while (k < s1.length && j < s2.length) { if (s1[k] === s2[j]) j++; k++; }
      if (j < s2.length) break;
      let e = k - 1;
      j = s2.length - 1;
      let st = e;
      while (j >= 0) { if (s1[st] === s2[j]) j--; st--; }
      st++;
      if (e - st + 1 < bestLen) { bestLen = e - st + 1; best = s1.slice(st, e + 1); }
      i = st + 1;
    }
    return best;
  },
  brute([s1, s2]) {
    const isSub = (x) => { let j = 0; for (const c of x) if (j < s2.length && c === s2[j]) j++; return j === s2.length; };
    for (let len = s2.length; len <= s1.length; len++) for (let i = 0; i + len <= s1.length; i++) { const sub = s1.slice(i, i + len); if (sub[0] === s2[0] && isSub(sub)) return sub; }
    return '';
  },
  hidden() {
    const r = rng(7704);
    const tests = [['abcdebdde', 'bde'], ['jmeqksfrsdcmsiwvaovztaqenprpvnbstl', 'u'], ['abc', 'abc'], ['a', 'a'], ['a', 'b'], ['ab', 'abc'], ['aaaa', 'aa'], ['cnhczmccqouqadqtmjjzl', 'mm'], ['fgrqsqsnodwmxzkzxwqegkndaa', 'fnok']];
    for (const [n, m, al] of [[20, 3, 'abc'], [100, 4, 'abcd'], [400, 6, 'abc'], [1000, 10, 'abcdef'], [2000, 5, 'ab'], [2000, 50, 'abc'], [2000, 100, 'abcdefghij']]) tests.push([str(r, n, al), str(r, m, al)]);
    return tests;
  },
};
