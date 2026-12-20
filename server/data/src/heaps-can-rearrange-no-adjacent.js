import { rng, int, str } from '../lib.js';

export default {
  slug: 'can-rearrange-no-adjacent',
  title: 'Rearrange With No Neighbours Equal',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['greedy', 'counting', 'heap'],
  description: `Given a string \`s\` of lowercase letters, decide whether its letters can be **rearranged** so that no two adjacent characters are the same. Return \`true\` if such a rearrangement exists and \`false\` otherwise.

You do not need to produce the rearranged string, only the yes or no answer.`,
  constraints: ['1 <= s.length <= 5000', 's contains only lowercase English letters'],
  signature: { name: 'canRearrange', params: [{ name: 's', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['aab'], explanation: 'Rearranging to "aba" keeps equal letters apart.' },
    { args: ['aaab'], explanation: 'Three a letters need at least two other letters to separate them, and there is only one.' },
    { args: ['abc'], explanation: 'All letters are different so any order works.' },
  ],
  hints: [
    'Only the most frequent letter can cause trouble. Why?',
    'The most frequent letter can occupy every other position at best. How many positions is that for length n?',
    'The answer is true exactly when the highest count is at most ceil(n / 2), that is (n + 1) / 2 with integer division.',
  ],
  approach: `Count the letters and let m be the largest count. The most frequent letter must go into positions that are not adjacent, and a string of length n has room for at most ceil(n / 2) non-adjacent positions. So the answer is false when m > (n + 1) / 2. Otherwise a valid arrangement always exists: place the letters sorted by frequency into the even positions first and then the odd positions. A heap-based greedy that always takes the most frequent letter different from the previous one produces the arrangement itself.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([s]) {
    const cnt = new Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    return Math.max(...cnt) <= Math.floor((s.length + 1) / 2);
  },
  brute([s]) {
    // actually build the arrangement greedily and see whether it succeeds
    const cnt = new Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    let prev = -1;
    for (let i = 0; i < s.length; i++) {
      let pick = -1;
      for (let c = 0; c < 26; c++) if (c !== prev && cnt[c] > 0 && (pick < 0 || cnt[c] > cnt[pick])) pick = c;
      if (pick < 0) return false;
      cnt[pick]--;
      prev = pick;
    }
    return true;
  },
  hidden() {
    const r = rng(5040);
    const tests = [['a'], ['aa'], ['ab'], ['aab'], ['aaab'], ['abc'], ['aabb'], ['aaabb'], ['aaaabb'], ['aaaaabbbb'], ['zzzzyx'], ['abababab'], ['aabbcc'], ['aaabbbccc']];
    for (const n of [7, 20, 101, 500, 2000, 5000]) {
      tests.push([str(r, n, 'abcdef')]);
      const heavy = Math.ceil(n / 2);
      const s = 'a'.repeat(heavy) + str(r, n - heavy, 'bcdefg');
      tests.push([[...s].sort(() => r() - 0.5).join('')]);
      const s2 = 'a'.repeat(heavy + 1) + str(r, n - heavy - 1, 'bcdefg');
      tests.push([[...s2].sort(() => r() - 0.5).join('')]);
    }
    return tests;
  },
};
