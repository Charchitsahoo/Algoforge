import { rng, randomTree, buildTree, treeToLevel, shuffle, distinct } from '../lib.js';

export default {
  slug: 'build-from-preorder-inorder',
  title: 'Construct Tree from Preorder and Inorder',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['binary-tree', 'divide-and-conquer', 'hash-map'],
  description: `Given the **preorder** and **inorder** traversals of a binary tree with **unique** values, reconstruct the tree and return its root. The tree is returned as a level-order array where \`null\` marks a missing child.`,
  constraints: ['1 <= preorder.length <= 1000', 'inorder.length == preorder.length', 'All values are unique, in the range [-3000, 3000]', 'Both arrays are valid traversals of the same tree'],
  signature: { name: 'constructTree', params: [{ name: 'preorder', type: 'int[]' }, { name: 'inorder', type: 'int[]' }], returns: 'TreeNode' },
  compare: 'exact',
  examples: [
    { args: [[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]], explanation: '3 is the root; 9 is left of it, and 20 with children 15 and 7 is right.' },
    { args: [[-1], [-1]], explanation: 'A single node.' },
    { args: [[1, 2], [2, 1]], explanation: '1 is the root and 2 is its left child.' },
  ],
  hints: [
    'The first preorder element is always the root.',
    'Find the root in the inorder array: everything to its left is the left subtree, everything to its right is the right subtree.',
    'Store each value index of inorder in a hash map and recurse using index ranges instead of slicing.',
  ],
  approach: `Map each inorder value to its index. Recursively build(preLo, inLo, inHi): take the root as preorder[preLo], find its inorder index k, the left subtree has k - inLo nodes, so build the left from preorder starting at preLo + 1 over inorder [inLo, k - 1], and the right from preLo + 1 + leftSize over [k + 1, inHi]. Each node is created once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([pre, ino]) {
    const idx = new Map(ino.map((v, i) => [v, i]));
    const go = (pl, il, ih) => {
      if (il > ih) return null;
      const v = pre[pl];
      const k = idx.get(v);
      const node = { val: v, left: null, right: null };
      node.left = go(pl + 1, il, k - 1);
      node.right = go(pl + 1 + (k - il), k + 1, ih);
      return node;
    };
    return treeToLevel(go(0, 0, ino.length - 1));
  },
  brute([pre, ino]) {
    const go = (p, i) => {
      if (!p.length) return null;
      const k = i.indexOf(p[0]);
      return { val: p[0], left: go(p.slice(1, 1 + k), i.slice(0, k)), right: go(p.slice(1 + k), i.slice(k + 1)) };
    };
    return treeToLevel(go(pre, ino));
  },
  hidden() {
    const r = rng(7404);
    const mk = (n) => {
      const shape = buildTree(randomTree(r, n, 0, 0));
      const vals = shuffle(r, distinct(r, n, -3000, 3000));
      let k = 0;
      const label = (x) => { if (!x) return; x.val = vals[k++]; label(x.left); label(x.right); };
      label(shape);
      const pre = []; const ino = [];
      const walk = (x) => { if (!x) return; pre.push(x.val); walk(x.left); ino.push(x.val); walk(x.right); };
      walk(shape);
      return [pre, ino];
    };
    const tests = [[[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]], [[-1], [-1]], [[1, 2], [2, 1]], [[1, 2], [1, 2]], [[1, 2, 3], [3, 2, 1]], [[1, 2, 3], [1, 2, 3]], [[2, 1, 3], [1, 2, 3]]];
    for (const n of [6, 15, 50, 200, 500, 1000]) tests.push(mk(n));
    tests.push([Array.from({ length: 1000 }, (_, i) => i), Array.from({ length: 1000 }, (_, i) => i)]);
    return tests;
  },
};
