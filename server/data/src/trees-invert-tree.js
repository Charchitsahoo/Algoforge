import { rng, randomTree, buildTree, treeToLevel } from '../lib.js';

export default {
  slug: 'invert-tree',
  title: 'Mirror a Binary Tree',
  topic: 'trees-bst',
  difficulty: 'easy',
  tags: ['binary-tree', 'recursion', 'dfs'],
  description: `Given the root of a binary tree, **mirror** it: swap the left and right child of every node. Return the root of the mirrored tree.

Trees are given as level-order arrays where \`null\` marks a missing child (the same format as the examples below).`,
  constraints: ['0 <= number of nodes <= 100', '-100 <= Node.val <= 100'],
  signature: { name: 'mirrorTree', params: [{ name: 'root', type: 'TreeNode' }], returns: 'TreeNode' },
  compare: 'exact',
  examples: [
    { args: [[4, 2, 7, 1, 3, 6, 9]], explanation: 'Every node swaps its children, so the result is [4, 7, 2, 9, 6, 3, 1].' },
    { args: [[2, 1, 3]], explanation: 'The root swaps 1 and 3: [2, 3, 1].' },
    { args: [[]], explanation: 'An empty tree stays empty.' },
  ],
  hints: [
    'The mirror of a tree is: swap the two children, and mirror each child as well.',
    'A recursive function that does this for a node and then calls itself on both children solves the problem.',
    'The base case is an empty (null) node, which needs no work. An iterative version can use a queue or a stack.',
  ],
  approach: `Recursively mirror: if the node is null return null; otherwise mirror the left subtree and the right subtree, then swap them and return the node. Each node is processed once. The same idea works iteratively by popping nodes from a queue or stack and swapping their children.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    const mirror = (n) => { if (!n) return null; const l = mirror(n.left); const rr = mirror(n.right); n.left = rr; n.right = l; return n; };
    return treeToLevel(mirror(buildTree(level)));
  },
  brute([level]) {
    const root = buildTree(level);
    const queue = root ? [root] : [];
    while (queue.length) {
      const n = queue.shift();
      [n.left, n.right] = [n.right, n.left];
      if (n.left) queue.push(n.left);
      if (n.right) queue.push(n.right);
    }
    return treeToLevel(root);
  },
  hidden() {
    const r = rng(2901);
    const tests = [[[]], [[1]], [[1, 2]], [[1, null, 2]], [[2, 1, 3]], [[4, 2, 7, 1, 3, 6, 9]], [[1, 2, 3, 4, 5, 6, 7]], [[1, 2, null, 3, null, 4]], [[-1, -2, -3]], [[1, null, 2, null, 3, null, 4]]];
    for (const n of [6, 25, 60, 100]) tests.push([randomTree(r, n, -100, 100)]);
    return tests;
  },
};
