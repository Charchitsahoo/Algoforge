import { rng, int, shuffle, distinct } from '../lib.js';

export default {
  slug: 'peak-element-index',
  title: 'Find a Peak Element',
  topic: 'binary-search',
  difficulty: 'medium',
  tags: ['binary-search', 'array'],
  description: `A **peak** is an element strictly greater than both of its neighbours; the elements outside the array count as negative infinity, so an end element can be a peak. In this problem the array \`nums\` **strictly increases and then strictly decreases** (either part may be empty), so it has exactly one peak. Return the index of that peak in \`O(log n)\` time.`,
  constraints: ['1 <= nums.length <= 5000', '-10^5 <= nums[i] <= 10^5', 'nums strictly rises up to one peak and then strictly falls'],
  signature: { name: 'findPeakElement', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 3, 5, 4, 2]], explanation: 'The array rises to 5 at index 2 and then falls.' },
    { args: [[1, 2, 3]], explanation: 'The array only rises, so the last index is the peak.' },
    { args: [[7]], explanation: 'A single element is a peak.' },
  ],
  hints: [
    'Compare nums[mid] with nums[mid + 1].',
    'If nums[mid] < nums[mid + 1], a peak exists to the right; otherwise one exists at mid or to the left.',
    'Shrink the range until lo == hi.',
  ],
  approach: `Binary search on the slope. With lo = 0 and hi = n - 1, while lo < hi look at mid: if nums[mid] < nums[mid + 1] the sequence is still rising, so set lo = mid + 1; otherwise set hi = mid. When lo == hi it points to a peak. Since each test has one peak the answer is unique.`,
  timeComplexity: 'O(log n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let lo = 0;
    let hi = nums.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] < nums[mid + 1]) lo = mid + 1; else hi = mid;
    }
    return lo;
  },
  brute([nums]) {
    for (let i = 0; i < nums.length; i++) if ((i === 0 || nums[i - 1] < nums[i]) && (i === nums.length - 1 || nums[i + 1] < nums[i])) return i;
    return -1;
  },
  hidden() {
    const r = rng(7203);
    const mk = (n, peak) => {
      const vals = distinct(r, n, -100000, 100000).sort((x, y) => x - y);
      const others = shuffle(r, vals.slice(0, n - 1));
      const left = others.slice(0, peak).sort((x, y) => x - y);
      const right = others.slice(peak).sort((x, y) => y - x);
      return [...left, vals[n - 1], ...right];
    };
    const tests = [[[1, 3, 5, 4, 2]], [[1, 2, 3]], [[7]], [[3, 2, 1]], [[1, 2]], [[2, 1]], [[1, 5, 2]]];
    for (const [n, p] of [[10, 4], [100, 0], [100, 99], [1000, 500], [3000, 0], [3000, 2999], [5000, 3500], [5000, 1], [5000, 4998], [4001, 2000]]) tests.push([mk(n, p)]);
    return tests;
  },
};
