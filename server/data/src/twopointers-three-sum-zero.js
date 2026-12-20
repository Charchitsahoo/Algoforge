import { rng, arr } from '../lib.js';

export default {
  slug: 'three-sum-zero',
  title: 'Triplets That Sum to Zero',
  topic: 'two-pointers-sliding-window',
  difficulty: 'medium',
  tags: ['two-pointers', 'sorting', 'array'],
  description: `Given an integer array \`nums\`, return all **distinct** triplets \`[a, b, c]\` of values taken from three different positions of the array such that \`a + b + c = 0\`.

Two triplets are the same if they contain the same values, whatever the order. Return each triplet only once. The triplets may be returned in any order, and the values inside a triplet in any order.`,
  constraints: ['0 <= nums.length <= 2000', '-10^6 <= nums[i] <= 10^6'],
  signature: { name: 'tripletsSummingToZero', params: [{ name: 'nums', type: 'int[]' }], returns: 'int[][]' },
  compare: 'unordered_nested',
  examples: [
    { args: [[-1, 0, 1, 2, -1, -4]], explanation: 'Two distinct triplets: [-1, -1, 2] and [-1, 0, 1].' },
    { args: [[0, 1, 1]], explanation: 'No three values add up to zero.' },
    { args: [[0, 0, 0, 0]], explanation: 'The triplet [0, 0, 0] is returned once, not four times.' },
  ],
  hints: [
    'A brute-force triple loop is O(n^3). Sorting the array makes it possible to fix one value and search for the other two quickly.',
    'After sorting, fix nums[i] and use two pointers (left after i, right at the end) to find pairs that sum to -nums[i].',
    'To avoid duplicate triplets, skip repeated values for i and also for the left and right pointers after a match.',
  ],
  approach: `Sort the array. For each index i (skipping values equal to the previous one) set \`left = i + 1\` and \`right = n - 1\`. If the three-value sum is zero, record it, move both pointers and skip duplicate values; if the sum is too small move left up, if too large move right down. Sorting costs O(n log n) and the double loop O(n^2), so the total is O(n^2).`,
  timeComplexity: 'O(n^2)',
  spaceComplexity: 'O(1) extra besides the output',
  solve([nums]) {
    const a = [...nums].sort((x, y) => x - y);
    const out = [];
    for (let i = 0; i < a.length - 2; i++) {
      if (i > 0 && a[i] === a[i - 1]) continue;
      let l = i + 1;
      let r = a.length - 1;
      while (l < r) {
        const s = a[i] + a[l] + a[r];
        if (s < 0) l++;
        else if (s > 0) r--;
        else {
          out.push([a[i], a[l], a[r]]);
          l++; r--;
          while (l < r && a[l] === a[l - 1]) l++;
          while (l < r && a[r] === a[r + 1]) r--;
        }
      }
    }
    return out;
  },
  brute([nums]) {
    // for every pair, look up the third value among later positions with a hash map
    const seen = new Set();
    const out = [];
    const pos = new Map();
    nums.forEach((v, i) => { if (!pos.has(v)) pos.set(v, []); pos.get(v).push(i); });
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) {
      const need = -nums[i] - nums[j];
      const list = pos.get(need);
      if (list && list.some((k) => k > j)) {
        const t = [nums[i], nums[j], need].sort((x, y) => x - y);
        const key = t.join(',');
        if (!seen.has(key)) { seen.add(key); out.push(t); }
      }
    }
    return out;
  },
  hidden() {
    const r = rng(2502);
    const tests = [[[]], [[0]], [[0, 0]], [[0, 0, 0]], [[0, 0, 0, 0]], [[-1, 0, 1, 2, -1, -4]], [[0, 1, 1]], [[1, 2, -3]], [[-2, 0, 1, 1, 2]], [[-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6]], [[1000000, -1000000, 0]], [[1, 1, -2, 1, 1, -2]], [[3, -1, -2, 0, 0]]];
    for (const [n, lo, hi] of [[20, -10, 10], [60, -30, 30], [150, -3000, 3000], [800, -100000, 100000], [1500, -1000000, 1000000]]) tests.push([arr(r, n, lo, hi)]);
    return tests;
  },
};
