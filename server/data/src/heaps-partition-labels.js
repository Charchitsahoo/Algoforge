import { rng, int } from '../lib.js';

export default {
  slug: 'partition-labels',
  title: 'Partition Labels',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['greedy', 'strings', 'two-pointers'],
  description: `You are given a string \`s\` of lowercase letters. Partition it into as many contiguous parts as possible so that **each letter appears in at most one part**.

Return an array with the **size of each part**, in order. The parts, joined back together, must give \`s\`.`,
  constraints: ['1 <= s.length <= 500', 's consists of lowercase English letters'],
  signature: { name: 'partitionLabels', params: [{ name: 's', type: 'string' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: ['ababcbacadefegdehijhklij'], explanation: 'The parts are "ababcbaca", "defegde" and "hijhklij": 9, 7 and 8 characters.' },
    { args: ['eccbbbbdec'], explanation: 'The letter e appears at both ends, which forces a single part of 10.' },
    { args: ['a'], explanation: 'One letter gives one part.' },
  ],
  hints: [
    'If a letter appears at position i and last at position j, everything from i to j must be in the same part.',
    'Precompute the last index of every letter.',
    'Scan the string keeping the farthest last index of letters seen in the current part; when the scan index reaches it, close the part.',
  ],
  approach: `Record last[c], the last index of each letter. Scan left to right with start (the beginning of the current part) and end (the farthest last occurrence of any letter seen so far in the part). For index i, set end = max(end, last[s[i]]). When i == end, no letter in the part occurs later, so close the part with size end - start + 1 and begin a new part at i + 1.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([s]) {
    const last = {};
    for (let i = 0; i < s.length; i++) last[s[i]] = i;
    const out = [];
    let start = 0;
    let end = 0;
    for (let i = 0; i < s.length; i++) {
      end = Math.max(end, last[s[i]]);
      if (i === end) { out.push(end - start + 1); start = i + 1; }
    }
    return out;
  },
  brute([s]) {
    const out = [];
    let start = 0;
    for (let cut = 1; cut <= s.length; cut++) {
      const left = new Set(s.slice(start, cut));
      let clash = false;
      for (let k = cut; k < s.length; k++) if (left.has(s[k])) { clash = true; break; }
      if (!clash) { out.push(cut - start); start = cut; }
    }
    return out;
  },
  hidden() {
    const r = rng(6304);
    const tests = [['ababcbacadefegdehijhklij'], ['eccbbbbdec'], ['a'], ['aa'], ['ab'], ['abc'], ['abab'], ['abcabc'], ['aabbcc'], ['zzzyyyxxx']];
    for (const [n, k] of [[20, 4], [60, 6], [120, 26], [300, 26], [500, 26], [500, 3], [500, 1], [500, 12]]) tests.push([Array.from({ length: n }, () => String.fromCharCode(97 + int(r, 0, k - 1))).join('')]);
    // block-structured string, many parts
    let blk = '';
    for (let i = 0; i < 20; i++) { const c = String.fromCharCode(97 + (i % 26)); blk += c + c + c; }
    tests.push([blk]);
    return tests;
  },
};
