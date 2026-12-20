import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'count-bridges',
  title: 'Count the Critical Roads',
  topic: 'graphs',
  difficulty: 'hard',
  tags: ['graph', 'dfs', 'low-link', 'bridges'],
  description: `There are \`n\` servers labelled \`0\` to \`n - 1\`, linked by undirected cables \`edges\`, where \`edges[i] = [a, b]\`. The network may be split into several separate parts.

A cable is **critical** (a *bridge*) if removing it increases the number of connected parts of the network. Return how many critical cables the network has.`,
  constraints: ['1 <= n <= 500', '0 <= edges.length <= 2000', '0 <= a, b < n and a != b', 'No pair of servers is joined by more than one cable'],
  signature: { name: 'countBridges', params: [{ name: 'n', type: 'int' }, { name: 'edges', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [4, [[0, 1], [1, 2], [2, 0], [1, 3]]], explanation: 'The triangle 0-1-2 has no critical cable, but cable 1-3 is the only link to server 3.' },
    { args: [2, [[0, 1]]], explanation: 'Removing the only cable splits the network in two.' },
    { args: [3, [[0, 1], [1, 2], [2, 0]]], explanation: 'In a cycle every cable has an alternative route.' },
  ],
  hints: [
    'Brute force: remove each cable and recount the components. That is O(E * (V + E)); can you do it in one pass?',
    'In a DFS, give every vertex a discovery time and compute low[v], the earliest discovery time reachable from the subtree of v using at most one back edge.',
    'A tree edge (u, v) is a bridge when low[v] > disc[u]. Skip the edge back to the parent; edges are unique so you can skip it by parent vertex.',
  ],
  approach: `Tarjan's bridge-finding. Run DFS from every unvisited vertex, recording disc[v] (discovery order) and low[v]. For a tree edge u -> v, after exploring v set low[u] = min(low[u], low[v]); if low[v] > disc[u], nothing in v's subtree can reach u or above except through this edge, so it is a bridge. For a back edge to an already visited non-parent vertex w, set low[u] = min(low[u], disc[w]). Count bridges over all components. Recursion depth is at most n = 500.`,
  timeComplexity: 'O(V + E)',
  spaceComplexity: 'O(V + E)',
  solve([n, edges]) {
    const g = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) { g[a].push(b); g[b].push(a); }
    const disc = new Array(n).fill(-1);
    const low = new Array(n).fill(0);
    let t = 0;
    let bridges = 0;
    const dfs = (u, p) => {
      disc[u] = low[u] = t++;
      for (const v of g[u]) {
        if (v === p) continue;
        if (disc[v] === -1) { dfs(v, u); low[u] = Math.min(low[u], low[v]); if (low[v] > disc[u]) bridges++; } else low[u] = Math.min(low[u], disc[v]);
      }
    };
    for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i, -1);
    return bridges;
  },
  brute([n, edges]) {
    const comps = (skip) => {
      const parent = Array.from({ length: n }, (_, i) => i);
      const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
      let c = n;
      edges.forEach(([a, b], i) => { if (i === skip) return; const x = find(a); const y = find(b); if (x !== y) { parent[x] = y; c--; } });
      return c;
    };
    const base = comps(-1);
    let cnt = 0;
    for (let i = 0; i < edges.length; i++) if (comps(i) > base) cnt++;
    return cnt;
  },
  hidden() {
    const r = rng(6108);
    const tests = [[1, []], [2, []], [2, [[0, 1]]], [4, [[0, 1], [1, 2], [2, 0], [1, 3]]], [3, [[0, 1], [1, 2], [2, 0]]], [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], [6, [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]]], [6, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3]]]];
    for (const [n, m] of [[8, 9], [20, 22], [60, 70], [150, 160], [300, 310], [500, 499], [500, 700], [500, 1500], [500, 2000], [500, 250]]) {
      const set = new Set();
      // random forest-ish backbone, then extra random edges
      const tree = Math.min(m, n - 1);
      for (let v = 1; v <= tree; v++) { const u = int(r, 0, v - 1); set.add(`${u},${v}`); }
      while (set.size < m) {
        const a = int(r, 0, n - 1);
        const b = int(r, 0, n - 1);
        if (a === b) continue;
        set.add(a < b ? `${a},${b}` : `${b},${a}`);
      }
      const perm = shuffle(r, Array.from({ length: n }, (_, i) => i));
      tests.push([n, shuffle(r, [...set].map((e) => e.split(',').map(Number).map((x) => perm[x])))]);
    }
    return tests;
  },
};
