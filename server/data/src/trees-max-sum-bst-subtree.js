import { rng, int, distinct, randomBst, randomTree, treeToLevel, buildTree } from '../lib.js';

export default {
  slug: 'max-sum-bst-subtree',
  title: 'Richest Search Subtree',
  topic: 'trees-bst',
  difficulty: 'hard',
  tags: ['binary-tree', 'bst', 'dfs', 'post-order'],
  description: `Given the root of a binary tree, find the subtree that is also a **valid binary search tree** (BST) and has the largest sum of node values. Return that sum.

A subtree is a node together with **all** of its descendants. A BST requires, for every node, all values in its left subtree to be strictly smaller and all values in its right subtree to be strictly larger than the node's value. An empty subtree counts as a valid BST with sum 0, so if every non-empty BST subtree has a negative sum, the answer is \`0\`.`,
  constraints: ['0 <= number of nodes <= 2000', '-4 * 10^4 <= Node.val <= 4 * 10^4'],
  signature: { name: 'maxSumBstSubtree', params: [{ name: 'root', type: 'TreeNode' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 4, 3, 2, 4, 2, 5, null, null, null, null, null, null, 4, 6]], explanation: 'The subtree rooted at the node 3 (with children 2 and 5, and 5 with children 4 and 6) is a BST with sum 20.' },
    { args: [[4, 3, null, 1, 2]], explanation: 'The node 3 has a right child 2 that is smaller than 3, so neither 3 nor 4 is a BST root. The best BST subtree is the single node 2, with sum 2.' },
    { args: [[-4, -2, -5]], explanation: 'All BST subtrees have a negative sum, so the answer is 0.' },
  ],
  hints: [
    'For each node, you need to know quickly whether its subtree is a BST, its smallest and largest value, and its sum.',
    'Process the tree bottom-up (post-order) so that child information is ready when you visit the parent.',
    'A node forms a BST if both children do, left.max < node.val < right.min. Then its sum is left.sum + node.val + right.sum, and you update a global best.',
  ],
  approach: `Post-order DFS returning four facts for each subtree: is it a BST, its minimum, its maximum and its sum. For an empty subtree return (true, +infinity, -infinity, 0). For a node, if both children are BSTs and left.max < val < right.min, the node's subtree is a BST: its min is min(left.min, val), max is max(right.max, val) and sum is left.sum + val + right.sum; update the global best with that sum. Otherwise return "not a BST" for this node (and every ancestor automatically fails). Each node is processed once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    const root = buildTree(level);
    let best = 0;
    const go = (n) => {
      if (!n) return { ok: true, min: Infinity, max: -Infinity, sum: 0 };
      const l = go(n.left);
      const r = go(n.right);
      if (l.ok && r.ok && l.max < n.val && n.val < r.min) {
        const sum = l.sum + n.val + r.sum;
        best = Math.max(best, sum);
        return { ok: true, min: Math.min(l.min, n.val), max: Math.max(r.max, n.val), sum };
      }
      return { ok: false, min: 0, max: 0, sum: 0 };
    };
    go(root);
    return best;
  },
  brute([level]) {
    const root = buildTree(level);
    const inorder = (n, out) => { if (n) { inorder(n.left, out); out.push(n.val); inorder(n.right, out); } };
    const nodes = [];
    const collect = (n) => { if (n) { nodes.push(n); collect(n.left); collect(n.right); } };
    collect(root);
    let best = 0;
    for (const n of nodes) {
      const vals = [];
      inorder(n, vals);
      if (vals.every((v, i) => i === 0 || vals[i - 1] < v)) best = Math.max(best, vals.reduce((a, b) => a + b, 0));
    }
    return best;
  },
  hidden() {
    const r = rng(5038);
    const tests = [[[]], [[5]], [[-5]], [[2, 1, 3]], [[2, 3, 1]], [[-4, -2, -5]], [[4, 3, null, 1, 2]], [[1, 4, 3, 2, 4, 2, 5, null, null, null, null, null, null, 4, 6]], [[5, 4, 8, 3, null, 6, 3]], [[3, 3, 3]], [[40000, 40000, -40000]], [[-1, -2, -3, -4, -5]]];
    for (const n of [7, 31, 150, 600, 1500]) {
      tests.push([randomTree(r, n, -50, 50)]);
      const vals = distinct(r, n, -40000, 40000);
      const lvl = treeToLevel(randomBst(r, vals));
      tests.push([lvl]);
      const damaged = [...lvl];
      const idx = damaged.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0);
      for (let k = 0; k < 2; k++) damaged[idx[int(r, 0, idx.length - 1)]] = int(r, -40000, 40000);
      tests.push([damaged]);
    }
    return tests;
  },
};
