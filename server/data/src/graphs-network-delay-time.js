import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'network-delay-time',
  title: 'Network Delay Time',
  topic: 'graphs',
  difficulty: 'medium',
  tags: ['graph', 'dijkstra', 'shortest-path'],
  description: `A network has \`n\` nodes labelled \`1\` to \`n\`. You are given \`times\`, where \`times[i] = [u, v, w]\` means a signal sent from node \`u\` reaches node \`v\` after \`w\` time units (a **directed** link).

A signal is sent from node \`k\` at time 0. Return the **minimum time** until **all** \`n\` nodes have received it, or \`-1\` if some node can never receive it.`,
  constraints: ['1 <= k <= n <= 100', '0 <= times.length <= 6000', 'times[i].length == 3', '1 <= u, v <= n and u != v', '0 <= w <= 100', 'All pairs (u, v) are different'],
  signature: { name: 'networkDelayTime', params: [{ name: 'times', type: 'int[][]' }, { name: 'n', type: 'int' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], explanation: 'Node 4 hears the signal last, at time 2 via 2 -> 3 -> 4.' },
    { args: [[[1, 2, 1]], 2, 1], explanation: 'Node 2 receives the signal after 1 unit.' },
    { args: [[[1, 2, 1]], 2, 2], explanation: 'Node 1 can never be reached from node 2.' },
  ],
  hints: [
    'The time for a node to hear the signal is its shortest-path distance from k.',
    'All weights are non-negative, so Dijkstra applies. With n <= 100 an O(n^2) version without a heap is fine.',
    'The answer is the maximum shortest distance; if any node is unreachable, return -1.',
  ],
  approach: `Run Dijkstra from k: keep dist[] with infinity everywhere except dist[k] = 0, and repeatedly pick the unfinished node with the smallest distance, finalize it, and relax its outgoing links. After all reachable nodes are finalized, if any distance is still infinity return -1, otherwise return the largest distance (the time the last node hears the signal).`,
  timeComplexity: 'O(n^2 + E)',
  spaceComplexity: 'O(n + E)',
  solve([times, n, k]) {
    const INF = 1e18;
    const g = Array.from({ length: n + 1 }, () => []);
    for (const [u, v, w] of times) g[u].push([v, w]);
    const dist = new Array(n + 1).fill(INF);
    const done = new Array(n + 1).fill(false);
    dist[k] = 0;
    for (let it = 0; it < n; it++) {
      let u = -1;
      for (let i = 1; i <= n; i++) if (!done[i] && (u === -1 || dist[i] < dist[u])) u = i;
      if (u === -1 || dist[u] >= INF) break;
      done[u] = true;
      for (const [v, w] of g[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
    let mx = 0;
    for (let i = 1; i <= n; i++) { if (dist[i] >= INF) return -1; mx = Math.max(mx, dist[i]); }
    return mx;
  },
  brute([times, n, k]) {
    const INF = 1e18;
    const d = new Array(n + 1).fill(INF);
    d[k] = 0;
    for (let r = 0; r < n; r++) for (const [u, v, w] of times) if (d[u] + w < d[v]) d[v] = d[u] + w;
    let mx = 0;
    for (let i = 1; i <= n; i++) { if (d[i] >= INF) return -1; mx = Math.max(mx, d[i]); }
    return mx;
  },
  hidden() {
    const r = rng(6109);
    const tests = [[[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], [[[1, 2, 1]], 2, 1], [[[1, 2, 1]], 2, 2], [[], 1, 1], [[], 2, 1], [[[1, 2, 0], [2, 3, 0]], 3, 1], [[[1, 2, 5], [1, 3, 1], [3, 2, 1]], 3, 1], [[[1, 2, 100], [2, 1, 100]], 2, 2]];
    for (const [n, m] of [[8, 14], [20, 60], [50, 300], [100, 500], [100, 2000], [100, 6000], [100, 120], [100, 99]]) {
      const set = new Set();
      while (set.size < Math.min(m, n * (n - 1))) {
        const a = int(r, 1, n);
        const b = int(r, 1, n);
        if (a !== b) set.add(`${a},${b}`);
      }
      const times = shuffle(r, [...set].map((e) => [...e.split(',').map(Number), int(r, 0, 100)]));
      tests.push([times, n, int(r, 1, n)]);
    }
    return tests;
  },
};
