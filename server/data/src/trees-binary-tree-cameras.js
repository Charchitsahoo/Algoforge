import { rng, randomTree, buildTree } from '../lib.js';

export default {
  slug: 'binary-tree-cameras',
  title: 'Minimum Cameras to Cover a Tree',
  topic: 'trees-bst',
  difficulty: 'hard',
  tags: ['binary-tree', 'dp', 'greedy', 'dfs'],
  description: `You may place cameras on the nodes of a binary tree. A camera at a node monitors that node, its parent and its direct children. Return the **minimum number of cameras** needed so that every node is monitored.

Trees are given as level-order arrays where \`null\` marks a missing child. Node values are always \`0\`.`,
  constraints: ['1 <= number of nodes <= 1000', 'Node.val == 0'],
  signature: { name: 'minCameraCover', params: [{ name: 'root', type: 'TreeNode' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[0, 0, null, 0, 0]], explanation: 'One camera on the second node (the left child of the root) covers all four nodes.' },
    { args: [[0, 0, null, 0, null, 0, null, null, 0]], explanation: 'A path of five nodes needs two cameras.' },
    { args: [[0]], explanation: 'A single node needs its own camera.' },
  ],
  hints: [
    'Think about each node having one of three states: it has a camera, it is covered by a child, or it is not covered yet.',
    'Process the tree bottom-up. If a child is not covered, the parent must hold a camera.',
    'Leaves should not hold cameras: placing them on the parents covers more nodes.',
  ],
  approach: `Greedy post-order with states 0 = not covered, 1 = has a camera, 2 = covered without a camera. Null nodes count as covered (2). For a node: if either child is state 0, place a camera here (count++ and return 1); otherwise if either child has a camera return 2; otherwise return 0 (needs the parent). If the root ends in state 0, add one more camera. Placing cameras as high as possible above uncovered leaves is optimal.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(h)',
  solve([level]) {
    let cams = 0;
    const go = (n) => {
      if (!n) return 2;
      const l = go(n.left);
      const r = go(n.right);
      if (l === 0 || r === 0) { cams++; return 1; }
      return l === 1 || r === 1 ? 2 : 0;
    };
    const root = buildTree(level);
    if (go(root) === 0) cams++;
    return cams;
  },
  brute([level]) {
    // DP over three explicit states per node: [has camera, covered by child, covered by parent/not needed]
    const INF = 1e9;
    const go = (n) => {
      if (!n) return { cam: INF, child: 0, parent: 0 };
      const L = go(n.left);
      const R = go(n.right);
      const cam = 1 + Math.min(L.cam, L.child, L.parent) + Math.min(R.cam, R.child, R.parent);
      const parent = Math.min(L.cam, L.child) + Math.min(R.cam, R.child);
      let child = INF;
      if (n.left || n.right) child = Math.min(L.cam + Math.min(R.cam, R.child), R.cam + Math.min(L.cam, L.child));
      return { cam, child, parent };
    };
    const g = go(buildTree(level));
    return Math.min(g.cam, g.child);
  },
  hidden() {
    const r = rng(7407);
    const tests = [[[0, 0, null, 0, 0]], [[0, 0, null, 0, null, 0, null, null, 0]], [[0]], [[0, 0]], [[0, 0, 0]], [[0, 0, 0, 0, 0, 0, 0]], [[0, null, 0, null, 0]], [[0, 0, 0, null, 0, 0, null]]];
    for (const n of [6, 15, 40, 120, 300, 700]) tests.push([randomTree(r, n, 0, 0)]);
    const chain = (n) => { const a = [0]; for (let i = 1; i < n; i++) a.push(null, 0); return a; };
    tests.push([chain(300)]);
    return tests;
  },
};
