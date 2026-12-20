import { rng, int } from '../lib.js';

export default {
  slug: 'restore-ip-addresses',
  title: 'Restore IP Addresses',
  topic: 'recursion-backtracking',
  difficulty: 'medium',
  tags: ['backtracking', 'strings'],
  description: `A valid IPv4 address consists of **exactly four numbers** separated by dots. Each number is between \`0\` and \`255\` and **must not have leading zeros** (so \`"0"\` is fine, but \`"01"\` and \`"00"\` are not).

Given a string \`s\` containing only digits, insert three dots to turn it into a valid IP address **without reordering or removing digits**. Return all possible valid addresses, sorted in **ascending string order** (comparing characters, where \`.\` comes before every digit).`,
  constraints: ['1 <= s.length <= 12', 's consists of digits only'],
  signature: { name: 'restoreIpAddresses', params: [{ name: 's', type: 'string' }], returns: 'string[]' },
  compare: 'exact',
  examples: [
    { args: ['25525511135'], explanation: '"255.255.11.135" and "255.255.111.35" are the two valid splits.' },
    { args: ['0000'], explanation: 'Each number must be a single "0" because leading zeros are not allowed.' },
    { args: ['101023'], explanation: 'Several splits are valid, such as "1.0.10.23" and "10.10.2.3".' },
  ],
  hints: [
    'Choose the length (1 to 3) of each of the four numbers in turn.',
    'A number is valid if it is at most 255 and, when it has more than one digit, does not start with 0.',
    'Prune: after choosing some numbers, the remaining digits must still be enough (and not too many) for the remaining parts.',
  ],
  approach: `Backtracking over four parts. For each part try lengths 1 to 3 starting at the current index; accept a chunk only if its numeric value is <= 255 and it has no leading zero (unless it is exactly "0"). After four parts, the address is valid only if all digits were consumed. Collect the strings and sort them to produce the required ascending order.`,
  timeComplexity: 'O(3^4) choices, i.e. constant',
  spaceComplexity: 'O(1) besides output',
  solve([s]) {
    const out = [];
    const go = (i, parts) => {
      if (parts.length === 4) { if (i === s.length) out.push(parts.join('.')); return; }
      for (let len = 1; len <= 3 && i + len <= s.length; len++) {
        const piece = s.slice(i, i + len);
        if (piece.length > 1 && piece[0] === '0') continue;
        if (Number(piece) > 255) continue;
        go(i + len, [...parts, piece]);
      }
    };
    go(0, []);
    return out.sort();
  },
  brute([s]) {
    const out = [];
    const ok = (p) => p.length > 0 && p.length <= 3 && (p === '0' || p[0] !== '0') && Number(p) <= 255;
    for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) for (let c = 1; c <= 3; c++) {
      const d = s.length - a - b - c;
      if (d < 1 || d > 3) continue;
      const parts = [s.slice(0, a), s.slice(a, a + b), s.slice(a + b, a + b + c), s.slice(a + b + c)];
      if (parts.every(ok)) out.push(parts.join('.'));
    }
    return out.sort();
  },
  hidden() {
    const r = rng(6406);
    const tests = [['25525511135'], ['0000'], ['101023'], ['1111'], ['111'], ['255255255255'], ['1234'], ['010010'], ['00000'], ['999999999999'], ['1'], ['123456789012']];
    for (let i = 0; i < 10; i++) tests.push([Array.from({ length: int(r, 4, 12) }, () => String(int(r, 0, i % 2 ? 2 : 9))).join('')]);
    return [...new Map(tests.map((t) => [t[0], t])).values()];
  },
};
