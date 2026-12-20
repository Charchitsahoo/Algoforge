import { rng, int, arr } from '../lib.js';

export default {
  slug: 'assign-cookies',
  title: 'Assign Cookies',
  topic: 'heaps-greedy',
  difficulty: 'easy',
  tags: ['greedy', 'sorting', 'two-pointers'],
  description: `You are handing out cookies to children. Child \`i\` has a **greed factor** \`g[i]\`: the smallest cookie size that will make the child content. Cookie \`j\` has size \`s[j]\`.

Each child can receive **at most one** cookie and each cookie can be given to **at most one** child. A child is content when they receive a cookie with \`s[j] >= g[i]\`. Return the **maximum number of content children**.`,
  constraints: ['1 <= g.length, s.length <= 300', '1 <= g[i], s[j] <= 1000'],
  signature: { name: 'findContentChildren', params: [{ name: 'g', type: 'int[]' }, { name: 's', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[1, 2, 3], [1, 1]], explanation: 'Only the child with greed 1 can be satisfied, using either cookie.' },
    { args: [[1, 2], [1, 2, 3]], explanation: 'Give cookie 1 to greed 1 and cookie 2 to greed 2: both are content.' },
    { args: [[5], [1, 2]], explanation: 'No cookie is large enough.' },
  ],
  hints: [
    'Think about which cookie is the best one to give to the least greedy child.',
    'Sort both arrays.',
    'Walk through the cookies from smallest to largest; whenever the current cookie satisfies the least greedy unsatisfied child, give it and move to the next child.',
  ],
  approach: `Sort greed factors and cookie sizes. Use two pointers: i over children, j over cookies. If s[j] >= g[i], child i is satisfied with the smallest cookie that works, so advance both pointers and count one; otherwise the cookie is too small for every remaining child, so advance only j. Using the smallest possible cookie for each child never hurts later children.`,
  timeComplexity: 'O(n log n + m log m)',
  spaceComplexity: 'O(1) extra',
  solve([g, s]) {
    const a = [...g].sort((x, y) => x - y);
    const b = [...s].sort((x, y) => x - y);
    let i = 0;
    for (let j = 0; j < b.length && i < a.length; j++) if (b[j] >= a[i]) i++;
    return i;
  },
  brute([g, s]) {
    // maximum bipartite matching (Kuhn)
    const matchCookie = new Array(s.length).fill(-1);
    const tryChild = (i, seen) => {
      for (let j = 0; j < s.length; j++) {
        if (s[j] >= g[i] && !seen[j]) {
          seen[j] = true;
          if (matchCookie[j] === -1 || tryChild(matchCookie[j], seen)) { matchCookie[j] = i; return true; }
        }
      }
      return false;
    };
    let cnt = 0;
    for (let i = 0; i < g.length; i++) if (tryChild(i, new Array(s.length).fill(false))) cnt++;
    return cnt;
  },
  hidden() {
    const r = rng(6301);
    const tests = [[[1, 2, 3], [1, 1]], [[1, 2], [1, 2, 3]], [[5], [1, 2]], [[1], [1]], [[2], [1]], [[1, 1, 1], [1, 1, 1]], [[3, 3, 3], [4]], [[10, 9, 8, 7], [5, 6, 7, 8]]];
    for (const [n, m, hi] of [[10, 10, 10], [50, 40, 100], [100, 100, 1000], [300, 300, 1000], [300, 100, 500], [100, 300, 500], [300, 300, 5], [300, 300, 1]]) tests.push([arr(r, n, 1, hi), arr(r, m, 1, hi)]);
    return tests;
  },
};
