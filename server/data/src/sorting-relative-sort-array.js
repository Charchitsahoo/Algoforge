import { rng, int, arr, shuffle } from '../lib.js';

export default {
  slug: 'relative-sort-array',
  title: 'Sort by a Given Order',
  topic: 'sorting',
  difficulty: 'easy',
  tags: ['sorting', 'counting-sort', 'array'],
  description: `You are given two arrays, \`arr1\` and \`arr2\`. Every element of \`arr2\` is distinct and appears in \`arr1\`. Sort \`arr1\` so that elements appear in the same relative order as in \`arr2\`; elements of \`arr1\` that are not in \`arr2\` go at the end in ascending order.`,
  constraints: ['1 <= arr1.length <= 1000', '0 <= arr2.length <= arr1.length', '0 <= arr1[i], arr2[i] <= 1000', 'All elements of arr2 are distinct and occur in arr1'],
  signature: { name: 'relativeSortArray', params: [{ name: 'arr1', type: 'int[]' }, { name: 'arr2', type: 'int[]' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [[2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6]], explanation: 'Values follow the order 2,1,4,3,9,6, then the leftovers 7 and 19 ascending.' },
    { args: [[28, 6, 22, 8, 44, 17], [22, 28, 8, 6]], explanation: 'Order 22,28,8,6 then leftovers 17 and 44.' },
    { args: [[5, 1, 3], []], explanation: 'With no ordering given, everything is sorted ascending.' },
  ],
  hints: [
    'Values are small (at most 1000), so counting works well.',
    'Count each value in arr1, then emit values in the order of arr2 using their counts.',
    'Finally emit the remaining values in ascending order.',
  ],
  approach: `Count occurrences of every value 0..1000 in arr1. For each value of arr2 in order, append it as many times as counted and clear its count. Then scan values 0..1000 ascending and append the remaining counts. This is a counting sort with a custom prefix order.`,
  timeComplexity: 'O(n + V)',
  spaceComplexity: 'O(V)',
  solve([a, b]) {
    const c = new Array(1001).fill(0);
    for (const x of a) c[x]++;
    const out = [];
    for (const x of b) { while (c[x]-- > 0) out.push(x); c[x] = 0; }
    for (let v = 0; v <= 1000; v++) while (c[v]-- > 0) out.push(v);
    return out;
  },
  brute([a, b]) {
    const pos = new Map(b.map((x, i) => [x, i]));
    return [...a].sort((p, q) => {
      const ip = pos.has(p); const iq = pos.has(q);
      if (ip && iq) return pos.get(p) - pos.get(q);
      if (ip) return -1;
      if (iq) return 1;
      return p - q;
    });
  },
  hidden() {
    const r = rng(7301);
    const tests = [[[2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6]], [[28, 6, 22, 8, 44, 17], [22, 28, 8, 6]], [[5, 1, 3], []], [[1], [1]], [[1, 1, 1], [1]], [[3, 2, 1], [1, 2, 3]], [[0, 1000], [1000]]];
    for (const [n, hi, k] of [[10, 10, 3], [50, 20, 8], [300, 100, 40], [1000, 1000, 200], [1000, 30, 30], [1000, 1000, 0]]) {
      const a = arr(r, n, 0, hi);
      const vals = shuffle(r, [...new Set(a)]);
      tests.push([a, vals.slice(0, Math.min(k, vals.length))]);
    }
    return tests;
  },
};
