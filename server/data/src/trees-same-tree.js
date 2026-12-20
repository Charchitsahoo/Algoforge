import { rng, randomTree, buildTree, clone } from '../lib.js';

export default {
  slug: 'same-tree',
  title: 'Identical Binary Trees',
  topic: 'trees-bst',
  difficulty: 'easy',
  tags: ['binary-tree', 'dfs', 'recursion'],
  description: `Given the roots of two binary trees \`p\` and \`q\`, return \`true\` if they are the **same tree**: structurally identical and with equal values at every corresponding node.

Trees are given as level-order arrays where \`null\` marks a missing child.`,
  constraints: ['0 <= number of nodes in each tree <= 100', '-10^4 <= Node.val <= 10^4'],
  signature: { name: 'isSameTree', params: [{ name: 'p', type: 'TreeNode' }, { name: 'q', type: 'TreeNode' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3], [1, 2, 3]], explanation: 'Same shape and values.' },
    { args: [[1, 2], [1, null, 2]], explanation: 'The value 2 is a left child in one tree and a right child in the other.' },
    { args: [[1, 2, 1], [1, 1, 2]], explanation: 'The shapes match but the children values are swapped.' },
  ],
  hints: [
    'Compare the two roots first.',
    'If both are null they match; if only one is null they differ.',
    'Otherwise the values must be equal and both the left subtrees and the right subtrees must match.',
  ],
  approach: `Recursive check: both null returns true; exactly one null returns false; differing values return false; otherwise the result is isSame(left, left) and isSame(right, right). Every node pair is visited at most once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([a, b]) {
    const go = (x, y) => { if (!x && !y) return true; if (!x || !y || x.val !== y.val) return false; return go(x.left, y.left) && go(x.right, y.right); };
    return go(buildTree(a), buildTree(b));
  },
  brute([a, b]) {
    const ser = (root) => { const out = []; const st = [root]; while (st.length) { const n = st.pop(); if (!n) { out.push('#'); continue; } out.push(n.val); st.push(n.right, n.left); } return out.join(','); };
    return ser(buildTree(a)) === ser(buildTree(b));
  },
  hidden() {
    const r = rng(7401);
    const tests = [[[1, 2, 3], [1, 2, 3]], [[1, 2], [1, null, 2]], [[1, 2, 1], [1, 1, 2]], [[], []], [[], [1]], [[1], []], [[1], [1]], [[1], [2]]];
    for (const n of [5, 20, 60, 100]) {
      const t = randomTree(r, n, -5, 5);
      tests.push([t, clone(t)]);
      const u = clone(t);
      const i = u.findIndex((v, k) => v !== null && k === u.length - 1);
      u[i] = u[i] + 1;
      tests.push([t, u]);
      tests.push([t, randomTree(r, n, -5, 5)]);
    }
    return tests;
  },
};
