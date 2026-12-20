import { rng, int, str } from '../lib.js';

export default {
  slug: 'wildcard-match',
  title: 'Wildcard Pattern Matching',
  topic: 'strings',
  difficulty: 'hard',
  tags: ['string', 'dp', 'greedy', 'two-pointers'],
  description: `Implement wildcard matching of an input string \`s\` against a pattern \`p\`. The pattern supports \`?\`, which matches any **single** character, and \`*\`, which matches **any sequence** of characters (including the empty sequence). The match must cover the **entire** string. Return \`true\` if \`s\` matches \`p\`.`,
  constraints: ['0 <= s.length, p.length <= 2000', 's contains only lowercase English letters', 'p contains only lowercase English letters, ? and *'],
  signature: { name: 'isMatch', params: [{ name: 's', type: 'string' }, { name: 'p', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['aa', 'a'], explanation: 'The pattern covers only one character, not the whole string.' },
    { args: ['aa', '*'], explanation: 'A star matches any sequence, including aa.' },
    { args: ['cb', '?a'], explanation: '? matches c but a does not match b.' },
  ],
  hints: [
    'Let dp[i][j] say whether the first i characters of s match the first j characters of p.',
    'For a star, either it matches nothing (dp[i][j-1]) or it absorbs one more character (dp[i-1][j]).',
    'A greedy two-pointer version also works: remember the last star and, on a mismatch, let it swallow one more character.',
  ],
  approach: `Use DP with dp[0][0] = true. For pattern char '*': dp[i][j] = dp[i][j-1] || (i > 0 && dp[i-1][j]). For '?' or an equal letter: dp[i][j] = i > 0 && dp[i-1][j-1]. Only the previous row is needed, so memory is O(|p|). The answer is dp[|s|][|p|].`,
  timeComplexity: 'O(|s| * |p|)',
  spaceComplexity: 'O(|p|)',
  solve([s, p]) {
    let prev = new Array(p.length + 1).fill(false);
    prev[0] = true;
    for (let j = 1; j <= p.length; j++) prev[j] = prev[j - 1] && p[j - 1] === '*';
    for (let i = 1; i <= s.length; i++) {
      const cur = new Array(p.length + 1).fill(false);
      for (let j = 1; j <= p.length; j++) {
        if (p[j - 1] === '*') cur[j] = cur[j - 1] || prev[j];
        else cur[j] = prev[j - 1] && (p[j - 1] === '?' || p[j - 1] === s[i - 1]);
      }
      prev = cur;
    }
    return prev[p.length];
  },
  brute([s, p]) {
    const memo = new Map();
    const go = (i, j) => {
      const key = i * 5000 + j;
      if (memo.has(key)) return memo.get(key);
      let res;
      if (j === p.length) res = i === s.length;
      else if (p[j] === '*') { res = false; for (let k = i; k <= s.length && !res; k++) res = go(k, j + 1); }
      else res = i < s.length && (p[j] === '?' || p[j] === s[i]) && go(i + 1, j + 1);
      memo.set(key, res);
      return res;
    };
    return go(0, 0);
  },
  hidden() {
    const r = rng(7108);
    const tests = [['aa', 'a'], ['aa', '*'], ['cb', '?a'], ['', ''], ['', '*'], ['', '?'], ['a', ''], ['adceb', '*a*b'], ['acdcb', 'a*c?b'], ['abc', 'a*c'], ['mississippi', 'm??*ss*?i*pi']];
    const pat = (s, pr) => [...s].map((c) => { const x = r(); return x < pr ? '*' : x < pr * 2 ? '?' : c; }).join('').replace(/\*+/g, '*');
    for (const [n, al, pr] of [[10, 'ab', 0.2], [60, 'ab', 0.1], [300, 'abc', 0.05], [1000, 'ab', 0.02], [2000, 'ab', 0.01]]) {
      const s = str(r, n, al);
      tests.push([s, pat(s, pr)]);
      tests.push([s, pat(str(r, n, al), pr)]);
    }
    tests.push(['a'.repeat(2000), '*a'.repeat(500) + 'b']);
    tests.push(['a'.repeat(2000), '*'.repeat(1)]);
    return tests;
  },
};
