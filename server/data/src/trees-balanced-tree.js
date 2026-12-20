import { rng, randomTree, buildTree, randomBst, distinct, treeToLevel } from '../lib.js';

export default {
  slug: 'balanced-tree',
  title: 'Height-Balanced Binary Tree',
  topic: 'trees-bst',
  difficulty: 'easy',
  tags: ['binary-tree', 'dfs', 'recursion'],
  description: `A binary tree is **height-balanced** if, for every node, the heights of its left and right subtrees differ by at most 1. Given the root of a binary tree, return \`true\` if it is height-balanced.

Trees are given as level-order arrays where \`null\` marks a missing child.`,
  constraints: ['0 <= number of nodes <= 1000', '-10^4 <= Node.val <= 10^4'],
  signature: { name: 'isBalanced', params: [{ name: 'root', type: 'TreeNode' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[3, 9, 20, null, null, 15, 7]], explanation: 'Every node has subtree heights that differ by at most 1.' },
    { args: [[1, 2, 2, 3, 3, null, null, 4, 4]], explanation: 'The left subtree of the root has height 3 while the right has height 1.' },
    { args: [[]], explanation: 'An empty tree is balanced.' },
  ],
  hints: [
    'Computing the height at every node separately gives O(n^2).',
    'Compute heights bottom-up and return a sentinel (like -1) when a subtree is unbalanced.',
    'If either child reports unbalanced, or their heights differ by more than 1, propagate the failure.',
  ],
  approach: `Post-order DFS returning the subtree height, or -1 if the subtree is unbalanced. For a node, get both child heights; if either is -1 or they differ by more than 1 return -1, otherwise return 1 + max. The tree is balanced if the root's result is not -1. Each node is visited once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    const go = (n) => { if (!n) return 0; const l = go(n.left); if (l < 0) return -1; const r = go(n.right); if (r < 0 || Math.abs(l - r) > 1) return -1; return 1 + Math.max(l, r); };
    return go(buildTree(level)) >= 0;
  },
  brute([level]) {
    const h = (n) => (n ? 1 + Math.max(h(n.left), h(n.right)) : 0);
    const ok = (n) => !n || (Math.abs(h(n.left) - h(n.right)) <= 1 && ok(n.left) && ok(n.right));
    return ok(buildTree(level));
  },
  hidden() {
    const r = rng(7402);
    const tests = [[[3, 9, 20, null, null, 15, 7]], [[1, 2, 2, 3, 3, null, null, 4, 4]], [[]], [[1]], [[1, 2]], [[1, 2, 3]], [[1, 2, null, 3]], [[1, null, 2, null, 3]], [[1, 2, 3, 4, 5, 6, 7]]];
    for (const n of [7, 15, 31, 63, 127, 255]) { const full = Array.from({ length: n }, (_, i) => i); tests.push([full]); }
    for (const n of [10, 50, 200, 600]) tests.push([randomTree(r, n, -50, 50)]);
    tests.push([treeToLevel(randomBst(r, distinct(r, 30, 0, 100)))]);
    return tests;
  },
};
