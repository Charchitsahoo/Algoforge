import { rng, int } from '../lib.js';

export default {
  slug: 'meeting-rooms-needed',
  title: 'Meeting Rooms Needed',
  topic: 'sorting',
  difficulty: 'medium',
  tags: ['sorting', 'intervals', 'sweep-line'],
  description: `You are given an array \`meetings\` where \`meetings[i] = [start, end]\` is a meeting that begins at \`start\` and finishes at \`end\`, with \`start < end\`.

Return the minimum number of rooms needed so that every meeting has a room to itself while it runs. A meeting that ends at time \`t\` frees its room for a meeting that starts at time \`t\`, so those two do **not** overlap.`,
  constraints: ['0 <= meetings.length <= 10^4', 'meetings[i].length == 2', '0 <= start < end <= 10^6'],
  signature: { name: 'minMeetingRooms', params: [{ name: 'meetings', type: 'int[][]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [[[0, 30], [5, 10], [15, 20]]], explanation: 'The meeting [0,30] overlaps both others, but the other two do not overlap each other, so 2 rooms are enough.' },
    { args: [[[7, 10], [2, 4]]], explanation: 'The meetings do not overlap, so one room is enough.' },
    { args: [[[1, 5], [5, 9]]], explanation: 'The second meeting starts exactly when the first ends, so one room works.' },
  ],
  hints: [
    'The answer is the largest number of meetings that are running at the same moment.',
    'Separate the start times from the end times and sort each list.',
    'Sweep through both lists: a start before the next end needs a new room; otherwise a room is freed.',
  ],
  approach: `Sort all start times and all end times separately. Use two pointers: if the next unprocessed start time is smaller than the next unprocessed end time, a meeting begins before any ends, so the number of active rooms goes up and we track the maximum. If the end time is less than or equal to the start time, a meeting finishes first and a room is freed, which also covers back-to-back meetings. A min-heap of end times is an equivalent alternative.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([meetings]) {
    const s = meetings.map((m) => m[0]).sort((a, b) => a - b);
    const e = meetings.map((m) => m[1]).sort((a, b) => a - b);
    let j = 0;
    let rooms = 0;
    let best = 0;
    for (let i = 0; i < s.length; i++) {
      while (e[j] <= s[i]) { j++; rooms--; }
      rooms++;
      best = Math.max(best, rooms);
    }
    return best;
  },
  brute([meetings]) {
    // maximum overlap at any meeting start time (half-open intervals)
    let best = 0;
    for (const [t] of meetings) {
      let c = 0;
      for (const [s, e] of meetings) if (s <= t && t < e) c++;
      best = Math.max(best, c);
    }
    return best;
  },
  hidden() {
    const r = rng(5016);
    const tests = [[[]], [[[1, 2]]], [[[1, 2], [2, 3]]], [[[1, 3], [2, 4]]], [[[1, 10], [2, 9], [3, 8], [4, 7]]], [[[1, 2], [1, 2], [1, 2]]], [[[0, 30], [5, 10], [15, 20]]], [[[0, 1000000], [0, 1000000]]], [[[1, 4], [4, 6], [6, 8], [2, 5], [5, 7]]]];
    const mk = (n, T, maxLen) => Array.from({ length: n }, () => { const s = int(r, 0, T - 1); return [s, Math.min(1000000, s + int(r, 1, maxLen))]; });
    for (const [n, T, L] of [[10, 30, 8], [100, 500, 40], [800, 5000, 200], [2500, 1000000, 100000], [2500, 3000, 30], [3000, 1000, 600]]) tests.push([mk(n, T, L)]);
    return tests;
  },
};
