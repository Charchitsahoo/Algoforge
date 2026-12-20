import { rng, int, str } from '../lib.js';

export default {
  slug: 'group-rearranged-words',
  title: 'Group Rearranged Words',
  topic: 'arrays-hashing',
  difficulty: 'medium',
  tags: ['hash-map', 'string', 'sorting'],
  description: `Two words are *rearrangements* of each other when they use exactly the same letters the same number of times, such as \`"listen"\` and \`"silent"\`.

Given an array of lowercase words, group together the words that are rearrangements of each other. Return the groups in any order, and the words inside a group in any order. Each input word must appear in exactly one group (duplicates stay in the group).`,
  constraints: ['0 <= words.length <= 1000', '0 <= words[i].length <= 40', 'words[i] contains only lowercase English letters.'],
  signature: { name: 'groupRearranged', params: [{ name: 'words', type: 'string[]' }], returns: 'string[][]' },
  compare: 'unordered_nested',
  examples: [
    { args: [['tea', 'ate', 'eat', 'tan', 'nat', 'bat']], explanation: 'tea, ate and eat share letters; tan and nat share letters; bat is alone.' },
    { args: [['']], explanation: 'The empty word forms a group of its own.' },
    { args: [['a', 'a']], explanation: 'Equal words use the same letters, so they share a group.' },
  ],
  hints: [
    'You need a "signature" that is identical for all rearrangements of a word and different otherwise.',
    'Sorting the letters of a word gives such a signature. Counting how many times each letter appears does too.',
    'Use a hash map from signature to the list of words that produced it, then return the map values.',
  ],
  approach: `Compute a canonical key for each word: its letters sorted, or its 26 letter counts. Put each word into a hash map under its key. The map values are exactly the groups. With sorted keys the cost is O(n * k log k) for n words of length k; counting keys makes it O(n * k).`,
  timeComplexity: 'O(n * k log k)',
  spaceComplexity: 'O(n * k)',
  solve([words]) {
    const m = new Map();
    for (const w of words) { const k = [...w].sort().join(''); if (!m.has(k)) m.set(k, []); m.get(k).push(w); }
    return [...m.values()];
  },
  brute([words]) {
    const groups = [];
    const same = (a, b) => a.length === b.length && [...a].sort().join('') === [...b].sort().join('');
    for (const w of words) {
      const g = groups.find((grp) => same(grp[0], w));
      if (g) g.push(w); else groups.push([w]);
    }
    return groups;
  },
  hidden() {
    const r = rng(2103);
    const tests = [[[]], [['']], [['', '']], [['a']], [['ab', 'ba']], [['abc', 'bca', 'cab', 'abd']], [['x', 'y', 'z']], [['aa', 'aa', 'aa']], [['ab', 'abc', 'cba', 'ba']], [['listen', 'silent', 'enlist', 'google', 'gogole']]];
    const gen = (n, len, alpha) => {
      const base = Array.from({ length: Math.max(2, Math.floor(n / 4)) }, () => str(r, len, alpha));
      return Array.from({ length: n }, () => [...base[int(r, 0, base.length - 1)]].sort(() => r() - 0.5).join(''));
    };
    tests.push([gen(30, 5, 'abc')], [gen(200, 8, 'abcdef')], [gen(1000, 12, 'abcdefghij')], [gen(900, 20, 'abcdefghijklmnopqrstuvwxyz')]);
    tests.push([Array.from({ length: 300 }, () => str(r, int(r, 0, 6), 'ab'))]);
    return tests;
  },
};
