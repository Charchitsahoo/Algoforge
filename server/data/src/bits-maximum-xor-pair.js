import { rng, int, arr } from '../lib.js';

export default {
  slug: 'maximum-xor-pair',
  title: 'Maximum XOR of Two Numbers',
  topic: 'bit-manipulation',
  difficulty: 'medium',
  tags: ['bit-manipulation', 'hash-set', 'trie'],
  description: `Given an integer array \`nums\`, return the maximum value of \`nums[i] XOR nums[j]\` over all pairs of **different indices** \`i != j\`.

The XOR of two numbers has a 1 in every bit position where the two numbers differ. Two equal values at different indices are allowed and XOR to 0.`,
  constraints: ['2 <= nums.length <= 10^4', '0 <= nums[i] < 2^30'],
  signature: { name: 'maxXorPair', params: [{ name: 'nums', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[3, 10, 5, 25, 2, 8]], explanation: '5 XOR 25 = 28, and no pair does better.' },
    { args: [[14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]], explanation: '36 XOR 91 = 127, which sets all seven low bits, the best possible here.' },
    { args: [[7, 7]], explanation: 'Only one pair exists and 7 XOR 7 is 0.' },
  ],
  hints: [
    'Trying all pairs is O(n^2), too slow for large inputs. Think about building the answer one bit at a time from the top.',
    'For each prefix length from the top bit down, collect the set of prefixes of all numbers, and test whether a better answer prefix is achievable.',
    'A candidate answer with the next bit set works if two prefixes in the set XOR to that candidate. Use XOR with a set lookup: (candidate XOR a) in set.',
  ],
  approach: `Build the answer greedily from the highest bit (bit 29) down to bit 0. Keep the answer built so far. At each bit, shift every number right to get its prefix and put the prefixes in a hash set. Try candidate = answer | (1 << bit). The candidate is achievable if there exist prefixes a and b in the set with a XOR b equal to candidate prefix, which is true if (candidate_prefix XOR a) is also in the set for some a. If so keep the candidate. Another solution inserts every number into a binary trie and queries the opposite bit path for each number.`,
  timeComplexity: 'O(30 n)',
  spaceComplexity: 'O(n)',
  solve([nums]) {
    let ans = 0;
    for (let bit = 29; bit >= 0; bit--) {
      const prefixes = new Set(nums.map((x) => x >> bit));
      const cand = (ans | (1 << bit)) >> bit;
      let found = false;
      for (const p of prefixes) if (prefixes.has(p ^ cand)) { found = true; break; }
      if (found) ans |= 1 << bit;
    }
    return ans;
  },
  brute([nums]) {
    let best = 0;
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) best = Math.max(best, nums[i] ^ nums[j]);
    return best;
  },
  hidden() {
    const r = rng(5030);
    const tests = [[[0, 0]], [[1, 2]], [[5, 5]], [[0, 1073741823]], [[3, 10, 5, 25, 2, 8]], [[8, 10, 2]], [[2, 4]], [[1, 1, 1, 1]], [[1073741823, 1073741822, 0]], [[14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]], [[536870912, 536870913]]];
    for (const [n, hi] of [[8, 15], [40, 255], [300, 1000000], [1500, 1073741823], [3000, 1073741823], [3000, 63]]) tests.push([arr(r, n, 0, hi)]);
    return tests;
  },
};
