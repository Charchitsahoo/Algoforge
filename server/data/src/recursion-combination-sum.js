import { rng, int, distinct } from '../lib.js';

export default {
  slug: 'combination-sum',
  title: 'Combinations With Reuse',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'recursion', 'combinations'],
  description: `Given an array of **distinct** positive integers \`candidates\` and a positive integer \`target\`, return every unique combination of candidates whose sum is exactly \`target\`.

A candidate may be used **any number of times**. Two combinations are the same if they contain each value the same number of times, whatever the order, so \`[2, 3]\` and \`[3, 2]\` count once. Return the combinations in any order, with the numbers inside a combination in any order.`,
  constraints: ['1 <= candidates.length <= 20', '2 <= candidates[i] <= 40', '1 <= target <= 60', 'All candidates are different.', 'The number of valid combinations is less than 200.'],
  signature: { name: 'combinationsWithReuse', params: [{ name: 'candidates', type: 'int[]' }, { name: 'target', type: 'int' }], returns: 'int[][]' },
  compare: 'unordered_nested',
  examples: [
    { args: [[2, 3, 6, 7], 7], explanation: '2 + 2 + 3 = 7 and 7 = 7. These are the only two combinations.' },
    { args: [[2, 3, 5], 8], explanation: '2+2+2+2, 2+3+3 and 3+5 all reach 8.' },
    { args: [[2], 1], explanation: 'No combination reaches 1, so the result is empty.' },
  ],
  hints: [
    'Think of it as choosing, for each candidate in turn, how many copies to use.',
    'To avoid counting [2, 3] and [3, 2] separately, only allow picking candidates at or after the current index.',
    'Recurse with the remaining sum: stop when it is 0 (record the combination) or negative (give up on this branch).',
  ],
  approach: `Backtrack with a start index. At each call, loop i from \`start\` to the end: if \`candidates[i]\` is no larger than the remaining target, push it, recurse with the same \`i\` as the new start (reuse is allowed) and the smaller remaining target, then pop it. A combination is recorded whenever the remaining target hits zero. Fixing an order of candidates by index guarantees that each multiset is generated exactly once.`,
  timeComplexity: 'O(N^(T / M)) in the worst case, small under the stated limit',
  spaceComplexity: 'O(T / M) recursion depth',
  solve([candidates, target]) {
    const out = [];
    const cur = [];
    const go = (start, left) => {
      if (left === 0) { out.push([...cur]); return; }
      for (let i = start; i < candidates.length; i++) {
        if (candidates[i] > left) continue;
        cur.push(candidates[i]);
        go(i, left - candidates[i]);
        cur.pop();
      }
    };
    go(0, target);
    return out;
  },
  brute([candidates, target]) {
    // unbounded-knapsack style enumeration: dp[t] holds every combination summing to t
    const dp = Array.from({ length: target + 1 }, () => []);
    dp[0] = [[]];
    for (const c of candidates) for (let t = c; t <= target; t++) for (const combo of dp[t - c]) dp[t].push([...combo, c]);
    return dp[target];
  },
  hidden() {
    const r = rng(2703);
    const tests = [[[2, 3, 6, 7], 7], [[2, 3, 5], 8], [[2], 1], [[2], 2], [[2], 4], [[5, 3, 4], 2], [[3, 5, 8], 11], [[2, 4, 6, 8], 8], [[7, 3, 2], 18], [[40], 40], [[2, 3], 60], [[10, 20, 30, 40], 60]];
    let made = 0;
    while (made < 6) {
      const c = distinct(r, int(r, 2, 8), 2, 40);
      const t = int(r, 10, 60);
      const total = (() => { const dp = new Array(t + 1).fill(0); dp[0] = 1; for (const x of c) for (let s = x; s <= t; s++) dp[s] += dp[s - x]; return dp[t]; })();
      if (total >= 1 && total < 200) { tests.push([c, t]); made++; }
    }
    for (const t of tests) {
      const dp = new Array(t[1] + 1).fill(0); dp[0] = 1;
      for (const x of t[0]) for (let s = x; s <= t[1]; s++) dp[s] += dp[s - x];
      if (dp[t[1]] >= 200) throw new Error(`combination-sum test has too many answers: ${JSON.stringify(t)}`);
    }
    return tests;
  },
};
