import { rng, int, buildTree, randomTree } from '../lib.js';

export default {
  slug: 'path-sum-count',
  title: 'Downward Paths With a Given Sum',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['binary-tree', 'prefix-sum', 'dfs', 'hash-map'],
  description: `Given the root of a binary tree and an integer \`target\`, return the number of **downward paths** whose node values add up to \`target\`.

A downward path may start at **any** node and ends at any node below it, always moving from a parent to one of its children. It does not have to start at the root or end at a leaf. Paths are different if they differ in their start or end node.`,
  constraints: ['0 <= number of nodes <= 1000', '-1000 <= Node.val <= 1000', '-10^6 <= target <= 10^6'],
  signature: { name: 'countPathsWithSum', params: [{ name: 'root', type: 'TreeNode' }, { name: 'target', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[10, 5, -3, 3, 2, null, 11, 3, -2, null, 1], 8], explanation: 'The paths 5->3, 5->2->1 and -3->11 each sum to 8.' },
    { args: [[1, 2, 3], 3], explanation: 'The path [3] and the path 1->2 both sum to 3.' },
    { args: [[], 0], explanation: 'An empty tree has no paths.' },
  ],
  hints: [
    'Checking from every node downward costs O(n * depth), which is fine here but can be improved.',
    'The sum of a downward path equals (prefix sum at its end) - (prefix sum just above its start), where prefix sums are measured from the root.',
    'Keep a hash map of prefix-sum counts along the current root-to-node path, and add the count of (current prefix - target).',
  ],
  approach: `DFS from the root carrying the running sum from the root. At each node, the number of paths ending here with sum target is the number of ancestors (including the empty prefix) whose prefix sum equals current prefix minus target, which a hash map of counts provides. Add that to the answer, record the current prefix in the map, recurse to both children, then remove the prefix again when backtracking so the map only describes the current root-to-node path.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level, target]) {
    const root = buildTree(level);
    const seen = new Map([[0, 1]]);
    const go = (n, pre) => {
      if (!n) return 0;
      pre += n.val;
      let res = seen.get(pre - target) || 0;
      seen.set(pre, (seen.get(pre) || 0) + 1);
      res += go(n.left, pre) + go(n.right, pre);
      seen.set(pre, seen.get(pre) - 1);
      return res;
    };
    return go(root, 0);
  },
  brute([level, target]) {
    const root = buildTree(level);
    const fromHere = (n, left) => {
      if (!n) return 0;
      const rest = left - n.val;
      return (rest === 0 ? 1 : 0) + fromHere(n.left, rest) + fromHere(n.right, rest);
    };
    const all = (n) => (n ? fromHere(n, target) + all(n.left) + all(n.right) : 0);
    return all(root);
  },
  hidden() {
    const r = rng(5037);
    const tests = [[[], 0], [[1], 1], [[1], 0], [[0], 0], [[0, 0, 0], 0], [[1, 2, 3], 3], [[1, -1, 1, -1], 0], [[10, 5, -3, 3, 2, null, 11, 3, -2, null, 1], 8], [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1], 22], [[1000, 1000, null, 1000], 3000]];
    for (const [n, lo, hi] of [[10, -5, 5], [60, -10, 10], [300, -3, 3], [800, -2, 2], [1000, 0, 1], [1000, -1000, 1000]]) {
      const lvl = randomTree(r, n, lo, hi);
      tests.push([lvl, int(r, lo * 2, hi * 3)]);
      tests.push([lvl, 0]);
    }
    return tests;
  },
};
