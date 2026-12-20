import { rng, int } from '../lib.js';

export default {
  slug: 'largest-number-arrangement',
  title: 'Largest Number Arrangement',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['sorting', 'greedy', 'string', 'custom-comparator'],
  description: `Given a list of non-negative integers \`nums\`, arrange them so that, written one after another, they form the largest possible number. Return that number **as a string**, because it can be too large for an integer type.

For example, \`[3, 30, 34, 5, 9]\` gives \`"9534330"\`.`,
  constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 10^9'],
  signature: { name: 'largestNumberArrangement', params: [{ name: 'nums', type: 'int[]' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: [[10, 2]], explanation: '"210" is larger than "102".' },
    { args: [[3, 30, 34, 5, 9]], explanation: 'The best order is 9, 5, 34, 3, 30.' },
    { args: [[0, 0]], explanation: 'Leading zeros do not make a longer number: the answer is "0".' },
  ],
  hints: [
    'Sorting by numeric value is wrong: 9 should come before 34, but 3 should come before 30.',
    'Decide the order of two numbers a and b by comparing the strings a+b and b+a.',
    'Sort with that comparator (larger concatenation first), join the results, and handle the case where everything is zero.',
  ],
  approach: `Convert numbers to strings and sort them so that \`a\` comes before \`b\` when \`a + b > b + a\` as strings. This comparison is consistent (transitive), so the sort gives the optimal arrangement. Join the strings; if the first one is "0" every number was zero, so return "0".`,
  timeComplexity: 'O(n log n * L)',
  spaceComplexity: 'O(n * L)',
  solve([nums]) {
    const s = nums.map(String).sort((a, b) => (a + b < b + a ? 1 : a + b > b + a ? -1 : 0));
    return s[0] === '0' ? '0' : s.join('');
  },
  brute([nums]) {
    const s = nums.map(String);
    const strip = (t) => (/^0+$/.test(t) ? '0' : t);
    if (s.length <= 7) { // try every order
      let best = '';
      const go = (rest, acc) => {
        if (!rest.length) { if (acc.length > best.length || (acc.length === best.length && acc > best)) best = acc; return; }
        rest.forEach((x, i) => go([...rest.slice(0, i), ...rest.slice(i + 1)], acc + x));
      };
      go(s, '');
      return strip(best);
    }
    // larger inputs: repeatedly pick the element that gives the larger result when placed first
    const rest = [...s];
    let out = '';
    while (rest.length) {
      let bi = 0;
      for (let i = 1; i < rest.length; i++) if (rest[i] + rest[bi] > rest[bi] + rest[i]) bi = i;
      out += rest.splice(bi, 1)[0];
    }
    return strip(out);
  },
  hidden() {
    const r = rng(2405);
    const tests = [[[0]], [[7]], [[10, 2]], [[3, 30, 34, 5, 9]], [[0, 0]], [[0, 0, 1]], [[1, 11, 111]], [[12, 121]], [[824, 8247]], [[432, 43243]], [[1000000000, 999999999]], [[20, 1]], [[9, 99, 999]]];
    for (const [n, hi] of [[5, 10], [7, 100], [20, 1000], [60, 100000], [100, 1000000000], [100, 20]]) tests.push([Array.from({ length: n }, () => int(r, 0, hi))]);
    return tests;
  },
};
