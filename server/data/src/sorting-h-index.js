import { rng, arr } from '../lib.js';

export default {
  slug: 'h-index',
  title: 'Researcher H-Index',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['sorting', 'counting-sort', 'array'],
  description: `\`citations[i]\` is the number of citations of the researcher's \`i\`-th paper. The **h-index** is the largest \`h\` such that the researcher has at least \`h\` papers with at least \`h\` citations each. Return the h-index.`,
  constraints: ['1 <= citations.length <= 5000', '0 <= citations[i] <= 1000'],
  signature: { name: 'hIndex', params: [{ name: 'citations', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 0, 6, 1, 5]], explanation: 'Three papers have at least 3 citations (3, 6, 5), and the others have at most 3, so h = 3.' },
    { args: [[1, 3, 1]], explanation: 'Only one paper has at least 2 citations, but one paper has at least 1: h = 1.' },
    { args: [[0, 0]], explanation: 'No paper has a citation.' },
  ],
  hints: [
    'Sort the citations in descending order.',
    'The h-index is the largest position p (1-indexed) where citations[p] >= p.',
    'A counting array avoids sorting: h cannot exceed the number of papers.',
  ],
  approach: `Sort descending. Walk with index i from 0; while citations[i] >= i + 1 the researcher has i + 1 papers with at least i + 1 citations, so h = i + 1. Stop at the first failure. Equivalently use a counting array capped at n and scan from the top accumulating papers.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(1) extra',
  solve([c]) {
    const s = [...c].sort((a, b) => b - a);
    let h = 0;
    while (h < s.length && s[h] >= h + 1) h++;
    return h;
  },
  brute([c]) {
    let best = 0;
    for (let h = 1; h <= c.length; h++) if (c.filter((x) => x >= h).length >= h) best = h;
    return best;
  },
  hidden() {
    const r = rng(7302);
    const tests = [[[3, 0, 6, 1, 5]], [[1, 3, 1]], [[0, 0]], [[0]], [[100]], [[1, 1, 1, 1]], [[5, 5, 5, 5, 5]], [[10, 8, 5, 4, 3]], [[25, 8, 5, 3, 3]]];
    for (const [n, hi] of [[10, 10], [100, 30], [1000, 1000], [5000, 1000], [5000, 50], [5000, 2]]) tests.push([arr(r, n, 0, hi)]);
    return tests;
  },
};
