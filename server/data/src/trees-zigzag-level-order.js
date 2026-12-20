import { rng, randomTree, buildTree } from '../lib.js';

export default {
  slug: 'zigzag-level-order',
  title: 'Zigzag Level Order Traversal',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['binary-tree', 'bfs', 'queue'],
  description: `Return the **zigzag level order** traversal of a binary tree: the first level is read left to right, the next right to left, then left to right again, alternating. Return a list of the levels' values.

Trees are given as level-order arrays where \`null\` marks a missing child.`,
  constraints: ['0 <= number of nodes <= 2000', '-100 <= Node.val <= 100'],
  signature: { name: 'zigzagLevelOrder', params: [{ name: 'root', type: 'TreeNode' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[3, 9, 20, null, null, 15, 7]], explanation: 'Level 0 is [3], level 1 right to left is [20, 9], level 2 left to right is [15, 7].' },
    { args: [[1]], explanation: 'One level with one value.' },
    { args: [[]], explanation: 'An empty tree has no levels.' },
  ],
  hints: [
    'Start from a normal breadth-first level-order traversal.',
    'Track the depth of each level and whether it should be read reversed.',
    'Reverse every odd-numbered level (or fill it from the back).',
  ],
  approach: `Run BFS level by level with a queue. For each level collect values left to right; if the level index is odd, reverse that list before storing it. Children are always enqueued left then right, so only the output order changes. Each node is processed once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([level]) {
    const root = buildTree(level);
    if (!root) return [];
    const out = [];
    let q = [root];
    let rev = false;
    while (q.length) {
      const vals = q.map((n) => n.val);
      out.push(rev ? vals.reverse() : vals);
      rev = !rev;
      q = q.flatMap((n) => [n.left, n.right].filter(Boolean));
    }
    return out;
  },
  brute([level]) {
    const root = buildTree(level);
    const levels = [];
    const dfs = (n, d) => { if (!n) return; (levels[d] ||= []).push(n.val); dfs(n.left, d + 1); dfs(n.right, d + 1); };
    dfs(root, 0);
    return levels.map((l, d) => (d % 2 ? [...l].reverse() : l));
  },
  hidden() {
    const r = rng(7403);
    const tests = [[[3, 9, 20, null, null, 15, 7]], [[1]], [[]], [[1, 2]], [[1, null, 2]], [[1, 2, 3, 4, 5, 6, 7]], [[1, 2, 3, 4, null, null, 5]], [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]]];
    for (const n of [10, 40, 150, 400]) tests.push([randomTree(r, n, -100, 100)]);
    return tests;
  },
};
