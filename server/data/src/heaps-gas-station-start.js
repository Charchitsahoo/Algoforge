import { rng, int, arr } from '../lib.js';

export default {
  slug: 'gas-station-start',
  title: 'Where to Start the Loop',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['greedy', 'array', 'circular'],
  description: `There are \`n\` gas stations along a circular road. Station \`i\` has \`gas[i]\` units of fuel, and driving from station \`i\` to station \`i + 1\` (wrapping around after the last station) costs \`cost[i]\` units.

You start with an empty tank at one station, fill up there, and want to drive around the circuit once in the **clockwise** direction, refueling at each station you reach. Return the **smallest starting station index** from which you can complete the circuit, or \`-1\` if it is impossible. The tank may be empty on arrival but never negative.`,
  constraints: ['1 <= n <= 1000', 'gas.length == cost.length == n', '0 <= gas[i], cost[i] <= 1000'],
  signature: { name: 'canCompleteCircuit', params: [{ name: 'gas', type: 'int[]' }, { name: 'cost', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], explanation: 'Starting at station 3, the tank after each leg is 3, 6, 4, 2 and 0, so it never goes negative.' },
    { args: [[2, 3, 4], [3, 4, 3]], explanation: 'Total gas 9 is less than total cost 10, so no start works.' },
    { args: [[5, 1, 2, 3, 4], [4, 4, 1, 5, 1]], explanation: 'Only station 4 works.' },
  ],
  hints: [
    'If total gas is less than total cost, the answer is -1 no matter what.',
    'If you run out of fuel going from station a to station b, no station between a and b can be a valid start either.',
    'Scan once, keeping a running tank; when it goes negative, restart from the next station.',
  ],
  approach: `One pass greedy. If sum(gas) < sum(cost) return -1. Otherwise keep start = 0 and a running tank. For each station i add gas[i] - cost[i] to the tank; if it becomes negative, none of the stations from start to i can be a valid start (they would all fail at or before i), so set start = i + 1 and reset the tank to 0. Because total gas is enough, the final start is the first valid station.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([gas, cost]) {
    let total = 0;
    let tank = 0;
    let start = 0;
    for (let i = 0; i < gas.length; i++) {
      const d = gas[i] - cost[i];
      total += d;
      tank += d;
      if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total < 0 ? -1 : start;
  },
  brute([gas, cost]) {
    const n = gas.length;
    for (let s = 0; s < n; s++) {
      let tank = 0;
      let ok = true;
      for (let k = 0; k < n; k++) {
        const i = (s + k) % n;
        tank += gas[i] - cost[i];
        if (tank < 0) { ok = false; break; }
      }
      if (ok) return s;
    }
    return -1;
  },
  hidden() {
    const r = rng(6303);
    const tests = [[[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], [[2, 3, 4], [3, 4, 3]], [[5, 1, 2, 3, 4], [4, 4, 1, 5, 1]], [[1], [1]], [[0], [1]], [[1], [0]], [[1, 1], [1, 1]], [[0, 0, 0], [0, 0, 0]], [[3, 1, 1], [1, 2, 2]]];
    for (const [n, hi] of [[5, 5], [20, 20], [100, 100], [1000, 1000], [1000, 10], [1000, 1]]) {
      const cost = arr(r, n, 0, hi);
      const gas = cost.map((c) => Math.max(0, Math.min(1000, c + int(r, -hi, hi) / 1 | 0)));
      tests.push([gas, cost]);
      // guaranteed feasible: rotate a balanced circuit
      const g2 = cost.map((c) => c);
      const k = int(r, 0, n - 1);
      const g3 = g2.slice(k).concat(g2.slice(0, k));
      tests.push([g3.map((x, i) => Math.min(1000, x + (i === 0 ? 1 : 0))), cost]);
    }
    return tests;
  },
};
