import { rng, int } from '../lib.js';

export default {
  slug: 'connected-groups',
  title: 'Count Connected Groups',
  topic: 'graphs',
  difficulty: 'medium',
  tags: ['graph', 'union-find', 'dfs', 'bfs'],
  description: `There are \`n\` cities numbered \`0\` to \`n - 1\`. The array \`edges\` lists roads, where \`edges[i] = [a, b]\` means there is a two-way road between city \`a\` and city \`b\`.

Two cities are in the same **group** if you can travel from one to the other using roads (possibly through other cities). Return the number of groups. A city with no roads is a group by itself.`,
  constraints: ['1 <= n <= 2000', '0 <= edges.length <= 5000', 'edges[i].length == 2', '0 <= a, b < n', 'Roads may repeat, and a road may connect a city to itself.'],
  signature: { name: 'countConnectedGroups', params: [{ name: 'n', type: 'int' }, { name: 'edges', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [5, [[0, 1], [1, 2], [3, 4]]], explanation: 'Cities {0,1,2} and {3,4} form two groups.' },
    { args: [4, []], explanation: 'No roads: every city is its own group, so 4.' },
    { args: [3, [[0, 1], [1, 2], [2, 0]]], explanation: 'All cities are connected.' },
  ],
  hints: [
    'Start with every city as its own group and merge groups whenever a road connects them.',
    'A union-find (disjoint set) structure merges and looks up groups in nearly constant time.',
    'Every successful merge reduces the group count by one. Alternatively, run DFS/BFS from each unvisited city and count the runs.',
  ],
  approach: `Use union-find with path compression and union by size. Begin with \`n\` groups. For each road, find the roots of its endpoints; if they differ, link them and decrease the group count. Roads inside an existing group and self-loops change nothing. The remaining count is the answer. A DFS or BFS over an adjacency list, counting how many times a new traversal starts, is an equivalent alternative.`,
  timeComplexity: 'O((n + m) * alpha(n))',
  spaceComplexity: 'O(n)',
  solve([n, edges]) {
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    let groups = n;
    for (const [a, b] of edges) {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) { parent[ra] = rb; groups--; }
    }
    return groups;
  },
  brute([n, edges]) {
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
    const seen = new Array(n).fill(false);
    let groups = 0;
    for (let s = 0; s < n; s++) {
      if (seen[s]) continue;
      groups++;
      const stack = [s];
      seen[s] = true;
      while (stack.length) for (const v of adj[stack.pop()]) if (!seen[v]) { seen[v] = true; stack.push(v); }
    }
    return groups;
  },
  hidden() {
    const r = rng(3201);
    const tests = [[1, []], [2, []], [2, [[0, 1]]], [5, [[0, 1], [1, 2], [3, 4]]], [4, []], [3, [[0, 1], [1, 2], [2, 0]]], [3, [[1, 1]]], [4, [[0, 1], [0, 1], [1, 0]]], [6, [[0, 5], [1, 4], [2, 3]]], [7, [[0, 1], [2, 3], [4, 5], [5, 6], [6, 4]]]];
    for (const [n, m] of [[10, 6], [50, 30], [300, 150], [1000, 700], [2000, 1200], [2000, 5000], [2000, 100]]) tests.push([n, Array.from({ length: m }, () => [int(r, 0, n - 1), int(r, 0, n - 1)])]);
    tests.push([2000, Array.from({ length: 1999 }, (_, i) => [i, i + 1])]);
    return tests;
  },
};
