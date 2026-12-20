import { rng, int, str } from '../lib.js';

export default {
  slug: 'parse-integer-clamped',
  title: 'Parse an Integer',
  topic: 'strings',
  difficulty: 'medium',
  tags: ['string', 'parsing', 'overflow'],
  description: `Implement a function that converts a string to a 32-bit signed integer, following these steps:

1. Skip any leading space characters.
2. If the next character is \`+\` or \`-\`, remember the sign and move past it. Without a sign the number is positive.
3. Read digits until the first character that is not a digit or the end of the string. Ignore everything after that point.
4. If no digits were read, the result is \`0\`.
5. If the value is below -2^31, return -2147483648. If it is above 2^31 - 1, return 2147483647.

Leading zeros are allowed and do not change the value.`,
  constraints: ['0 <= s.length <= 200', 's contains letters, digits, spaces, \'+\', \'-\' and \'.\''],
  signature: { name: 'parseInteger', params: [{ name: 's', type: 'string' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['42'], explanation: 'Plain digits are read directly.' },
    { args: ['   -123 abc'], explanation: 'Spaces are skipped, the sign is negative, digits stop at the space before abc.' },
    { args: ['91283472332'], explanation: 'The value is above 2^31 - 1, so it is clamped to 2147483647.' },
    { args: ['words 987'], explanation: 'The first non-space character is not a sign or digit, so nothing is read and the result is 0.' },
  ],
  hints: [
    'Handle the steps in the stated order: spaces, sign, digits. Use an index that only moves forward.',
    'Build the number digit by digit as value = value * 10 + digit. Be careful: the value can pass the 32-bit limit before you notice.',
    'Check for overflow before each multiplication, or stop reading as soon as the value already exceeds the limit.',
  ],
  approach: `Walk an index through the string. Skip spaces, read an optional sign, then accumulate digits. After each digit, if the magnitude already exceeds the allowed bound (2147483647 for positive, 2147483648 for negative) return the matching clamp immediately, which also prevents overflow in fixed-width languages. If no digit was read the answer is 0.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([s]) {
    let i = 0;
    while (i < s.length && s[i] === ' ') i++;
    let sign = 1;
    if (i < s.length && (s[i] === '+' || s[i] === '-')) { if (s[i] === '-') sign = -1; i++; }
    let v = 0;
    while (i < s.length && s[i] >= '0' && s[i] <= '9') {
      v = v * 10 + (s.charCodeAt(i) - 48);
      if (sign === 1 && v > 2147483647) return 2147483647;
      if (sign === -1 && v > 2147483648) return -2147483648;
      i++;
    }
    return sign * v === 0 ? 0 : sign * v;
  },
  brute([s]) {
    const m = /^ *([+-]?)(\d+)/.exec(s);
    if (!m) return 0;
    let v = BigInt(m[2]);
    if (m[1] === '-') v = -v;
    if (v > 2147483647n) return 2147483647;
    if (v < -2147483648n) return -2147483648;
    return Number(v) === 0 ? 0 : Number(v);
  },
  hidden() {
    const r = rng(5008);
    const tests = [[''], [' '], ['0'], ['-0'], ['+1'], ['-1'], ['+-1'], ['--1'], ['  42'], ['4193 with words'], ['words and 987'], ['3.14159'], ['00012'], ['2147483647'], ['2147483648'], ['-2147483648'], ['-2147483649'], ['99999999999999999999999999'], ['-99999999999999999999999999'], ['   +0 123'], ['+ 5'], ['  -0012a42'], ['0000000000000000000000000000000000000000000012']];
    for (let k = 0; k < 8; k++) {
      const digits = str(r, int(r, 1, 14), '0123456789');
      tests.push([' '.repeat(int(r, 0, 3)) + ['', '+', '-'][int(r, 0, 2)] + digits + str(r, int(r, 0, 3), ' .ab1')]);
    }
    return tests;
  },
};
