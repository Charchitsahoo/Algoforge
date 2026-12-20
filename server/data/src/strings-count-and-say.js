import { rng } from '../lib.js';

export default {
  slug: 'count-and-say',
  title: 'Count and Say',
  topic: 'strings',
  difficulty: 'easy',
  tags: ['string', 'simulation', 'run-length'],
  description: `The **count-and-say** sequence is built term by term. The first term is \`"1"\`. To get the next term, read the previous term aloud as groups of equal digits: for each run of identical digits, write the **length of the run** followed by the **digit**.

For example, \`"21"\` is "one 2, one 1", so the next term is \`"1211"\`. Given \`n\`, return the \`n\`-th term of the sequence.`,
  constraints: ['1 <= n <= 30'],
  signature: { name: 'countAndSay', params: [{ name: 'n', type: 'int' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: [1], explanation: 'The first term is "1".' },
    { args: [4], explanation: '"1" -> "11" -> "21" -> "1211".' },
    { args: [5], explanation: '"1211" is one 1, one 2, two 1s, so the next term is "111221".' },
  ],
  hints: [
    'Generate the terms one after another, starting from "1".',
    'To transform a term, walk through it and measure each run of equal digits.',
    'Append the run length and then the digit to build the next term.',
  ],
  approach: `Simulation. Start with s = "1". Repeat n - 1 times: scan s with two indices to find each maximal run of the same digit, append the run length followed by the digit to a new string, and replace s with the new string. The term lengths grow by roughly 30 percent per step, so n = 30 still gives a string of only a few thousand characters.`,
  timeComplexity: 'O(L) per step, where L is the length of the current term',
  spaceComplexity: 'O(L)',
  solve([n]) {
    let s = '1';
    for (let t = 1; t < n; t++) {
      let out = '';
      let i = 0;
      while (i < s.length) {
        let j = i;
        while (j < s.length && s[j] === s[i]) j++;
        out += `${j - i}${s[i]}`;
        i = j;
      }
      s = out;
    }
    return s;
  },
  brute([n]) {
    let s = '1';
    for (let t = 1; t < n; t++) s = s.replace(/(\d)\1*/g, (m, d) => `${m.length}${d}`);
    return s;
  },
  hidden() {
    rng(6507);
    return [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 18, 20, 25, 28, 30].map((n) => [n]);
  },
};
