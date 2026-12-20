import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'town-judge',
  title: 'Find the Town Judge',
  topic: 'graphs',
  difficulty: 'easy',
  tags: ['graph', 'degree', 'counting'],
  description: `In a town there are \`n\` people labelled \`1\` to \`n\`. Rumor says one of them is secretly the **town judge**. If a judge exists:

1. the judge trusts nobody,
2. everybody else (all \`n - 1\` other people) trusts the judge,
3. there is exactly one person who satisfies both rules.

You are given \`trust\`, where each \`trust[i] = [a, b]\` means person \`a\` trusts person \`b\`. A pair appears at most once. Return the label of the judge, or \`-1\` if there is none.`,
  constraints: ['1 <= n <= 1000', '0 <= trust.length <= 10^4', 'trust[i].length == 2', '1 <= a, b <= n and a != b', 'All pairs in trust are different'],
  signature: { name: 'findJudge', params: [{ name: 'n', type: 'int' }, { name: 'trust', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [2, [[1, 2]]], explanation: 'Person 1 trusts person 2, and person 2 trusts nobody.' },
    { args: [3, [[1, 3], [2, 3]]], explanation: 'Persons 1 and 2 trust person 3, who trusts nobody.' },
    { args: [3, [[1, 3], [2, 3], [3, 1]]], explanation: 'Person 3 trusts person 1, so 3 cannot be the judge, and nobody else qualifies.' },
  ],
  hints: [
    'Think of trust as directed edges a -> b. What do the incoming and outgoing edge counts of the judge look like?',
    'The judge has n - 1 incoming edges and 0 outgoing edges.',
    'Keep an array of net scores: add 1 for every time someone is trusted and subtract 1 for every time someone trusts another. The judge has score n - 1.',
  ],
  approach: `Compute for each person the number of people who trust them (in-degree) and the number of people they trust (out-degree). The judge is the one with in-degree n - 1 and out-degree 0. A single array of scores works: add one to score[b] and subtract one from score[a] for each pair; the judge is the person whose score is exactly n - 1 (nobody else can reach that score). If no one qualifies, return -1.`,
  timeComplexity: 'O(n + |trust|)',
  spaceComplexity: 'O(n)',
  solve([n, trust]) {
    const score = new Array(n + 1).fill(0);
    for (const [a, b] of trust) { score[a]--; score[b]++; }
    for (let i = 1; i <= n; i++) if (score[i] === n - 1) return i;
    return -1;
  },
  brute([n, trust]) {
    const set = new Set(trust.map(([a, b]) => `${a},${b}`));
    let found = -1;
    for (let j = 1; j <= n; j++) {
      let ok = true;
      for (let i = 1; i <= n && ok; i++) {
        if (i === j) { for (let x = 1; x <= n; x++) if (set.has(`${j},${x}`)) ok = false; } else if (!set.has(`${i},${j}`)) ok = false;
      }
      if (ok) found = j;
    }
    return found;
  },
  hidden() {
    const r = rng(5044);
    const tests = [[1, []], [2, [[1, 2]]], [2, [[2, 1]]], [2, []], [2, [[1, 2], [2, 1]]], [3, [[1, 3], [2, 3]]], [3, [[1, 3], [2, 3], [3, 1]]], [3, [[1, 2], [2, 3]]], [4, [[1, 3], [1, 4], [2, 3], [2, 4], [4, 3]]], [4, [[1, 3], [2, 3]]]];
    for (const n of [6, 30, 150, 600, 1000]) {
      const j = int(r, 1, n);
      const edges = [];
      for (let i = 1; i <= n; i++) if (i !== j) edges.push([i, j]);
      const extra = new Set();
      for (let k = 0; k < n * 2; k++) { const a = int(r, 1, n); const b = int(r, 1, n); if (a !== b && a !== j && b !== j) extra.add(`${a},${b}`); }
      for (const e of extra) edges.push(e.split(',').map(Number));
      tests.push([n, shuffle(r, edges)]);
      // break the judge: remove one supporter, or make the judge trust someone
      const broken = edges.filter(([a, b], idx) => idx !== 0 || a === j);
      tests.push([n, shuffle(r, n > 1 ? [...edges.slice(1), [j, j === 1 ? 2 : 1]] : edges)]);
      tests.push([n, shuffle(r, n > 2 ? edges.filter((_, idx) => idx !== 0) : edges)]);
    }
    return tests;
  },
};
