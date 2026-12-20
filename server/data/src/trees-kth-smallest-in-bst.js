import { rng, int, distinct, randomBst, treeToLevel } from '../lib.js';

export default {
  slug: 'kth-smallest-in-bst',
  title: 'K-th Smallest in a BST',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['bst', 'inorder', 'dfs'],
  description: `Given the root of a **binary search tree** and an integer \`k\`, return the \`k\`-th smallest value among all the values in the tree. The count starts at 1, so \`k = 1\` is the smallest value.

In a binary search tree, every value in a node's left subtree is smaller than the node's value, and every value in its right subtree is larger. All values are distinct.`,
  constraints: ['1 <= k <= number of nodes <= 2000', '-10^5 <= Node.val <= 10^5', 'All values are distinct and the tree is a valid BST'],
  signature: { name: 'kthSmallest', params: [{ name: 'root', type: 'TreeNode' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 1, 4, null, 2], 1], explanation: 'The values in order are 1, 2, 3, 4, so the smallest is 1.' },
    { args: [[5, 3, 6, 2, 4, null, null, 1], 3], explanation: 'The sorted values are 1, 2, 3, 4, 5, 6, and the third is 3.' },
    { args: [[7], 1], explanation: 'A tree with one node.' },
  ],
  hints: [
    'An in-order traversal (left, node, right) of a BST visits the values in ascending order.',
    'You do not need to collect all values. Stop as soon as you have visited k nodes.',
    'Use an explicit stack for the in-order walk so that you can stop early without finishing the recursion.',
  ],
  approach: `Run an iterative in-order traversal. Push nodes while going left, then pop one node (that is the next smallest value), decrement k, and if k reaches zero return that value; otherwise continue with the popped node's right child. This stops after k pops, so it takes O(h + k) time where h is the height of the tree.`,
  timeComplexity: 'O(h + k)',
  spaceComplexity: 'O(h)',
  solve([level, k]) {
    const root = buildTreeLocal(level);
    const st = [];
    let n = root;
    while (n || st.length) {
      while (n) { st.push(n); n = n.left; }
      n = st.pop();
      if (--k === 0) return n.val;
      n = n.right;
    }
    return undefined;
  },
  brute([level, k]) {
    const root = buildTreeLocal(level);
    const vals = [];
    const walk = (n) => { if (!n) return; walk(n.left); vals.push(n.val); walk(n.right); };
    walk(root);
    return vals[k - 1];
  },
  hidden() {
    const r = rng(5036);
    const tests = [[[1], 1], [[2, 1], 1], [[2, 1], 2], [[2, null, 3], 2], [[3, 1, 4, null, 2], 1], [[3, 1, 4, null, 2], 4], [[5, 3, 6, 2, 4, null, null, 1], 3], [[5, 3, 6, 2, 4, null, null, 1], 6], [[-100000, null, 100000], 2]];
    for (const n of [7, 30, 150, 600, 1500]) {
      const level = treeToLevel(randomBst(r, distinct(r, n, -100000, 100000)));
      tests.push([level, 1]);
      tests.push([level, n]);
      tests.push([level, int(r, 1, n)]);
    }
    // a long right chain
    const chain = []; for (let i = 0; i < 300; i++) { chain.push(i); if (i < 299) chain.push(null); }
    tests.push([chain, 250]);
    return tests;
  },
};

function buildTreeLocal(level) {
  if (!level.length) return null;
  const root = { val: level[0], left: null, right: null };
  const q = [root];
  let i = 1;
  while (q.length && i < level.length) {
    const node = q.shift();
    if (i < level.length && level[i] !== null) { node.left = { val: level[i], left: null, right: null }; q.push(node.left); }
    i++;
    if (i < level.length && level[i] !== null) { node.right = { val: level[i], left: null, right: null }; q.push(node.right); }
    i++;
  }
  return root;
}
