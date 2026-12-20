import { rng, int, str } from '../lib.js';

const isAlnum = (c) => /[a-z0-9]/i.test(c);

export default {
  slug: 'valid-palindrome-alnum',
  title: 'Valid Palindrome (Letters and Digits Only)',
  topic: 'strings',
  difficulty: 'easy',
  tags: ['string', 'two-pointers'],
  description: `Given a string \`s\`, return \`true\` if it reads the same forwards and backwards after you:

1. remove every character that is not a letter or a digit, and
2. treat uppercase and lowercase letters as the same.

An empty string, or one with nothing left after cleaning, counts as a palindrome.`,
  constraints: ['0 <= s.length <= 2 * 10^5', 's contains printable ASCII characters.'],
  signature: { name: 'isPalindromeAlnum', params: [{ name: 's', type: 'string' }], returns: 'bool' },
  compare: 'exact',
  examples: [
    { args: ['A man, a plan, a canal: Panama'], explanation: 'After cleaning it becomes "amanaplanacanalpanama", which is a palindrome.' },
    { args: ['race a car'], explanation: 'After cleaning it becomes "raceacar", which is not a palindrome.' },
    { args: [' '], explanation: 'Nothing is left after cleaning, so the answer is true.' },
  ],
  hints: [
    'You could build a cleaned copy and compare it with its reverse. Can you avoid the extra copy?',
    'Put one pointer at each end and move them toward the middle.',
    'Skip any position that is not a letter or digit, then compare the two characters in lowercase.',
  ],
  approach: `Use two pointers, \`i\` from the left and \`j\` from the right. Advance \`i\` while it points at a character that is not a letter or digit, and retreat \`j\` the same way. If \`i >= j\` you have matched everything. Otherwise compare the two characters ignoring case; any mismatch means false. Each index is visited once and no extra string is built.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  solve([s]) {
    let i = 0, j = s.length - 1;
    while (i < j) {
      while (i < j && !isAlnum(s[i])) i++;
      while (i < j && !isAlnum(s[j])) j--;
      if (s[i].toLowerCase() !== s[j].toLowerCase()) return false;
      i++; j--;
    }
    return true;
  },
  brute([s]) {
    const clean = [...s].filter(isAlnum).join('').toLowerCase();
    return clean === [...clean].reverse().join('');
  },
  hidden() {
    const r = rng(505);
    const tests = [
      [''], ['a'], ['.,'], ['ab'], ['aa'], ['0P'], ['Aa'], ['ab_a'], ['No lemon, no melon'], ['Was it a car or a cat I saw?'],
      ['12321'], ['123abc321'], ['!!a!!'], ['a.b.a'], ['ab, ba!'], ['Madam, in Eden, I\'m Adam'],
    ];
    const alpha = 'abcAB12 ,.:!';
    for (const n of [6, 15, 60]) tests.push([str(r, n, alpha)]);
    for (const n of [10, 300, 2000]) { // true palindromes with noise
      const half = str(r, n, 'abcdeABCDE0123');
      const mirrored = half + [...half].reverse().join('');
      tests.push([mirrored.split('').map((c) => (int(r, 0, 3) === 0 ? c + '-' : c)).join('')]);
    }
    tests.push(['a'.repeat(4000) + 'b' + 'a'.repeat(3999)]); // off by one in the middle
    return tests;
  },
};
