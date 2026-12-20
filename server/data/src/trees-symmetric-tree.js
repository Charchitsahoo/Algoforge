import { rng, int, buildTree, randomTree, treeToLevel } from '../lib.js';

export default {
  slug: 'symmetric-tree',
  title: 'Mirror-Image Tree',
  topic: 'trees-bst',
  difficulty: 'easy',
  tags: ['binary-tree', 'recursion', 'dfs', 'bfs'],
  description: `Given the root of a binary tree, return \`true\` if the tree is a mirror image of itself around its center, and \`false\` otherwise.

A tree is symmetric when its left subtree is the mirror of its right subtree: the left child of one matches the right child of the other, the values are equal, and the same holds recursively. An empty tree is symmetric.`,
  constraints: ['0 <= number of nodes <= 1000', '-100 <= Node.val <= 100'],
  signature: { name: 'isSymmetric', params: [{ name: 'root', type: 'TreeNode' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 2, 3, 4, 4, 3]], explanation: 'The left subtree (2 with children 3, 4) mirrors the right subtree (2 with children 4, 3).' },
    { args: [[1, 2, 2, null, 3, null, 3]], explanation: 'Both 2 nodes have a child only on the right side, so the shapes are not mirrors.' },
    { args: [[]], explanation: 'An empty tree is symmetric.' },
  ],
  hints: [
    'Comparing the left subtree to the right subtree directly will not work. What relationship do they need?',
    'Write a helper that takes two nodes a and b and checks that they are mirrors of each other.',
    'Two nodes are mirrors if both are empty, or both exist with equal values and (a.left, b.right) and (a.right, b.left) are mirrors.',
  ],
  approach: `Use a helper mirror(a, b). If both are null it returns true; if exactly one is null or the values differ it returns false; otherwise it returns mirror(a.left, b.right) and mirror(a.right, b.left). Call it with the root's two children. An iterative version puts pairs of nodes in a queue and compares them in the same crossed order.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    const root = buildTree(level);
    const mirror = (a, b) => {
      if (!a && !b) return true;
      if (!a || !b || a.val !== b.val) return false;
      return mirror(a.left, b.right) && mirror(a.right, b.left);
    };
    return !root || mirror(root.left, root.right);
  },
  brute([level]) {
    // flip the whole tree and see whether it is unchanged
    const root = buildTree(level);
    const flip = (n) => (n ? { val: n.val, left: flip(n.right), right: flip(n.left) } : null);
    return JSON.stringify(treeToLevel(root)) === JSON.stringify(treeToLevel(flip(root)));
  },
  hidden() {
    const r = rng(5035);
    const tests = [[[]], [[1]], [[1, 2]], [[1, 2, 2]], [[1, 2, 3]], [[1, 2, 2, 3, 4, 4, 3]], [[1, 2, 2, null, 3, null, 3]], [[1, 2, 2, 3, null, null, 3]], [[1, 2, 2, null, 3, 3]], [[5, 1, 1, null, 2, 2]], [[0, 0, 0, 0, null, null, 0]]];
    const mirrorOf = (n) => (n ? { val: n.val, left: mirrorOf(n.right), right: mirrorOf(n.left) } : null);
    for (const n of [5, 20, 100, 300]) {
      const left = buildTree(randomTree(r, n, -100, 100));
      const root = { val: int(r, -100, 100), left, right: mirrorOf(left) };
      const good = treeToLevel(root);
      tests.push([good]);
      const bad = [...good];
      const idx = bad.map((v, i) => (v === null ? -1 : i)).filter((i) => i > 0);
      const p = idx[int(r, 0, idx.length - 1)];
      bad[p] = bad[p] + 1 > 100 ? bad[p] - 1 : bad[p] + 1;
      tests.push([bad]);
    }
    tests.push([randomTree(r, 400, -3, 3)]);
    return tests;
  },
};
