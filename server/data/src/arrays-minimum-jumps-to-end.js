import { rng, int } from '../lib.js';

export default {
  slug: 'minimum-jumps-to-end',
  title: 'Minimum Jumps to the End',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['greedy', 'array', 'bfs'],
  description: `You start at index \`0\` of \`nums\`. From index \`i\` you may jump forward to any index \`i + j\` with \`1 <= j <= nums[i]\`. Return the **minimum number of jumps** needed to reach the last index. The last index is always reachable.`,
  constraints: ['1 <= nums.length <= 2000', '0 <= nums[i] <= 1000', 'The last index is always reachable from index 0'],
  signature: { name: 'jump', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[2, 3, 1, 1, 4]], explanation: 'Jump 1 step to index 1, then 3 steps to the end: 2 jumps.' },
    { args: [[2, 3, 0, 1, 4]], explanation: 'The same route works around the zero.' },
    { args: [[0]], explanation: 'You already stand on the last index.' },
  ],
  hints: [
    'Think in levels: all indices reachable with 1 jump, then with 2 jumps, and so on.',
    'Track the farthest index reachable with the current number of jumps.',
    'When you pass the end of the current level, count a jump and extend to the farthest reach.',
  ],
  approach: `Greedy BFS by levels. Keep curEnd (the last index reachable with the jumps used so far) and farthest (the best i + nums[i] seen). Scan i from 0 to n - 2: update farthest; when i reaches curEnd, one more jump is needed, so increment jumps and set curEnd = farthest. The count at the end is the minimum, since each level is the widest possible reach.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let jumps = 0;
    let end = 0;
    let far = 0;
    for (let i = 0; i < nums.length - 1; i++) {
      far = Math.max(far, i + nums[i]);
      if (i === end) { jumps++; end = far; }
    }
    return jumps;
  },
  brute([nums]) {
    const n = nums.length;
    const dp = new Array(n).fill(Infinity);
    dp[0] = 0;
    for (let i = 0; i < n; i++) for (let j = 1; j <= nums[i] && i + j < n; j++) dp[i + j] = Math.min(dp[i + j], dp[i] + 1);
    return dp[n - 1];
  },
  hidden() {
    const r = rng(7005);
    const tests = [[[2, 3, 1, 1, 4]], [[2, 3, 0, 1, 4]], [[0]], [[1]], [[1, 1, 1, 1]], [[5, 0, 0, 0, 0, 0]], [[1, 2, 3]], [[4, 1, 0, 0, 4]], [[2, 0, 2, 0, 1]]];
    const mk = (n, hi, pz) => {
      const a = [];
      let far = 0;
      for (let i = 0; i < n; i++) {
        let v = r() < pz ? 0 : int(r, 1, hi);
        if (v === 0 && far <= i && i < n - 1) v = int(r, 1, hi);
        a.push(v);
        far = Math.max(far, i + v);
      }
      return a;
    };
    for (const [n, hi, pz] of [[8, 3, 0.3], [30, 5, 0.3], [100, 10, 0.4], [500, 5, 0.5], [2000, 3, 0.4], [2000, 1000, 0.1], [2000, 2, 0.3]]) tests.push([mk(n, hi, pz)]);
    tests.push([Array(2000).fill(1)]);
    return tests;
  },
};
