import { rng, int } from '../lib.js';

export default {
  slug: 'regex-match-dot-star',
  title: 'Regular Expression Matching',
  topic: 'dynamic-programming',
  difficulty: 'hard',
  tags: ['dp', 'strings', 'regex', '2d-dp'],
  description: `Implement matching of a string \`s\` against a pattern \`p\` that supports two special characters:

- \`.\` matches **any single** character.
- \`*\` matches **zero or more** copies of the character right before it.

The match must cover the **entire** string \`s\`, not just a part of it. The pattern is always valid: \`*\` never appears first and never follows another \`*\`.`,
  constraints: ['0 <= s.length <= 30', '1 <= p.length <= 30', 's contains only lowercase English letters', 'p contains lowercase English letters, `.` and `*`', 'Every `*` in p has a preceding letter or `.` that is not itself a `*`'],
  signature: { name: 'isMatch', params: [{ name: 's', type: 'string' }, { name: 'p', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['aa', 'a'], explanation: 'The pattern "a" matches only one character, not the full string "aa".' },
    { args: ['aa', 'a*'], explanation: 'The star lets "a" repeat twice.' },
    { args: ['mississippi', 'mis*is*p*.'], explanation: 'After m, i, ss, i, ss the leftover is "ippi", but the rest of the pattern, "p*.", cannot match it: p* cannot start with i and "." covers only one character.' },
  ],
  hints: [
    'Let dp[i][j] mean that the first i characters of s match the first j characters of p.',
    'If p[j-1] is a normal letter or ".", then dp[i][j] depends on dp[i-1][j-1] and whether the characters agree.',
    'If p[j-1] is "*", it can match zero copies of p[j-2] (dp[i][j-2]) or one more copy when s[i-1] matches p[j-2] (dp[i-1][j]).',
  ],
  approach: `2D DP table. dp[0][0] = true, and dp[0][j] is true when p[j-1] is '*' and dp[0][j-2] is true (the starred letter matches zero times). For i >= 1, j >= 1: if p[j-1] == '*', then dp[i][j] = dp[i][j-2] (zero copies) or (the previous pattern char p[j-2] matches s[i-1] and dp[i-1][j]) (one more copy). Otherwise dp[i][j] = dp[i-1][j-1] when p[j-1] == '.' or p[j-1] == s[i-1]. The answer is dp[n][m].`,
  timeComplexity: 'O(n * m)',
  spaceComplexity: 'O(n * m)',
  solve([s, p]) {
    const n = s.length;
    const m = p.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(false));
    dp[0][0] = true;
    for (let j = 2; j <= m; j++) if (p[j - 1] === '*') dp[0][j] = dp[0][j - 2];
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      if (p[j - 1] === '*') dp[i][j] = dp[i][j - 2] || ((p[j - 2] === '.' || p[j - 2] === s[i - 1]) && dp[i - 1][j]);
      else dp[i][j] = (p[j - 1] === '.' || p[j - 1] === s[i - 1]) && dp[i - 1][j - 1];
    }
    return dp[n][m];
  },
  brute([s, p]) {
    // NFA simulation: tokens of (char, starred); a state is an index into tokens
    const toks = [];
    for (let i = 0; i < p.length; i++) { if (p[i + 1] === '*') { toks.push([p[i], true]); i++; } else toks.push([p[i], false]); }
    const close = (set) => { const out = new Set(set); let changed = true; while (changed) { changed = false; for (const st of [...out]) if (st < toks.length && toks[st][1] && !out.has(st + 1)) { out.add(st + 1); changed = true; } } return out; };
    let cur = close(new Set([0]));
    for (const ch of s) {
      const nxt = new Set();
      for (const st of cur) {
        if (st >= toks.length) continue;
        const [c, star] = toks[st];
        if (c === '.' || c === ch) nxt.add(star ? st : st + 1);
      }
      cur = close(nxt);
    }
    return cur.has(toks.length);
  },
  hidden() {
    const r = rng(6207);
    const tests = [['aa', 'a'], ['aa', 'a*'], ['ab', '.*'], ['mississippi', 'mis*is*p*.'], ['', 'a*'], ['', 'a*b*c*'], ['', 'a'], ['aab', 'c*a*b'], ['a', 'ab*'], ['abc', 'a.c'], ['aaa', 'a*a'], ['aaa', 'ab*a*c*a'], ['ab', '.*c']];
    const letters = 'abc';
    for (let t = 0; t < 22; t++) {
      const tokCount = int(r, 1, 12);
      const toks = [];
      for (let i = 0; i < tokCount; i++) toks.push([r() < 0.2 ? '.' : letters[int(r, 0, 2)], r() < 0.4]);
      let p = toks.map(([c, st]) => c + (st ? '*' : '')).join('');
      if (p.length > 30) p = p.slice(0, 30).replace(/[*]$/, (m0) => (toks.length ? '*' : m0));
      let s;
      if (t % 3 === 0) {
        s = '';
        for (const [c, st] of toks) { const k = st ? int(r, 0, 3) : 1; for (let q = 0; q < k; q++) s += c === '.' ? letters[int(r, 0, 2)] : c; }
        if (t % 6 === 0 && s.length > 0) { const pos = int(r, 0, s.length - 1); s = s.slice(0, pos) + letters[int(r, 0, 2)] + s.slice(pos + 1); }
      } else s = Array.from({ length: int(r, 0, 12) }, () => letters[int(r, 0, 2)]).join('');
      tests.push([s.slice(0, 30), p]);
    }
    return tests;
  },
};
