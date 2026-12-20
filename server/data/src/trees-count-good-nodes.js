import { rng, randomTree, buildTree } from '../lib.js';

export default {
  slug: 'count-good-nodes',
  title: 'Count Good Nodes in a Binary Tree',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['binary-tree', 'dfs'],
  description: `In a binary tree, a node \`X\` is **good** if on the path from the root to \`X\` there is no node with a value **greater** than \`X\`'s value. The root is always good. Return the number of good nodes.

Trees are given as level-order arrays where \`null\` marks a missing child.`,
  constraints: ['1 <= number of nodes <= 2000', '-10^4 <= Node.val <= 10^4'],
  signature: { name: 'goodNodes', params: [{ name: 'root', type: 'TreeNode' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 1, 4, 3, null, 1, 5]], explanation: 'Good nodes: 3 (root), 4, 5 and the 3 under the 1.' },
    { args: [[3, 3, null, 4, 2]], explanation: 'Good nodes: the root 3, the second 3 and 4; 2 is below a larger value.' },
    { args: [[1]], explanation: 'The root alone is good.' },
  ],
  hints: [
    'Carry the maximum value seen so far on the way down.',
    'A node is good when its value is at least that maximum.',
    'Update the maximum with the node value before recursing to the children.',
  ],
  approach: `DFS from the root with a parameter maxSoFar (initially negative infinity). At a node, if val >= maxSoFar count it as good; pass max(maxSoFar, val) to both children and add their counts. The answer is the total over the whole tree. Each node is visited once.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    const go = (n, m) => (!n ? 0 : (n.val >= m ? 1 : 0) + go(n.left, Math.max(m, n.val)) + go(n.right, Math.max(m, n.val)));
    return go(buildTree(level), -Infinity);
  },
  brute([level]) {
    const root = buildTree(level);
    const nodes = [];
    const walk = (n, path) => { if (!n) return; const p = [...path, n.val]; nodes.push(p); walk(n.left, p); walk(n.right, p); };
    walk(root, []);
    return nodes.filter((p) => p.every((v) => v <= p[p.length - 1])).length;
  },
  hidden() {
    const r = rng(7406);
    const tests = [[[3, 1, 4, 3, null, 1, 5]], [[3, 3, null, 4, 2]], [[1]], [[1, 2, 3]], [[3, 2, 1]], [[5, 4, 3, 2, 1]], [[-1, -2, -3]], [[2, 2, 2, 2, 2]]];
    for (const [n, lo, hi] of [[8, 0, 5], [40, -20, 20], [200, -10000, 10000], [800, 0, 100], [2000, -10000, 10000]]) tests.push([randomTree(r, n, lo, hi)]);
    return tests;
  },
};
