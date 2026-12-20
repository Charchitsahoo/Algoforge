import { rng, int, str } from '../lib.js';

export default {
  slug: 'longest-after-replacements',
  title: 'Longest Run After Replacements',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'sliding-window'],
  description: `You are given a string \`s\` of uppercase letters and an integer \`k\`. In one operation you may change any single character of \`s\` into any other uppercase letter. You may use at most \`k\` operations.

Return the length of the longest substring that can be made of one repeated letter using at most \`k\` operations.`,
  constraints: ['1 <= s.length <= 10^4', 's contains only uppercase English letters.', '0 <= k <= s.length'],
  signature: { name: 'longestAfterReplacements', params: [{ name: 's', type: 'string' }, { name: 'k', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['ABAB', 2], explanation: 'Change both A\'s to B (or both B\'s to A) to get a run of 4.' },
    { args: ['AABABBA', 1], explanation: 'Change the single B at index 3 to A to get "AAAA" of length 4.' },
    { args: ['ABCDE', 0], explanation: 'No changes allowed, so the best run is a single letter.' },
  ],
  hints: [
    'For a fixed window, the cheapest way to make it uniform is to keep its most frequent letter and change the rest.',
    'A window of length L is valid when L - (count of its most frequent letter) <= k.',
    'Slide a window: grow the right end, and move the left end only when the window becomes invalid.',
  ],
  approach: `Maintain a window [l, r] with letter counts and the highest count seen in it. After adding s[r], if window length minus the max count exceeds k, remove s[l] and advance l by one. The window never shrinks below its best size, so the final window length is the answer. The max count need not be lowered when the window shrinks, because only a larger count can improve the result.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([s, k]) {
    const cnt = new Array(26).fill(0);
    let l = 0;
    let best = 0;
    let maxc = 0;
    for (let r = 0; r < s.length; r++) {
      maxc = Math.max(maxc, ++cnt[s.charCodeAt(r) - 65]);
      if (r - l + 1 - maxc > k) cnt[s.charCodeAt(l++) - 65]--;
      best = Math.max(best, r - l + 1);
    }
    return best;
  },
  brute([s, k]) {
    let best = 0;
    for (let i = 0; i < s.length; i++) {
      const cnt = new Array(26).fill(0);
      let mx = 0;
      for (let j = i; j < s.length; j++) {
        mx = Math.max(mx, ++cnt[s.charCodeAt(j) - 65]);
        if (j - i + 1 - mx <= k) best = Math.max(best, j - i + 1);
      }
    }
    return best;
  },
  hidden() {
    const r = rng(2205);
    const tests = [['A', 0], ['A', 1], ['AB', 0], ['AB', 1], ['ABAB', 2], ['AABABBA', 1], ['ABCDE', 0], ['ABCDE', 5], ['AAAA', 0], ['AAAB', 1], ['ABBB', 2], ['BAAAB', 2], ['ABCABC', 3]];
    for (const [n, al, k] of [[30, 'AB', 3], [100, 'ABC', 5], [500, 'ABCD', 20], [1500, 'AB', 100], [1500, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 50]]) tests.push([str(r, n, al), k]);
    tests.push(['A'.repeat(1500), 0], [str(r, 1500, 'AB'), 1500], [str(r, 1500, 'AB'), 0]);
    return tests;
  },
};
