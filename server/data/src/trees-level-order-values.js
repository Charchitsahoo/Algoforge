import { rng, buildTree, randomTree } from '../lib.js';

export default {
  slug: 'level-order-values',
  title: 'Level Order Traversal',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['tree', 'bfs', 'queue'],
  description: `Given the root of a binary tree, return the values of its nodes grouped by level, from top to bottom and from left to right within each level.

The result is a list of lists: the first inner list holds the root, the second holds the root's children, and so on. An empty tree returns an empty list.

In the tests the tree is given in level-order with \`null\` marking missing children.`,
  constraints: ['0 <= number of nodes <= 2000', '-1000 <= Node.val <= 1000'],
  signature: { name: 'levelOrderValues', params: [{ name: 'root', type: 'TreeNode' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[3, 9, 20, null, null, 15, 7]], explanation: 'Level 0 is [3], level 1 is [9, 20], level 2 is [15, 7].' },
    { args: [[1]], explanation: 'A single node gives a single level.' },
    { args: [[]], explanation: 'No nodes, no levels.' },
  ],
  hints: [
    'You want to visit nodes one level at a time. Which traversal naturally goes level by level?',
    'Use a queue. Start with the root.',
    'At each round, take exactly as many nodes as are in the queue right now: they form one level. Push their children for the next round.',
  ],
  approach: `Breadth-first search with a queue. Before processing a level, record \`size = queue.length\`. Pop exactly \`size\` nodes, collect their values into one list, and push each node's non-null children. Append the list to the result and repeat until the queue is empty. Each node enters and leaves the queue once, so the time is O(n); the queue holds at most one level, which is O(w) for width \`w\`.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(w)',
  solve([level]) {
    const root = buildTree(level);
    if (!root) return [];
    const out = [];
    let queue = [root];
    while (queue.length) {
      out.push(queue.map((n) => n.val));
      queue = queue.flatMap((n) => [n.left, n.right].filter(Boolean));
    }
    return out;
  },
  brute([level]) {
    // depth-first, bucketing values by depth
    const out = [];
    const walk = (node, d) => {
      if (!node) return;
      (out[d] ??= []).push(node.val);
      walk(node.left, d + 1);
      walk(node.right, d + 1);
    };
    walk(buildTree(level), 0);
    return out;
  },
  hidden() {
    const r = rng(1616);
    const tests = [
      [[]], [[0]], [[1, 2]], [[1, null, 2]], [[1, 2, 3]], [[1, 2, 3, 4, 5, 6, 7]], [[1, 2, null, 3, null, 4]],
      [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]], [[-1, -2, -3]], [[1, null, 2, null, 3]],
    ];
    for (const n of [6, 25, 120, 800]) tests.push([randomTree(r, n, -1000, 1000)]);
    return tests;
  },
};
