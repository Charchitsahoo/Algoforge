import { rng, int, shuffle } from '../lib.js';

export default {
  slug: 'swim-in-rising-water',
  title: 'Swim in Rising Water',
  topic: 'graphs',
  difficulty: 'hard',
  tags: ['graph', 'shortest-path', 'binary-search', 'heap'],
  description: `You are given an \`n x n\` grid \`elevation\` where \`elevation[i][j]\` is the height of the platform at that cell. The values form a permutation of \`0\` to \`n * n - 1\`, so every height is different.

At time \`t\` the water level everywhere is \`t\`. You may swim from a cell to a neighbouring cell (up, down, left or right) if **both** cells have height at most \`t\`. You can swim any distance in zero time while the condition holds.

You start at the top-left cell \`(0, 0)\` and want to reach the bottom-right cell \`(n - 1, n - 1)\`. Return the **least time** \`t\` at which this is possible.`,
  constraints: ['1 <= n <= 40', 'elevation is a permutation of the integers 0 .. n * n - 1'],
  signature: { name: 'swimInRisingWater', params: [{ name: 'elevation', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[0, 2], [1, 3]]], explanation: 'The destination has height 3, so you cannot stand on it before time 3. At time 3 every cell is under water and the path is open.' },
    { args: [[[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]], explanation: 'You must wait until time 16 so that a path along the spiral exists.' },
    { args: [[[0]]], explanation: 'You are already at the destination at time 0.' },
  ],
  hints: [
    'The answer is the smallest possible value of the highest platform on any path from the start to the end.',
    'Run Dijkstra with the path cost defined as the maximum height seen so far (instead of the sum).',
    'Alternatively, binary search on t and check with BFS whether the end is reachable using only cells of height <= t.',
  ],
  approach: `This is a minimax path problem. Run a Dijkstra-style search from (0,0) with a min-heap keyed by the largest height on the path so far. Pop the cheapest cell, and for each unvisited neighbour push (max(current cost, neighbour height), neighbour). When the destination is popped, its cost is the answer. Another approach: binary search on t from max(start, end) up to n*n - 1, using BFS to test whether (n-1, n-1) is reachable with only cells of height at most t.`,
  timeComplexity: 'O(n^2 log n)',
  spaceComplexity: 'O(n^2)',
  solve([g]) {
    const n = g.length;
    // simple binary-heap Dijkstra on max-height cost
    const heap = [[g[0][0], 0, 0]];
    const less = (a, b) => a[0] < b[0];
    const push = (x) => { heap.push(x); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (!less(heap[i], heap[p])) break; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; } };
    const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1; const r = l + 1; let m = i; if (l < heap.length && less(heap[l], heap[m])) m = l; if (r < heap.length && less(heap[r], heap[m])) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const seen = Array.from({ length: n }, () => new Array(n).fill(false));
    for (;;) {
      const [cost, i, j] = pop();
      if (seen[i][j]) continue;
      seen[i][j] = true;
      if (i === n - 1 && j === n - 1) return cost;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di;
        const b = j + dj;
        if (a >= 0 && a < n && b >= 0 && b < n && !seen[a][b]) push([Math.max(cost, g[a][b]), a, b]);
      }
    }
  },
  brute([g]) {
    const n = g.length;
    const reach = (t) => {
      if (g[0][0] > t) return false;
      const seen = Array.from({ length: n }, () => new Array(n).fill(false));
      const st = [[0, 0]];
      seen[0][0] = true;
      while (st.length) {
        const [i, j] = st.pop();
        if (i === n - 1 && j === n - 1) return true;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a = i + di;
          const b = j + dj;
          if (a >= 0 && a < n && b >= 0 && b < n && !seen[a][b] && g[a][b] <= t) { seen[a][b] = true; st.push([a, b]); }
        }
      }
      return false;
    };
    for (let t = 0; t < n * n; t++) if (reach(t)) return t;
    return undefined;
  },
  hidden() {
    const r = rng(5047);
    const grid = (n) => { const flat = shuffle(r, Array.from({ length: n * n }, (_, i) => i)); return Array.from({ length: n }, (_, i) => flat.slice(i * n, (i + 1) * n)); };
    const tests = [[[[0]]], [[[0, 1], [2, 3]]], [[[0, 2], [1, 3]]], [[[3, 2], [0, 1]]], [[[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]], [[[0, 1, 2], [3, 4, 5], [6, 7, 8]]], [[[8, 7, 6], [5, 4, 3], [2, 1, 0]]], [[[0, 8, 7], [1, 2, 6], [3, 4, 5]]]];
    for (const n of [3, 4, 6, 10, 20, 30, 40]) { tests.push([grid(n)]); tests.push([grid(n)]); }
    // a snaking corridor of low heights through high ground
    const n = 25;
    const g = Array.from({ length: n }, () => new Array(n).fill(-1));
    let low = 0;
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const j = i % 2 === 0 ? k : n - 1 - k; g[i][j] = low++; }
    tests.push([g]);
    return tests;
  },
};
