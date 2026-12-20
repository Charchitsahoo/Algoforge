import { rng, int, shuffle, buildTree, randomTree, treeToLevel } from '../lib.js';

export default {
  slug: 'lowest-common-ancestor',
  title: 'Lowest Common Ancestor',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['binary-tree', 'recursion', 'dfs'],
  description: `Given a binary tree with **distinct** node values, and two different values \`p\` and \`q\` that both occur in the tree, return the value of their **lowest common ancestor**: the deepest node that has both nodes as descendants. A node is allowed to be a descendant of itself.`,
  constraints: ['2 <= number of nodes <= 200', '-100 <= Node.val <= 100', 'All Node.val are distinct', 'p != q and both p and q exist in the tree'],
  signature: { name: 'lowestCommonAncestor', params: [{ name: 'root', type: 'TreeNode' }, { name: 'p', type: 'int' }, { name: 'q', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 1], explanation: 'Nodes 5 and 1 are in different subtrees of 3, so 3 is the lowest common ancestor.' },
    { args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 4], explanation: 'Node 4 is inside the subtree of 5, and a node may be its own ancestor.' },
    { args: [[1, 2], 1, 2], explanation: 'The root is an ancestor of its child.' },
  ],
  hints: [
    'If the current node is p or q, it is a candidate answer.',
    'Search both subtrees. If each subtree reports finding one of the two nodes, the current node is the answer.',
    'If only one side reports a node, pass that result up.',
  ],
  approach: `Post-order recursion. lca(node): if node is null return null; if node.val is p or q return node; compute left = lca(node.left) and right = lca(node.right). If both are non-null, the current node is where the two paths split, so return it; otherwise return whichever side is non-null (or null). The value returned from the root is the answer. Alternatively record parent pointers and compare ancestor chains.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level, p, q]) {
    const root = buildTree(level);
    const go = (n) => {
      if (!n) return null;
      if (n.val === p || n.val === q) return n;
      const l = go(n.left);
      const rr = go(n.right);
      if (l && rr) return n;
      return l || rr;
    };
    return go(root).val;
  },
  brute([level, p, q]) {
    const root = buildTree(level);
    const parent = new Map();
    const byVal = new Map();
    const st = [root];
    parent.set(root, null);
    while (st.length) {
      const n = st.pop();
      byVal.set(n.val, n);
      for (const c of [n.left, n.right]) if (c) { parent.set(c, n); st.push(c); }
    }
    const anc = new Set();
    for (let n = byVal.get(p); n; n = parent.get(n)) anc.add(n);
    for (let n = byVal.get(q); n; n = parent.get(n)) if (anc.has(n)) return n.val;
    return null;
  },
  hidden() {
    const r = rng(6509);
    const tests = [[[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 1], [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 4], [[1, 2], 1, 2], [[1, 2], 2, 1], [[1, null, 2], 1, 2], [[1, 2, 3], 2, 3], [[1, 2, 3, 4, 5, 6, 7], 4, 5], [[1, 2, 3, 4, 5, 6, 7], 4, 7], [[10, 5, null, 3, null, 1], 1, 5]];
    for (const n of [5, 15, 40, 100, 200, 200, 120]) {
      const level = randomTree(r, n, 0, 0);
      const count = level.filter((v) => v !== null).length;
      const labels = shuffle(r, Array.from({ length: 201 }, (_, i) => i - 100)).slice(0, count);
      let k = 0;
      const relabeled = level.map((v) => (v === null ? null : labels[k++]));
      const p = labels[int(r, 0, count - 1)];
      let q = labels[int(r, 0, count - 1)];
      while (q === p) q = labels[int(r, 0, count - 1)];
      tests.push([relabeled, p, q]);
    }
    return tests.filter((t) => t[0].filter((v) => v !== null).length >= 2);
  },
};
