import { rng, int, distinct, shuffle } from '../lib.js';

export default {
  slug: 'car-fleet',
  title: 'Car Fleets',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['monotonic-stack', 'sorting', 'math'],
  description: `Cars drive toward a destination \`target\` miles away on a one-lane road. Car \`i\` starts at \`position[i]\` with constant speed \`speed[i]\` (miles per hour). A car cannot pass another: if it catches up it slows to the speed of the car ahead and they travel together as a **fleet** (the meeting instant, even exactly at the destination, forms a fleet). Return the **number of fleets** that arrive at the destination.`,
  constraints: ['1 <= position.length == speed.length <= 5000', '0 < position[i] < target <= 10^6', 'All positions are distinct', '1 <= speed[i] <= 10^6'],
  signature: { name: 'carFleet', params: [{ name: 'target', type: 'int' }, { name: 'position', type: 'int[]' }, { name: 'speed', type: 'int[]' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]], explanation: 'The cars at 10 and 8 form one fleet, the cars at 5 and 3 form another, and the car at 0 is alone: 3 fleets.' },
    { args: [10, [3], [3]], explanation: 'One car forms one fleet.' },
    { args: [100, [1, 3, 5], [4, 2, 1]], explanation: 'All three cars meet each other before the end, forming one fleet.' },
  ],
  hints: [
    'Compute each car’s time to reach the target if it were alone: (target - position) / speed.',
    'Process cars from the one closest to the target backwards.',
    'A car whose solo time is at most the time of the fleet ahead merges into it; otherwise it starts a new fleet.',
  ],
  approach: `Sort cars by position descending. Keep the arrival time of the most recent fleet leader. For each car compute t = (target - pos) / speed; if t is greater than the current leader time it can never catch the fleet ahead, so it leads a new fleet (count it, update the time); otherwise it merges. Compare times as fractions with cross-multiplication to avoid floating point errors.`,
  timeComplexity: 'O(n log n)',
  spaceComplexity: 'O(n)',
  solve([target, pos, sp]) {
    const cars = pos.map((p, i) => [p, sp[i]]).sort((a, b) => b[0] - a[0]);
    let cnt = 0;
    let lead = null;
    for (const [p, s] of cars) {
      const d = target - p;
      if (lead === null || d * lead[1] > lead[0] * s) { cnt++; lead = [d, s]; }
    }
    return cnt;
  },
  brute([target, pos, sp]) {
    // fleet arrival time of a car = max over cars ahead of own time; fleets = distinct arrival times
    const n = pos.length;
    const own = pos.map((p, i) => (target - p) / sp[i]);
    const times = new Set();
    for (let i = 0; i < n; i++) {
      let t = own[i];
      for (let j = 0; j < n; j++) if (pos[j] > pos[i] && own[j] > t) t = own[j];
      times.add(t);
    }
    return times.size;
  },
  hidden() {
    const r = rng(7503);
    const tests = [[12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]], [10, [3], [3]], [100, [0, 2, 4].map((x) => x + 1), [4, 2, 1]], [10, [6, 8], [3, 2]], [10, [0, 4, 2].map((x) => x + 1), [2, 1, 3]], [20, [1, 2, 3], [1, 1, 1]], [20, [1, 2, 3], [3, 2, 1]]];
    for (const [n, T, vs] of [[8, 50, 10], [50, 1000, 20], [300, 100000, 100], [1000, 1000000, 1000000], [5000, 1000000, 10], [5000, 1000000, 1000000]]) {
      tests.push([T, shuffle(r, distinct(r, n, 1, T - 1)), Array.from({ length: n }, () => int(r, 1, vs))]);
    }
    return tests;
  },
};
