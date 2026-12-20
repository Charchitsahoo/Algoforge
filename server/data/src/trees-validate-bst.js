import { rng, int, distinct, randomBst, treeToLevel, buildTree } from '../lib.js';

export default {
  slug: 'validate-bst',
  title: 'Is It a Search Tree?',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['binary-search-tree', 'binary-tree', 'dfs'],
  description: `Given the root of a binary tree, return \`true\` if it is a valid **binary search tree** (BST), otherwise \`false\`.

A valid BST satisfies, for **every** node:

- every value in its left subtree is **strictly less** than the node's value,
- every value in its right subtree is **strictly greater** than the node's value.

Checking only a node against its direct children is not enough.`,
  constraints: ['0 <= number of nodes <= 1500', '-2^31 <= Node.val <= 2^31 - 1'],
  signature: { name: 'isValidBst', params: [{ name: 'root', type: 'TreeNode' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[2, 1, 3]], explanation: 'The left child 1 < 2 < 3, the right child.' },
    { args: [[5, 1, 4, null, null, 3, 6]], explanation: 'The right child 4 is smaller than the root 5, so this is not a BST.' },
    { args: [[5, 4, 6, null, null, 3, 7]], explanation: 'The node 3 sits in the right subtree of 5 but is less than 5, so it is invalid even though 3 < 6.' },
  ],
  hints: [
    'An in-order traversal of a valid BST visits values in strictly increasing order.',
    'Alternatively, pass down an allowed open interval (low, high): a node must lie strictly inside it.',
    'Going left tightens the upper bound to the node\'s value; going right tightens the lower bound. Use a type that can represent "no bound" or 64-bit bounds, since values can reach the 32-bit limits.',
  ],
  approach: `Validate recursively with a range. For the root the allowed range is unbounded. For a node with value v, check low < v < high; then validate the left child with high = v and the right child with low = v. An in-order traversal that checks each value is greater than the previous one is an equivalent, simple alternative. Every node is visited once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    const check = (n, lo, hi) => {
      if (!n) return true;
      if ((lo !== null && n.val <= lo) || (hi !== null && n.val >= hi)) return false;
      return check(n.left, lo, n.val) && check(n.right, n.val, hi);
    };
    return check(buildTree(level), null, null);
  },
  brute([level]) {
    const seq = [];
    const walk = (n) => { if (!n) return; walk(n.left); seq.push(n.val); walk(n.right); };
    walk(buildTree(level));
    return seq.every((v, i) => i === 0 || seq[i - 1] < v);
  },
  hidden() {
    const r = rng(2902);
    const tests = [[[]], [[1]], [[2, 1, 3]], [[5, 1, 4, null, null, 3, 6]], [[5, 4, 6, null, null, 3, 7]], [[1, 1]], [[2, 2, 2]], [[1, null, 1]], [[2147483647]], [[-2147483648, null, 2147483647]], [[2147483647, 2147483647]], [[3, 1, 5, 0, 2, 4, 6]], [[10, 5, 15, null, null, 6, 20]], [[0, -1]]];
    for (const n of [7, 31, 200, 1000]) {
      const vals = distinct(r, n, -2147483648, 2147483647);
      const good = randomBst(r, vals);
      tests.push([treeToLevel(good)]);
      // break it: overwrite one value with another value from the tree
      const level = treeToLevel(good);
      const idx = level.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0);
      const bad = [...level];
      bad[idx[int(r, 0, idx.length - 1)]] = level[idx[int(r, 0, idx.length - 1)]];
      tests.push([bad]);
    }
    // a pure right chain of 120 ascending values, then the same chain with its last value broken
    const chainLevel = [];
    for (let i = 0; i < 120; i++) { chainLevel.push(i); if (i < 119) chainLevel.push(null); }
    tests.push([chainLevel]);
    chainLevel[chainLevel.length - 1] = 5;
    tests.push([chainLevel]);
    return tests;
  },
};
