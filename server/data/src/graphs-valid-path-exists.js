import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'valid-path-exists',
  title: 'Is There a Route?',
  topic: 'graphs',
  difficulty: 'easy',
  tags: ['graph', 'bfs', 'dfs', 'union-find'],
  description: `There is an **undirected** graph with \`n\` vertices labelled \`0\` to \`n - 1\`. The edges are given as \`edges\`, where \`edges[i] = [a, b]\` connects vertex \`a\` with vertex \`b\`.

Return \`true\` if there is a path from \`source\` to \`destination\`, and \`false\` otherwise. A vertex is always reachable from itself.`,
  constraints: ['1 <= n <= 2000', '0 <= edges.length <= 5000', '0 <= a, b < n and a != b', '0 <= source, destination < n', 'No pair of vertices is connected by more than one edge'],
  signature: { name: 'validPath', params: [{ name: 'n', type: 'int' }, { name: 'edges', type: 'int[][]' }, { name: 'source', type: 'int' }, { name: 'destination', type: 'int' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [3, [[0, 1], [1, 2], [2, 0]], 0, 2], explanation: 'The vertices 0, 1 and 2 form a triangle, so 0 reaches 2 directly.' },
    { args: [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5], explanation: 'Vertices {0,1,2} and {3,4,5} are two separate components.' },
    { args: [1, [], 0, 0], explanation: 'A vertex always reaches itself.' },
  ],
  hints: [
    'Build an adjacency list first.',
    'Start from source and visit everything reachable, marking vertices as visited so you never process one twice.',
    'Either BFS with a queue or DFS with a stack works; stop early if you reach destination.',
  ],
  approach: `Build adjacency lists and run a breadth-first search from the source, marking vertices visited when they are first pushed. If the destination is ever visited the answer is true; if the queue empties first, it is false. Union-find gives the same answer by merging edge endpoints and comparing the roots of source and destination.`,
  timeComplexity: 'O(n + m)',
  spaceComplexity: 'O(n + m)',
  solve([n, edges, s, d]) {
    const g = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) { g[a].push(b); g[b].push(a); }
    const seen = new Array(n).fill(false);
    seen[s] = true;
    const q = [s];
    for (let h = 0; h < q.length; h++) for (const w of g[q[h]]) if (!seen[w]) { seen[w] = true; q.push(w); }
    return seen[d];
  },
  brute([n, edges, s, d]) {
    const reach = new Array(n).fill(false);
    reach[s] = true;
    let changed = true;
    while (changed) {
      changed = false;
      for (const [a, b] of edges) {
        if (reach[a] && !reach[b]) { reach[b] = true; changed = true; }
        if (reach[b] && !reach[a]) { reach[a] = true; changed = true; }
      }
    }
    return reach[d];
  },
  hidden() {
    const r = rng(6101);
    const tests = [[1, [], 0, 0], [2, [], 0, 1], [2, [[0, 1]], 0, 1], [2, [[1, 0]], 1, 0], [3, [[0, 1], [1, 2], [2, 0]], 0, 2], [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5], [4, [[0, 1], [2, 3]], 0, 3], [5, [[0, 1], [1, 2], [2, 3], [3, 4]], 4, 0]];
    for (const [n, m] of [[10, 8], [50, 40], [300, 280], [1000, 900], [2000, 1900], [2000, 2500], [2000, 5000], [1500, 600]]) {
      const set = new Set();
      while (set.size < m && set.size < (n * (n - 1)) / 2) {
        const a = int(r, 0, n - 1);
        const b = int(r, 0, n - 1);
        if (a === b) continue;
        set.add(a < b ? `${a},${b}` : `${b},${a}`);
      }
      const edges = shuffle(r, [...set].map((e) => e.split(',').map(Number)));
      tests.push([n, edges, int(r, 0, n - 1), int(r, 0, n - 1)]);
    }
    // a long path: reachable end to end
    const p = [];
    for (let i = 0; i < 1999; i++) p.push([i, i + 1]);
    tests.push([2000, p, 0, 1999]);
    return tests;
  },
};
