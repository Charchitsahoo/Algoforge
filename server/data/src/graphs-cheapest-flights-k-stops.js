import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'cheapest-flights-k-stops',
  title: 'Cheapest Flight With Limited Stops',
  topic: 'graphs',
  difficulty: 'hard',
  tags: ['graph', 'shortest-path', 'bellman-ford', 'dp'],
  description: `There are \`n\` cities labelled \`0\` to \`n - 1\`. You are given \`flights\`, where \`flights[i] = [from, to, price]\` is a **one-way** flight.

Return the **cheapest price** to travel from \`src\` to \`dst\` using **at most \`k\` stops** (intermediate cities, so at most \`k + 1\` flights). If there is no such route, return \`-1\`.`,
  constraints: ['1 <= n <= 100', '0 <= flights.length <= n * (n - 1) / 2', 'flights[i].length == 3', '0 <= from, to < n and from != to', '1 <= price <= 10^4', 'There is at most one flight from a city to another city', '0 <= src, dst, k < n and src != dst'],
  signature: { name: 'findCheapestPrice', params: [{ name: 'n', type: 'int' }, { name: 'flights', type: 'int[][]' }, { name: 'src', type: 'int' }, { name: 'dst', type: 'int' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], explanation: '0 -> 1 -> 3 costs 700 with one stop; the cheaper 0 -> 1 -> 2 -> 3 (400) needs two stops.' },
    { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1], explanation: '0 -> 1 -> 2 costs 200 with one stop.' },
    { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], explanation: 'With no stops only the direct flight (500) is allowed.' },
  ],
  hints: [
    'Plain Dijkstra can fail because the cheapest route might use too many stops. Keep the number of flights used as part of the state.',
    'Let best[j][v] be the cheapest cost to reach v using at most j flights.',
    'Run k + 1 rounds of relaxation; in each round, relax every flight using only the values from the previous round.',
  ],
  approach: `Bellman-Ford limited to k + 1 rounds. Keep dist[v] = cheapest known cost to v, initially 0 at src and infinity elsewhere. In each of k + 1 rounds, copy dist into next, and for every flight (u, v, w) with dist[u] finite set next[v] = min(next[v], dist[u] + w). Using the copy ensures a round extends paths by exactly one flight. After the rounds, dist[dst] is the answer, or -1 if it is still infinite.`,
  timeComplexity: 'O(k * E)',
  spaceComplexity: 'O(n)',
  solve([n, flights, src, dst, k]) {
    const INF = 1e18;
    let dist = new Array(n).fill(INF);
    dist[src] = 0;
    for (let round = 0; round <= k; round++) {
      const next = [...dist];
      for (const [u, v, w] of flights) if (dist[u] < INF && dist[u] + w < next[v]) next[v] = dist[u] + w;
      dist = next;
    }
    return dist[dst] >= INF ? -1 : dist[dst];
  },
  brute([n, flights, src, dst, k]) {
    // Dijkstra over states (city, flights used) with a tiny binary heap
    const g = Array.from({ length: n }, () => []);
    for (const [u, v, w] of flights) g[u].push([v, w]);
    const heap = [];
    const push = (x) => { heap.push(x); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1; const rr = l + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (rr < heap.length && heap[rr][0] < heap[m][0]) m = rr; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const seen = new Set();
    push([0, src, 0]);
    while (heap.length) {
      const [c, v, used] = pop();
      if (v === dst) return c;
      const key = v * 1000 + used;
      if (seen.has(key)) continue;
      seen.add(key);
      if (used > k) continue;
      for (const [w, p] of g[v]) push([c + p, w, used + 1]);
    }
    return -1;
  },
  hidden() {
    const r = rng(6107);
    const tests = [[4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1], [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], [2, [], 0, 1, 1], [2, [[1, 0, 5]], 0, 1, 1], [3, [[0, 1, 1], [1, 2, 1]], 0, 2, 0], [3, [[0, 1, 1], [1, 2, 1]], 0, 2, 1], [5, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [0, 4, 100]], 0, 4, 2]];
    for (const [n, m, k] of [[6, 10, 1], [10, 30, 2], [20, 100, 3], [40, 400, 5], [60, 800, 10], [100, 3000, 3], [100, 4000, 50], [100, 500, 99], [100, 200, 1]]) {
      const set = new Set();
      while (set.size < m) {
        const a = int(r, 0, n - 1);
        const b = int(r, 0, n - 1);
        if (a !== b) set.add(`${a},${b}`);
      }
      const flights = shuffle(r, [...set].map((e) => [...e.split(',').map(Number), int(r, 1, 10000)]));
      const src = int(r, 0, n - 1);
      let dst = int(r, 0, n - 1);
      if (dst === src) dst = (src + 1) % n;
      tests.push([n, flights, src, dst, k]);
    }
    return tests;
  },
};
