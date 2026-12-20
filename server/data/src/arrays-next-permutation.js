import { rng, arr } from '../lib.js';

export default {
  slug: 'next-permutation',
  title: 'Next Permutation',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['array', 'two-pointers', 'permutation'],
  description: `A **permutation** of an array is any rearrangement of its elements. The **next permutation** is the arrangement that comes right after the current one when all arrangements are sorted in lexicographic order. If the current arrangement is the last one (the elements are in descending order), the next permutation is the **first** one: the elements sorted in ascending order.

Given an integer array \`nums\` (which may contain duplicates), return its next permutation.`,
  constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 100'],
  signature: { name: 'nextPermutation', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3]], explanation: 'The arrangements in order are 123, 132, 213, ...; after 123 comes 132.' },
    { args: [[3, 2, 1]], explanation: 'Descending order is the last arrangement, so wrap around to ascending.' },
    { args: [[1, 1, 5]], explanation: 'With duplicates the next arrangement after 115 is 151.' },
  ],
  hints: [
    'Look at the array from the right. Find the first position i where nums[i] < nums[i + 1].',
    'Everything to the right of i is in descending order. Swap nums[i] with the smallest value in that suffix that is larger than nums[i].',
    'Then reverse the suffix so it becomes the smallest possible ordering.',
  ],
  approach: `Scan from the right to find the pivot i, the last index with nums[i] < nums[i+1]. If none exists the array is the last permutation; reverse it. Otherwise find the rightmost j > i with nums[j] > nums[i] (the smallest larger value in the descending suffix), swap nums[i] and nums[j], and reverse the suffix after i. The suffix was descending, and after the swap it still is, so reversing makes it ascending, the smallest arrangement for that prefix.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n) for the returned copy',
  solve([nums]) {
    const a = [...nums];
    let i = a.length - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i >= 0) {
      let j = a.length - 1;
      while (a[j] <= a[i]) j--;
      [a[i], a[j]] = [a[j], a[i]];
    }
    let l = i + 1;
    let h = a.length - 1;
    while (l < h) { [a[l], a[h]] = [a[h], a[l]]; l++; h--; }
    return a;
  },
  brute([nums]) {
    const n = nums.length;
    const cmp = (x, y) => { for (let i = 0; i < n; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
    if (n <= 8) {
      const perms = new Set();
      const used = new Array(n).fill(false);
      const cur = [];
      const sorted = [...nums].sort((x, y) => x - y);
      const go = () => {
        if (cur.length === n) { perms.add(cur.join(',')); return; }
        for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(sorted[i]); go(); cur.pop(); used[i] = false; }
      };
      go();
      const all = [...perms].map((p) => p.split(',').map(Number)).sort(cmp);
      const idx = all.findIndex((p) => cmp(p, nums) === 0);
      return all[(idx + 1) % all.length];
    }
    // larger inputs: for each pivot from the right, the smallest greater arrangement of the suffix
    for (let i = n - 2; i >= 0; i--) {
      const suffix = nums.slice(i).sort((x, y) => x - y);
      const bigger = suffix.find((v) => v > nums[i]);
      if (bigger !== undefined) {
        const rest = [...suffix];
        rest.splice(rest.indexOf(bigger), 1);
        return [...nums.slice(0, i), bigger, ...rest];
      }
    }
    return [...nums].sort((x, y) => x - y);
  },
  hidden() {
    const r = rng(6503);
    const tests = [[[1, 2, 3]], [[3, 2, 1]], [[1, 1, 5]], [[1]], [[1, 1]], [[1, 2]], [[2, 1]], [[1, 3, 2]], [[2, 3, 1]], [[5, 4, 7, 5, 3, 2]], [[1, 5, 1]], [[0, 0, 0]]];
    for (const [n, hi] of [[6, 3], [7, 5], [8, 100], [20, 5], [50, 100], [100, 100], [100, 2], [100, 1]]) tests.push([arr(r, n, 0, hi)]);
    tests.push([Array.from({ length: 100 }, (_, i) => 100 - i)]);
    tests.push([Array.from({ length: 100 }, (_, i) => i)]);
    return tests;
  },
};
