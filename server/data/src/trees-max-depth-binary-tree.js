import { rng, buildTree, randomTree } from '../lib.js';

const depth = (node) => (node ? 1 + Math.max(depth(node.left), depth(node.right)) : 0);

export default {
  slug: 'max-depth-binary-tree',
  title: 'Maximum Depth of a Binary Tree',
  topic: 'trees-bst',
  difficulty: 'easy',
  tags: ['tree', 'dfs', 'recursion'],
  description: `Given the root of a binary tree, return its maximum depth.

The maximum depth is the number of nodes on the longest path from the root down to the farthest leaf. An empty tree has depth 0.

In the tests the tree is given in level-order: the array lists values row by row, using \`null\` where a child is missing.`,
  constraints: ['0 <= number of nodes <= 10^4', '-100 <= Node.val <= 100'],
  signature: { name: 'maxDepthBinaryTree', params: [{ name: 'root', type: 'TreeNode' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 9, 20, null, null, 15, 7]], explanation: 'The longest path is 3 -> 20 -> 15 (or 7), which has 3 nodes.' },
    { args: [[1, null, 2]], explanation: 'A single chain of two nodes.' },
    { args: [[]], explanation: 'An empty tree has depth 0.' },
  ],
  hints: [
    'The depth of a tree depends only on the depths of its two subtrees.',
    'What is the depth of an empty tree? That is your base case.',
    'depth(node) = 1 + max(depth(left), depth(right)). You can also do a level-by-level BFS and count the levels.',
  ],
  approach: `Recursively: an empty node has depth 0, otherwise its depth is \`1 + max(depth(left), depth(right))\`. Each node is visited once, so the time is O(n). The recursion uses O(h) stack space where \`h\` is the tree height (O(n) for a chain). A breadth-first traversal that counts levels gives the same answer with an explicit queue.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    return depth(buildTree(level));
  },
  brute([level]) {
    // BFS, counting levels
    const root = buildTree(level);
    if (!root) return 0;
    let frontier = [root], levels = 0;
    while (frontier.length) {
      levels++;
      frontier = frontier.flatMap((n) => [n.left, n.right].filter(Boolean));
    }
    return levels;
  },
  hidden() {
    const r = rng(1515);
    const tests = [
      [[]], [[0]], [[1, 2]], [[1, null, 2]], [[1, 2, 3]], [[1, 2, null, 3]], [[1, 2, 3, 4, 5, 6, 7]], [[1, null, 2, null, 3, null, 4]],
      [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]],
    ];
    for (const n of [5, 20, 100, 600]) tests.push([randomTree(r, n, -100, 100)]);
    // a chain (worst case for recursion depth) of 800 nodes, leaning right
    const chain = [];
    for (let i = 0; i < 800; i++) { chain.push(i % 100); if (i < 799) chain.push(null); }
    tests.push([chain]);
    return tests;
  },
};
