import { rng, distinct } from '../lib.js';

export default {
  slug: 'bst-from-sorted-array',
  title: 'Balanced BST from Sorted Array',
  topic: 'trees-bst',
  difficulty: 'medium',
  tags: ['binary-search-tree', 'divide-and-conquer', 'recursion'],
  description: `Given an integer array \`nums\` sorted in ascending order, build a **height-balanced** binary search tree and return it as a level-order array (\`null\` for missing children).

So that the answer is unique, always pick the **lower middle** element as the root of a range: for the range \`[lo, hi]\` the root index is \`floor((lo + hi) / 2)\`. Build the left subtree from the elements before it and the right subtree from the elements after it.`,
  constraints: ['0 <= nums.length <= 3000', '-10^4 <= nums[i] <= 10^4', 'nums is strictly increasing'],
  signature: { name: 'sortedArrayToBST', params: [{ name: 'nums', type: 'int[]' }], returns: 'TreeNode' },
  compare: 'exact',
  examples: [
    { args: [[-10, -3, 0, 5, 9]], explanation: '0 is the middle; -10, -3 form the left subtree (root -10 since the lower middle is picked) and 5, 9 the right.' },
    { args: [[1, 3]], explanation: 'The lower middle is 1, so 3 becomes its right child: [1, null, 3].' },
    { args: [[]], explanation: 'An empty array gives an empty tree.' },
  ],
  hints: [
    'The root of a balanced BST should be the middle element, so both sides have about the same size.',
    'The left part of the array becomes the left subtree and the right part becomes the right subtree.',
    'Recurse on index ranges and serialize the result in level order.',
  ],
  approach: `Recursive build(lo, hi): if lo > hi return null; let mid = floor((lo + hi) / 2), create a node with nums[mid], then build the left from [lo, mid - 1] and the right from [mid + 1, hi]. Because sizes differ by at most one at every split the height is O(log n). Serialize with a BFS that writes null for missing children and trims trailing nulls.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(log n) recursion',
  solve([nums]) {
    const go = (lo, hi) => (lo > hi ? null : (() => { const m = (lo + hi) >> 1; return { val: nums[m], left: go(lo, m - 1), right: go(m + 1, hi) }; })());
    return ser(go(0, nums.length - 1));
  },
  brute([nums]) {
    const go = (a) => { if (!a.length) return null; const m = Math.floor((a.length - 1) / 2); return { val: a[m], left: go(a.slice(0, m)), right: go(a.slice(m + 1)) }; };
    return ser(go(nums));
  },
  hidden() {
    const r = rng(7405);
    const tests = [[[-10, -3, 0, 5, 9]], [[1, 3]], [[]], [[1]], [[1, 2, 3]], [[1, 2, 3, 4]], [[1, 2, 3, 4, 5, 6, 7]], [[1, 2, 3, 4, 5, 6]]];
    for (const n of [10, 31, 100, 500, 1000, 3000]) tests.push([distinct(r, n, -10000, 10000).sort((a, b) => a - b)]);
    return tests;
  },
};
function ser(root) {
  if (!root) return [];
  const out = [];
  const q = [root];
  for (let i = 0; i < q.length; i++) {
    const n = q[i];
    if (!n) { out.push(null); continue; }
    out.push(n.val);
    q.push(n.left, n.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}
