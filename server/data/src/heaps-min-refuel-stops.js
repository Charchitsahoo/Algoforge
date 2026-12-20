import { rng, int } from '../lib.js';

export default {
  slug: 'min-refuel-stops',
  title: 'Fewest Refueling Stops',
  topic: 'heaps-greedy',
  difficulty: 'hard',
  tags: ['heap', 'greedy', 'dp'],
  description: `A car travels from position \`0\` to position \`target\` along a line. It starts with \`startFuel\` units of fuel and uses **1 unit per unit of distance**.

\`stations[i] = [position, fuel]\` describes a gas station at \`position\` (strictly increasing, all less than \`target\`) with \`fuel\` units available. When the car reaches a station it may stop and take **all** of that station's fuel (there is no limit on tank size). Reaching a station or the target with exactly 0 fuel is allowed.

Return the **minimum number of refueling stops** needed to reach \`target\`, or \`-1\` if it is impossible.`,
  constraints: ['1 <= target, startFuel <= 10^6', '0 <= stations.length <= 500', '0 < position_i < position_{i+1} < target', '1 <= fuel_i <= 10^6'],
  signature: { name: 'minRefuelStops', params: [{ name: 'target', type: 'int' }, { name: 'startFuel', type: 'int' }, { name: 'stations', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [1, 1, []], explanation: 'The car already has enough fuel to reach the target.' },
    { args: [100, 1, [[10, 100]]], explanation: 'The car cannot even reach the first station at distance 10.' },
    { args: [100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]], explanation: 'Taking the 60 at position 10 and the 40 at position 60 lets the car reach 110, which covers the target. One stop alone is not enough.' },
  ],
  hints: [
    'You never need to decide to refuel the moment you pass a station. Decide later, when you run out.',
    'While driving, remember the fuel amounts of stations you passed. When you cannot reach the next point, retroactively take the largest one you passed.',
    'Use a max-heap of passed stations\' fuel. Count each time you pop from it. If the heap is empty and you still cannot go on, return -1.',
  ],
  approach: `Greedy with a max-heap. Keep reach = startFuel (the farthest position reachable with the fuel taken so far). Walk through stations in order (and finally the target as an extra point). For each point at distance d, while reach < d: if the heap is empty return -1; otherwise pop the largest fuel from stations already passed, add it to reach, and count one stop. Then push the current station's fuel. Taking the biggest passed station whenever you are stuck minimizes the number of stops.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([target, startFuel, stations]) {
    const h = [];
    const push = (x) => { h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p] >= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
    const pop = () => { const top = h[0]; const last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1; const rr = l + 1; if (l < h.length && h[l] > h[m]) m = l; if (rr < h.length && h[rr] > h[m]) m = rr; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
    let reach = startFuel;
    let stops = 0;
    for (const [pos, fuel] of [...stations, [target, 0]]) {
      while (reach < pos) {
        if (!h.length) return -1;
        reach += pop();
        stops++;
      }
      push(fuel);
    }
    return stops;
  },
  brute([target, startFuel, stations]) {
    const n = stations.length;
    // dp[i] = farthest distance reachable using exactly i stops
    const dp = new Array(n + 1).fill(-1);
    dp[0] = startFuel;
    for (let s = 0; s < n; s++) for (let t = s; t >= 0; t--) if (dp[t] >= stations[s][0]) dp[t + 1] = Math.max(dp[t + 1], dp[t] + stations[s][1]);
    for (let i = 0; i <= n; i++) if (dp[i] >= target) return i;
    return -1;
  },
  hidden() {
    const r = rng(6307);
    const tests = [[1, 1, []], [100, 1, [[10, 100]]], [100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]], [100, 50, [[25, 50]]], [100, 25, [[25, 50]]], [100, 50, [[50, 50]]], [10, 3, [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1]]], [1000, 1, [[1, 1000]]]];
    for (const [target, fuel, cnt, maxF] of [[50, 10, 10, 15], [1000, 100, 30, 150], [100000, 5000, 100, 8000], [1000000, 100000, 500, 40000], [1000000, 1000, 500, 5000], [1000000, 1000000, 500, 1], [1000000, 1, 500, 1000000], [500000, 10000, 200, 30000]]) {
      const set = new Set();
      while (set.size < Math.min(cnt, target - 1)) set.add(int(r, 1, target - 1));
      const pos = [...set].sort((x, y) => x - y);
      tests.push([target, fuel, pos.map((p) => [p, int(r, 1, maxF)])]);
    }
    return tests;
  },
};
