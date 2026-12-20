export default {
  slug: 'count-bits-table',
  title: 'Bit Counts Up To N',
  topic: 'bit-manipulation',
  difficulty: 'easy',
  tags: ['bit-manipulation', 'dynamic-programming'],
  description: `Given a non-negative integer \`n\`, return an array \`ans\` of length \`n + 1\` where \`ans[i]\` is the number of \`1\` bits in the binary representation of \`i\`.

For example, 5 is \`101\` in binary, which has two 1 bits. A solution that counts the bits of every number separately takes O(n log n); aim for O(n) by reusing earlier answers.`,
  constraints: ['0 <= n <= 12000'],
  signature: { name: 'countBitsTable', params: [{ name: 'n', type: 'int' }], returns: 'int[]' },
  compare: 'exact',
  examples: [
    { args: [5], explanation: '0 -> 0, 1 -> 1, 2 (10) -> 1, 3 (11) -> 2, 4 (100) -> 1, 5 (101) -> 2.' },
    { args: [2], explanation: 'The counts for 0, 1 and 2 are [0, 1, 1].' },
    { args: [0], explanation: 'Only the number 0, which has no 1 bits.' },
  ],
  hints: [
    'Look at i and i >> 1 (i shifted right by one). How are their bit counts related?',
    'i has the same bits as i >> 1 plus the lowest bit, which is i & 1.',
    'So ans[i] = ans[i >> 1] + (i & 1). Fill the array from left to right.',
  ],
  approach: `Dropping the last bit of i gives i >> 1, whose count was already computed, and the dropped bit is i & 1. Therefore \`ans[i] = ans[i >> 1] + (i & 1)\`. Filling the table for i from 1 to n takes constant time per entry.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n) for the output',
  solve([n]) {
    const ans = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) ans[i] = ans[i >> 1] + (i & 1);
    return ans;
  },
  brute([n]) {
    return Array.from({ length: n + 1 }, (_, i) => { let c = 0; for (let x = i; x > 0; x = Math.floor(x / 2)) c += x % 2; return c; });
  },
  hidden() {
    return [[0], [1], [2], [3], [4], [5], [7], [8], [15], [16], [31], [100], [255], [1000], [4095], [4096], [10000], [12000]];
  },
};
