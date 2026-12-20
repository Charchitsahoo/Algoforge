import { rng, int, arr } from '../lib.js';

export default {
  slug: 'jump-game-reach',
  title: 'Can You Reach the End',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['greedy', 'array', 'dynamic-programming'],
  description: `You are standing at index 0 of an array \`nums\`. The value \`nums[i]\` is the **maximum** number of positions you may jump forward from index \`i\`; you can jump any distance from 1 up to that value (or not at all if it is 0).

Return \`true\` if you can reach the last index, and \`false\` otherwise.`,
  constraints: ['1 <= nums.length <= 10^4', '0 <= nums[i] <= 10^5'],
  signature: { name: 'canReachEnd', params: [{ name: 'nums', type: 'int[]' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: [[2, 3, 1, 1, 4]], explanation: 'Jump 1 step to index 1, then 3 steps to the last index.' },
    { args: [[3, 2, 1, 0, 4]], explanation: 'Every path ends up at index 3, where the jump length is 0, so index 4 is out of reach.' },
    { args: [[0]], explanation: 'You are already at the last index.' },
  ],
  hints: [
    'Instead of finding a path, track how far you can possibly get.',
    'Scan left to right while keeping the farthest index reachable so far. If the current index is beyond it, you are stuck.',
    'At index i (if reachable), update farthest = max(farthest, i + nums[i]).',
  ],
  approach: `Greedy sweep. Maintain far, the farthest index reachable using the positions seen so far, starting at 0. For each index i from 0 to n - 1: if i > far, index i cannot be reached, so return false. Otherwise set far = max(far, i + nums[i]); if far reaches n - 1 you can stop early with true. A dynamic programming table of reachable indices solves it in O(n^2).`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([nums]) {
    let far = 0;
    for (let i = 0; i < nums.length; i++) {
      if (i > far) return false;
      far = Math.max(far, i + nums[i]);
    }
    return true;
  },
  brute([nums]) {
    const n = nums.length;
    const ok = new Array(n).fill(false);
    ok[n - 1] = true;
    for (let i = n - 2; i >= 0; i--) for (let j = i + 1; j <= Math.min(n - 1, i + nums[i]); j++) if (ok[j]) { ok[i] = true; break; }
    return ok[0];
  },
  hidden() {
    const r = rng(5041);
    const tests = [[[0]], [[5]], [[0, 1]], [[1, 0]], [[1, 0, 1]], [[2, 3, 1, 1, 4]], [[3, 2, 1, 0, 4]], [[2, 0, 0]], [[1, 1, 1, 1, 0]], [[100000, 0, 0, 0]], [[1, 2, 0, 1]]];
    for (const [n, hi] of [[10, 3], [60, 4], [300, 6], [1200, 8], [3000, 3], [3000, 100000]]) {
      tests.push([arr(r, n, 0, hi)]);
      const a = arr(r, n, 1, hi || 1);
      a[int(r, 1, n - 2)] = 0;
      tests.push([a.map((v, i) => (i === n - 1 ? 0 : v))]);
    }
    // forced-failure: a wall of zeros after a limited run
    const wall = Array.from({ length: 2000 }, (_, i) => (i < 1000 ? 2 : 0)); wall[1999] = 5; tests.push([wall]);
    return tests;
  },
};
