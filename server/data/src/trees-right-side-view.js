import { rng, randomTree, buildTree } from '../lib.js';

export default {
  slug: 'right-side-view',
  title: 'View From the Right',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['binary-tree', 'bfs', 'level-order'],
  description: `Imagine standing to the **right** of a binary tree, looking at it from the side. Return the values of the nodes you can see, ordered from top to bottom.

A node is visible when it is the rightmost node on its level.`,
  constraints: ['0 <= number of nodes <= 1000', '-100 <= Node.val <= 100'],
  signature: { name: 'rightSideView', params: [{ name: 'root', type: 'TreeNode' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3, null, 5, null, 4]], explanation: 'From the right you see 1 (level 0), 3 (level 1) and 4 (level 2).' },
    { args: [[1, null, 3]], explanation: 'Only the nodes 1 and 3 exist on the right edge.' },
    { args: [[1, 2]], explanation: 'On level 1 only the left child exists, so it is visible: [1, 2].' },
  ],
  hints: [
    'The answer has exactly one value per level of the tree.',
    'Process the tree level by level (BFS) and keep the last node of each level.',
    'With DFS, visit the right child before the left child and record a value the first time you reach each depth.',
  ],
  approach: `Breadth-first search by levels: for each level, the last node dequeued is the rightmost one, so append its value. Equivalently, a depth-first traversal that always descends into the right child first records the first node seen at every new depth. Both visit every node once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(w) for BFS, where w is the widest level',
  solve([level]) {
    const root = buildTree(level);
    if (!root) return [];
    const out = [];
    let layer = [root];
    while (layer.length) {
      out.push(layer[layer.length - 1].val);
      layer = layer.flatMap((n) => [n.left, n.right].filter(Boolean));
    }
    return out;
  },
  brute([level]) {
    const out = [];
    const walk = (n, d) => {
      if (!n) return;
      if (out.length === d) out.push(n.val);
      walk(n.right, d + 1);
      walk(n.left, d + 1);
    };
    walk(buildTree(level), 0);
    return out;
  },
  hidden() {
    const r = rng(2903);
    const tests = [[[]], [[1]], [[1, 2, 3, null, 5, null, 4]], [[1, null, 3]], [[1, 2]], [[1, 2, 3]], [[1, 2, 3, 4]], [[1, 2, 3, 4, null, null, null, 5]], [[1, null, 2, null, 3, null, 4]], [[1, 2, null, 3, null, 4]], [[5, 4, 6, 3, null, null, 7, 2]]];
    for (const n of [8, 30, 150, 600, 1000]) tests.push([randomTree(r, n, -100, 100)]);
    return tests;
  },
};
