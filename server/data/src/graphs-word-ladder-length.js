import { rng, int, str } from '../lib.js';

const oneApart = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && ++d > 1) return false; return d === 1; };

export default {
  slug: 'word-ladder-length',
  title: 'Word Ladder Length',
  topic: 'graphs',
  difficulty: 'hard',
  tags: ['graph', 'bfs', 'shortest-path', 'string'],
  description: `A **word ladder** from \`beginWord\` to \`endWord\` is a sequence of words where each word differs from the previous one in exactly **one letter**, and every word after \`beginWord\` is in \`wordList\`. The \`beginWord\` itself does not have to be in the list.

Return the number of words in the **shortest** ladder, counting both \`beginWord\` and \`endWord\`. If \`endWord\` is not in \`wordList\`, or no ladder exists, return \`0\`.

All words have the same length and use only lowercase letters. \`beginWord\` and \`endWord\` are different.`,
  constraints: ['1 <= beginWord.length <= 8', 'endWord.length == beginWord.length', '1 <= wordList.length <= 500', 'All words have the same length and contain only lowercase English letters.', 'beginWord != endWord', 'The words in wordList are all different.'],
  signature: { name: 'ladderLength', params: [{ name: 'beginWord', type: 'string' }, { name: 'endWord', type: 'string' }, { name: 'wordList', type: 'string[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']], explanation: 'hit -> hot -> dot -> dog -> cog has 5 words.' },
    { args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']], explanation: '"cog" is not in the list, so no ladder exists: 0.' },
    { args: ['a', 'c', ['a', 'b', 'c']], explanation: 'a -> c is one step: the ladder has 2 words.' },
  ],
  hints: [
    'Treat each word as a node, with an edge between words that differ in exactly one letter. You want the shortest path, so use breadth-first search.',
    'Comparing every pair of words works for a small list, but you can find neighbours faster by trying every letter substitution of a word, or by grouping words by patterns such as "h*t".',
    'Mark words visited as soon as you enqueue them, and count levels of the BFS to get the ladder length.',
  ],
  approach: `Run a BFS from \`beginWord\`. For the current word, generate neighbours by replacing each position with each letter 'a'..'z' and keep those present in the word set and not yet visited. The BFS level at which \`endWord\` is first reached, counting the start as level 1, is the ladder length. If the queue empties first, return 0. Removing words from the set when they are discovered doubles as the visited check.`,
  timeComplexity: 'O(N * L * 26)',
  spaceComplexity: 'O(N * L)',
  solve([begin, end, list]) {
    const words = new Set(list);
    if (!words.has(end)) return 0;
    let frontier = [begin];
    words.delete(begin);
    for (let steps = 1; frontier.length; steps++) {
      const next = [];
      for (const w of frontier) {
        if (w === end) return steps;
        for (let i = 0; i < w.length; i++) for (let c = 97; c < 123; c++) {
          const cand = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
          if (words.has(cand)) { words.delete(cand); next.push(cand); }
        }
      }
      frontier = next;
    }
    return 0;
  },
  brute([begin, end, list]) {
    if (!list.includes(end)) return 0;
    const nodes = [begin, ...list.filter((w) => w !== begin)];
    const dist = new Map([[begin, 1]]);
    const queue = [begin];
    for (let qi = 0; qi < queue.length; qi++) {
      const u = queue[qi];
      for (const v of nodes) if (!dist.has(v) && oneApart(u, v)) { dist.set(v, dist.get(u) + 1); queue.push(v); }
    }
    return dist.get(end) || 0;
  },
  hidden() {
    const r = rng(3203);
    const tests = [['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']], ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']], ['a', 'c', ['a', 'b', 'c']], ['a', 'b', ['b']], ['ab', 'cd', ['ad', 'cd']], ['ab', 'cd', ['cb', 'cd', 'ad']], ['abc', 'xyz', ['abd', 'xyz']], ['hot', 'dog', ['hot', 'dog']], ['hot', 'dog', ['hot', 'dog', 'dot']], ['lead', 'gold', ['load', 'goad', 'gold', 'lead', 'road']]];
    const make = (len, alpha, count, endInList) => {
      const set = new Set();
      while (set.size < count) set.add(str(r, len, alpha));
      const list = [...set];
      const begin = str(r, len, alpha);
      let end = list[int(r, 0, list.length - 1)];
      if (end === begin) end = list[(list.indexOf(end) + 1) % list.length];
      if (!endInList) return [begin, end, list.filter((w) => w !== end)];
      return [begin, end, list];
    };
    for (const [len, alpha, count] of [[3, 'abc', 20], [4, 'abc', 60], [5, 'ab', 30], [5, 'abcd', 400], [8, 'abc', 500], [6, 'abc', 500]]) tests.push(make(len, alpha, count, true));
    tests.push(make(4, 'abc', 60, false));
    // a long forced chain: each word is one step from the next
    const chain = ['aaaa', 'aaab', 'aabb', 'abbb', 'bbbb', 'bbbc', 'bbcc', 'bccc', 'cccc'];
    tests.push(['aaaa', 'cccc', chain.slice(1)]);
    for (const t of tests) { if (new Set(t[2]).size !== t[2].length) throw new Error('duplicate words'); if (t[0] === t[1]) throw new Error('begin equals end'); }
    return tests;
  },
};
