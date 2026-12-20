import { rng, randomTree, buildTree } from '../lib.js';

export default {
  slug: 'max-path-sum',
  title: 'Maximum Path Sum',
  topic: 'trees-bst',
  difficulty: 'hard',
  tags: ['binary-tree', 'dfs', 'dynamic-programming'],
  description: `A **path** in a binary tree is a sequence of nodes where each adjacent pair is connected by an edge (parent and child), and no node appears more than once. A path does not need to pass through the root, and it may consist of a single node.

The **path sum** is the sum of the values of the nodes on the path. Given the root of a non-empty binary tree, return the maximum path sum of any path. Values can be negative.`,
  constraints: ['1 <= number of nodes <= 1000', '-1000 <= Node.val <= 1000'],
  signature: { name: 'maxPathSum', params: [{ name: 'root', type: 'TreeNode' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3]], explanation: 'The best path is 2 -> 1 -> 3 with sum 6.' },
    { args: [[-10, 9, 20, null, null, 15, 7]], explanation: 'The best path is 15 -> 20 -> 7 with sum 42, which avoids the root.' },
    { args: [[-3]], explanation: 'A single negative node is the only path.' },
  ],
  hints: [
    'Every path has a highest node, where it "turns". Consider each node as that highest node in turn.',
    'For a node, the best path turning there is node.val + (best downward path on the left, if positive) + (best downward path on the right, if positive).',
    'Have the recursion return the best downward path from the node (node.val plus the better child, never taking a negative child), and update a global best with the turning path.',
  ],
  approach: `Post-order DFS. For each node compute \`gain(child) = max(0, best downward path starting at child)\` for both children. The best path whose highest node is this node has sum \`val + gainLeft + gainRight\`; update a global maximum with it. Return \`val + max(gainLeft, gainRight)\` to the parent, since a path continuing upward can use only one child. Start the global maximum at negative infinity so all-negative trees work.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    let best = -Infinity;
    const down = (n) => {
      if (!n) return 0;
      const l = Math.max(0, down(n.left));
      const rr = Math.max(0, down(n.right));
      best = Math.max(best, n.val + l + rr);
      return n.val + Math.max(l, rr);
    };
    down(buildTree(level));
    return best;
  },
  brute([level]) {
    // enumerate every pair of nodes and sum the unique tree path between them using parent pointers
    const root = buildTree(level);
    const nodes = [];
    const walk = (n, parent, depth) => { if (!n) return; n.parent = parent; n.depth = depth; nodes.push(n); walk(n.left, n, depth + 1); walk(n.right, n, depth + 1); };
    walk(root, null, 0);
    let best = -Infinity;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i; j < nodes.length; j++) {
        let a = nodes[i];
        let b = nodes[j];
        let sum = 0;
        while (a !== b) {
          if (a.depth >= b.depth) { sum += a.val; a = a.parent; } else { sum += b.val; b = b.parent; }
        }
        sum += a.val;
        if (sum > best) best = sum;
      }
    }
    return best;
  },
  hidden() {
    const r = rng(2904);
    const tests = [[[1, 2, 3]], [[-10, 9, 20, null, null, 15, 7]], [[-3]], [[5]], [[-1, -2, -3]], [[2, -1]], [[-1, null, 2]], [[1, -2, 3]], [[1, 2, null, 3, null, 4]], [[10, -5, 7, 3, null, null, 8]], [[-2, 1]], [[0, 0, 0]], [[1000, 1000, 1000]], [[-1000, -1000, -1000]]];
    for (const [n, lo, hi] of [[10, -1000, 1000], [40, -1000, 1000], [120, -1000, 200], [300, -50, 1000], [600, -1000, 1000], [1000, -1000, 1000], [400, -1000, -1]]) tests.push([randomTree(r, n, lo, hi)]);
    const chain = [];
    for (let i = 0; i < 100; i++) { chain.push(i % 3 === 0 ? -5 : 7); if (i < 99) chain.push(null); }
    tests.push([chain]);
    return tests;
  },
};
