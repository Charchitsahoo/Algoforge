import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'shortest-route-visit-all',
  title: 'Visit Every Node',
  topic: 'graphs',
  difficulty: 'hard',
  tags: ['graph', 'bfs', 'bitmask'],
  description: `You are given an undirected, connected graph with \`n\` nodes labelled \`0\` to \`n - 1\`. \`graph[i]\` is the list of nodes adjacent to node \`i\`.

Return the **length of the shortest walk** (number of edges) that visits **every node at least once**. You may start and stop at any node, and you may revisit nodes and reuse edges.`,
  constraints: ['1 <= n <= 12', 'graph[i] does not contain i', 'If graph[a] contains b then graph[b] contains a', 'The graph is connected', 'No duplicate entries in graph[i]'],
  signature: { name: 'shortestPathLength', params: [{ name: 'graph', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[1, 2, 3], [0], [0], [0]]], explanation: 'A walk such as 1 -> 0 -> 2 -> 0 -> 3 uses 4 edges.' },
    { args: [[[1], [0, 2, 4], [1, 3, 4], [2], [1, 2]]], explanation: 'The walk 0 -> 1 -> 4 -> 2 -> 3 visits every node in 4 edges.' },
    { args: [[[]]], explanation: 'A single node is already fully visited with zero moves.' },
  ],
  hints: [
    'A state must remember which nodes have been visited, not just the current node. With n <= 12 a bitmask fits.',
    'Start a BFS from all nodes at once, with state (node, mask) beginning as (i, 1 << i) at distance 0.',
    'The first time you reach a state whose mask has all n bits set, the distance is the answer.',
  ],
  approach: `BFS over states (node, visitedMask). Seed the queue with (i, 1<<i) for every i at distance 0. From (u, mask), moving to a neighbor v gives state (v, mask | 1<<v) at distance + 1. Because every move costs one edge, the first state with mask == (1<<n) - 1 is reached with the minimum length. There are at most n * 2^n states and each has up to n transitions.`,
  timeComplexity: 'O(2^n * n^2)',
  spaceComplexity: 'O(2^n * n)',
  solve([graph]) {
    const n = graph.length;
    const full = (1 << n) - 1;
    const dist = new Int32Array(n << n).fill(-1);
    const q = [];
    for (let i = 0; i < n; i++) { dist[(1 << i) * n + i] = 0; q.push([i, 1 << i]); }
    for (let h = 0; h < q.length; h++) {
      const [u, mask] = q[h];
      const d = dist[mask * n + u];
      if (mask === full) return d;
      for (const v of graph[u]) {
        const nm = mask | (1 << v);
        if (dist[nm * n + v] === -1) { dist[nm * n + v] = d + 1; q.push([v, nm]); }
      }
    }
    return 0;
  },
  brute([graph]) {
    const n = graph.length;
    if (n === 1) return 0;
    const INF = 1e9;
    const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
    graph.forEach((adj, i) => adj.forEach((j) => { d[i][j] = 1; }));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
    const dp = Array.from({ length: 1 << n }, () => new Array(n).fill(INF));
    for (let i = 0; i < n; i++) dp[1 << i][i] = 0;
    for (let mask = 1; mask < 1 << n; mask++) for (let u = 0; u < n; u++) {
      if (dp[mask][u] >= INF) continue;
      for (let v = 0; v < n; v++) if (!(mask & (1 << v)) && dp[mask][u] + d[u][v] < dp[mask | (1 << v)][v]) dp[mask | (1 << v)][v] = dp[mask][u] + d[u][v];
    }
    return Math.min(...dp[(1 << n) - 1]);
  },
  hidden() {
    const r = rng(6111);
    const tests = [[[[1, 2, 3], [0], [0], [0]]], [[[1], [0, 2, 4], [1, 3, 4], [2], [1, 2]]], [[[]]], [[[1], [0]]], [[[1, 2], [0, 2], [0, 1]]], [[[1], [0, 2], [1, 3], [2, 4], [3]]], [[[1, 2, 3, 4], [0], [0], [0], [0]]]];
    for (const [n, extra] of [[4, 1], [5, 2], [6, 0], [7, 3], [8, 2], [9, 0], [10, 4], [11, 3], [12, 0], [12, 2], [12, 6], [12, 20]]) {
      const set = new Set();
      for (let v = 1; v < n; v++) set.add(`${int(r, 0, v - 1)},${v}`);
      let added = 0;
      while (added < extra) {
        const a = int(r, 0, n - 1);
        const b = int(r, 0, n - 1);
        if (a === b) continue;
        const key = a < b ? `${a},${b}` : `${b},${a}`;
        if (!set.has(key)) { set.add(key); added++; }
        if (set.size >= (n * (n - 1)) / 2) break;
      }
      const perm = shuffle(r, Array.from({ length: n }, (_, i) => i));
      const adj = Array.from({ length: n }, () => []);
      for (const e of set) { const [a, b] = e.split(',').map(Number); adj[perm[a]].push(perm[b]); adj[perm[b]].push(perm[a]); }
      tests.push([adj.map((l) => l.sort((x, y) => x - y))]);
    }
    return tests;
  },
};
