import { rng, int } from '../lib.js';

export default {
  slug: 'is-bipartite-graph',
  title: 'Two-Colorable Graph',
  topic: 'graphs',
  difficulty: 'medium',
  tags: ['graph', 'bfs', 'dfs', 'bipartite'],
  description: `You are given an undirected graph with \`n\` nodes labelled \`0\` to \`n - 1\` and a list of \`edges\`, where \`edges[i] = [a, b]\` connects nodes \`a\` and \`b\`. The graph may be disconnected.

Return \`true\` if the graph is **bipartite**: its nodes can be split into two groups so that every edge connects a node of one group to a node of the other group. Otherwise return \`false\`. Equivalently, the nodes can be colored with two colors so that no edge joins two nodes of the same color.`,
  constraints: ['1 <= n <= 2000', '0 <= edges.length <= 5000', 'edges[i].length == 2', '0 <= a, b < n and a != b', 'There may be repeated edges'],
  signature: { name: 'isBipartite', params: [{ name: 'n', type: 'int' }, { name: 'edges', type: 'int[][]' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [4, [[0, 1], [1, 2], [2, 3], [3, 0]]], explanation: 'A square: color 0 and 2 red, 1 and 3 blue.' },
    { args: [3, [[0, 1], [1, 2], [2, 0]]], explanation: 'A triangle is an odd cycle and cannot be two-colored.' },
    { args: [5, []], explanation: 'With no edges any coloring works.' },
  ],
  hints: [
    'Try to color the graph with two colors. When you color a node, all of its neighbours must get the other color.',
    'Use BFS or DFS from every unvisited node, because the graph may have several components.',
    'If you ever see an edge whose two ends already have the same color, the answer is false.',
  ],
  approach: `Build adjacency lists. For every uncolored node, start a BFS, give it color 0, and give each newly discovered neighbour the opposite color. If a neighbour is already colored with the same color as the current node, there is an odd cycle, so return false. If every component can be colored, return true. A graph is bipartite exactly when it has no cycle of odd length.`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m)',
  solve([n, edges]) {
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
    const color = new Array(n).fill(-1);
    for (let s = 0; s < n; s++) {
      if (color[s] !== -1) continue;
      color[s] = 0;
      const q = [s];
      for (let qi = 0; qi < q.length; qi++) {
        const u = q[qi];
        for (const v of adj[u]) {
          if (color[v] === -1) { color[v] = 1 - color[u]; q.push(v); } else if (color[v] === color[u]) return false;
        }
      }
    }
    return true;
  },
  brute([n, edges]) {
    // union-find with parity: parity[x] = color of x relative to its root
    const parent = Array.from({ length: n }, (_, i) => i);
    const par = new Array(n).fill(0);
    const find = (x) => {
      if (parent[x] === x) return [x, 0];
      const [root, p] = find(parent[x]);
      parent[x] = root;
      par[x] ^= p;
      return [root, par[x]];
    };
    for (const [a, b] of edges) {
      const [ra, pa] = find(a);
      const [rb, pb] = find(b);
      if (ra === rb) { if (pa === pb) return false; } else { parent[ra] = rb; par[ra] = pa ^ pb ^ 1; }
    }
    return true;
  },
  hidden() {
    const r = rng(5046);
    const tests = [[1, []], [2, [[0, 1]]], [2, [[0, 1], [1, 0]]], [3, [[0, 1], [1, 2], [2, 0]]], [4, [[0, 1], [1, 2], [2, 3], [3, 0]]], [5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]], [6, [[0, 1], [2, 3], [4, 5]]], [6, [[0, 1], [1, 2], [3, 4], [4, 5], [5, 3]]], [4, [[0, 1], [0, 2], [0, 3]]], [4, [[0, 1], [1, 2], [2, 0], [3, 3 - 1]]]];
    for (const [n, m] of [[8, 8], [40, 50], [300, 320], [1000, 800], [2000, 2500]]) {
      // guaranteed bipartite: random edges only across a random split
      const side = Array.from({ length: n }, () => int(r, 0, 1));
      const bip = [];
      while (bip.length < m) { const a = int(r, 0, n - 1); const b = int(r, 0, n - 1); if (a !== b && side[a] !== side[b]) bip.push([a, b]); }
      tests.push([n, bip]);
      // same graph plus one same-side edge (usually breaks it when it closes an odd cycle)
      const same = []; for (let a = 0; a < n && same.length < 1; a++) for (let b = a + 1; b < n && same.length < 1; b++) if (side[a] === side[b]) same.push([a, b]);
      tests.push([n, same.length ? [...bip, ...same] : bip]);
      tests.push([n, Array.from({ length: m }, () => [int(r, 0, n - 1), (int(r, 1, n - 1))]).map(([a, d]) => [a, (a + d) % n])]);
    }
    return tests;
  },
};
