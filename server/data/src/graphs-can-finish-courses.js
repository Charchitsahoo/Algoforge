import { rng, int } from '../lib.js';

export default {
  slug: 'can-finish-courses',
  title: 'Can All Courses Be Finished?',
  topic: 'graphs',
  difficulty: 'medium',
  tags: ['graph', 'topological-sort', 'cycle-detection'],
  description: `You must take \`numCourses\` courses, labelled \`0\` to \`numCourses - 1\`. Each entry \`prerequisites[i] = [a, b]\` means that course \`b\` must be completed **before** you can take course \`a\`.

Return \`true\` if it is possible to complete all the courses, and \`false\` if the prerequisites contain a circular dependency that makes it impossible.`,
  constraints: ['1 <= numCourses <= 1500', '0 <= prerequisites.length <= 3000', 'prerequisites[i].length == 2', '0 <= a, b < numCourses', 'A pair may appear more than once.'],
  signature: { name: 'canFinishCourses', params: [{ name: 'numCourses', type: 'int' }, { name: 'prerequisites', type: 'int[][]' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [2, [[1, 0]]], explanation: 'Take course 0, then course 1.' },
    { args: [2, [[1, 0], [0, 1]]], explanation: 'Each course needs the other first, a cycle, so it is impossible.' },
    { args: [4, [[1, 0], [2, 1], [3, 2]]], explanation: 'A simple chain 0 -> 1 -> 2 -> 3 works.' },
  ],
  hints: [
    'Draw an arrow b -> a for each prerequisite. All courses can be finished exactly when this directed graph has no cycle.',
    'Topological sorting (Kahn\'s algorithm) repeatedly takes courses with no remaining prerequisites.',
    'Count how many courses you could take. If it equals numCourses there is no cycle; otherwise a cycle blocks some courses.',
  ],
  approach: `Build the graph with an edge b -> a for each prerequisite and count each course's number of prerequisites (in-degree). Put every course with in-degree zero in a queue. Repeatedly remove a course from the queue, count it as taken, and decrease the in-degree of the courses it unlocks, enqueueing any that reach zero. If all courses were taken the order exists; if not, the leftover courses lie on or behind a cycle. A DFS with three colours detects cycles equally well.`,
  timeComplexity: 'O(V + E)',
  spaceComplexity: 'O(V + E)',
  solve([n, pre]) {
    const adj = Array.from({ length: n }, () => []);
    const indeg = new Array(n).fill(0);
    for (const [a, b] of pre) { adj[b].push(a); indeg[a]++; }
    const queue = [];
    for (let i = 0; i < n; i++) if (!indeg[i]) queue.push(i);
    let taken = 0;
    for (let qi = 0; qi < queue.length; qi++) {
      taken++;
      for (const v of adj[queue[qi]]) if (--indeg[v] === 0) queue.push(v);
    }
    return taken === n;
  },
  brute([n, pre]) {
    // depth-first search with white/grey/black colouring, written iteratively
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of pre) adj[b].push(a);
    const color = new Array(n).fill(0);
    for (let s = 0; s < n; s++) {
      if (color[s]) continue;
      const stack = [[s, 0]];
      color[s] = 1;
      while (stack.length) {
        const top = stack[stack.length - 1];
        const [u, i] = top;
        if (i < adj[u].length) {
          top[1]++;
          const v = adj[u][i];
          if (color[v] === 1) return false;
          if (color[v] === 0) { color[v] = 1; stack.push([v, 0]); }
        } else { color[u] = 2; stack.pop(); }
      }
    }
    return true;
  },
  hidden() {
    const r = rng(3202);
    const tests = [[1, []], [2, [[1, 0]]], [2, [[1, 0], [0, 1]]], [4, [[1, 0], [2, 1], [3, 2]]], [3, [[0, 0]]], [3, [[1, 0], [1, 0]]], [3, [[1, 0], [2, 0], [2, 1]]], [4, [[1, 0], [2, 1], [3, 2], [1, 3]]], [5, []], [3, [[0, 1], [1, 2], [2, 0]]]];
    // acyclic: edges only from a higher rank to a lower rank in a random ordering
    const dag = (n, m) => { const order = Array.from({ length: n }, (_, i) => i).sort(() => r() - 0.5); const rank = new Array(n); order.forEach((c, i) => { rank[c] = i; }); const e = []; for (let k = 0; k < m; k++) { const x = int(r, 0, n - 1); const y = int(r, 0, n - 1); if (x === y) continue; e.push(rank[x] > rank[y] ? [x, y] : [y, x]); } return e; };
    for (const [n, m] of [[10, 12], [100, 200], [800, 2000], [1500, 3000]]) {
      const e = dag(n, m);
      tests.push([n, e]);
      const bad = e.map((x) => [...x]);
      if (bad.length) { const [a, b] = bad[int(r, 0, bad.length - 1)]; bad.push([b, a]); }
      tests.push([n, bad]);
    }
    tests.push([1500, Array.from({ length: 1499 }, (_, i) => [i + 1, i])], [1500, [...Array.from({ length: 1499 }, (_, i) => [i + 1, i]), [0, 1499]]]);
    return tests;
  },
};
