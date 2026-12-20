export default {
  slug: 'ordered-permutations',
  title: 'Permutations in Order',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'recursion', 'permutations'],
  description: `Given an array \`nums\` of **distinct** integers sorted in ascending order, return all of its permutations (every possible ordering of its elements).

Return the permutations in **lexicographic order**: compare two permutations element by element from the left, and the one with the smaller value at the first difference comes first. Because \`nums\` is sorted, this is the order you get by always trying the unused elements from left to right.`,
  constraints: ['1 <= nums.length <= 6', '-10 <= nums[i] <= 10', 'All values are different and nums is sorted in ascending order.'],
  signature: { name: 'permutationsInOrder', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[][]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3]], explanation: 'Six permutations, in order: [1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1].' },
    { args: [[0, 1]], explanation: 'Two permutations: [0, 1] and [1, 0].' },
    { args: [[1]], explanation: 'A single element has one permutation.' },
  ],
  hints: [
    'Build a permutation position by position. At each position, which values are still available?',
    'Keep a "used" marker per element. For each position try every unused element, recurse, then undo the choice.',
    'Trying elements from left to right at each position produces the permutations already in lexicographic order.',
  ],
  approach: `Backtracking: maintain the current partial permutation and a boolean array of used elements. When the partial permutation has n elements, store a copy. Otherwise, for each index from left to right that is not used, mark it used, append it, recurse, then remove it and unmark it. There are n! results, and building each takes O(n).`,
  timeComplexity: 'O(n * n!)',
  spaceComplexity: 'O(n) recursion plus the output',
  solve([nums]) {
    const out = [];
    const used = new Array(nums.length).fill(false);
    const cur = [];
    const go = () => {
      if (cur.length === nums.length) { out.push([...cur]); return; }
      for (let i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true; cur.push(nums[i]);
        go();
        cur.pop(); used[i] = false;
      }
    };
    go();
    return out;
  },
  brute([nums]) {
    // iterate with the "next permutation" algorithm instead of recursion
    const a = [...nums];
    const out = [[...a]];
    for (;;) {
      let i = a.length - 2;
      while (i >= 0 && a[i] > a[i + 1]) i--;
      if (i < 0) break;
      let j = a.length - 1;
      while (a[j] < a[i]) j--;
      [a[i], a[j]] = [a[j], a[i]];
      const tail = a.splice(i + 1).reverse();
      a.push(...tail);
      out.push([...a]);
    }
    return out;
  },
  hidden() {
    return [[[1]], [[0, 1]], [[1, 2, 3]], [[-1, 0, 1]], [[1, 2, 3, 4]], [[-3, 2, 5, 9]], [[1, 2, 3, 4, 5]], [[-10, -5, 0, 5, 10]], [[0, 1, 2, 3, 4, 5]], [[-4, -3, -2, 1, 7, 10]], [[2, 3]], [[-10, 10]], [[1, 5, 6]]];
  },
};
