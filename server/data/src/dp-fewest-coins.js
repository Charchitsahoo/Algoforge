import { rng, int, distinct } from '../lib.js';

export default {
  slug: 'fewest-coins',
  title: 'Fewest Coins',
  topic: 'dynamic-programming',
  difficulty: 'medium',
  tags: ['dynamic-programming', 'unbounded-knapsack', 'bfs'],
  description: `You have coins of several denominations (\`coins\`) and an unlimited number of each. Given a target \`amount\`, return the **fewest** number of coins needed to make exactly that amount.

If the amount cannot be made from the coins, return \`-1\`. An amount of 0 needs 0 coins.`,
  constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 10^4', 'All denominations are different.', '0 <= amount <= 10^4'],
  signature: { name: 'fewestCoins', params: [{ name: 'coins', type: 'int[]' }, { name: 'amount', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 5], 11], explanation: '5 + 5 + 1 = 11 uses 3 coins.' },
    { args: [[2], 3], explanation: 'An odd amount can\'t be built from 2s: -1.' },
    { args: [[1], 0], explanation: 'The amount 0 needs no coins.' },
  ],
  hints: [
    'A greedy "largest coin first" strategy fails, for example with coins [1, 3, 4] and amount 6 (4 + 1 + 1 = 3 coins, but 3 + 3 = 2).',
    'Let best[a] be the fewest coins for amount a. If the last coin is c, then best[a] = best[a - c] + 1.',
    'Fill best from 0 up to amount, taking the minimum over all coins that do not exceed a. Use "infinity" for unreachable amounts.',
  ],
  approach: `Define \`best[0] = 0\` and, for each amount a from 1 to the target, \`best[a] = 1 + min(best[a - c])\` over coins c <= a with a reachable \`a - c\`. Unreachable amounts stay at infinity. If \`best[amount]\` is still infinity the answer is -1. This is O(amount * coins) time and O(amount) space.`,
  timeComplexity: 'O(amount * coins)',
  spaceComplexity: 'O(amount)',
  solve([coins, amount]) {
    const best = new Array(amount + 1).fill(Infinity);
    best[0] = 0;
    for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1;
    return best[amount] === Infinity ? -1 : best[amount];
  },
  brute([coins, amount]) {
    // breadth-first search over amounts: each level adds one coin
    if (amount === 0) return 0;
    const seen = new Array(amount + 1).fill(false);
    seen[0] = true;
    let frontier = [0];
    for (let steps = 1; frontier.length; steps++) {
      const next = [];
      for (const s of frontier) for (const c of coins) {
        const t = s + c;
        if (t === amount) return steps;
        if (t < amount && !seen[t]) { seen[t] = true; next.push(t); }
      }
      frontier = next;
    }
    return -1;
  },
  hidden() {
    const r = rng(3302);
    const tests = [[[1, 2, 5], 11], [[2], 3], [[1], 0], [[1], 1], [[2], 4], [[1, 3, 4], 6], [[5, 10], 3], [[186, 419, 83, 408], 6249], [[3, 7], 11], [[2, 5, 10, 1], 27], [[10000], 10000], [[10000], 9999], [[7, 13], 10000]];
    for (const [k, hi, amount] of [[3, 20, 100], [5, 50, 1000], [8, 500, 9999], [12, 10000, 10000], [6, 100, 7777], [4, 13, 5000]]) tests.push([distinct(r, k, 1, hi), amount]);
    return tests;
  },
};
