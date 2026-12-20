import { rng, str } from '../lib.js';

export default {
  slug: 'task-cooldown',
  title: 'Task Scheduler With Cooldown',
  topic: 'heaps-greedy',
  difficulty: 'medium',
  tags: ['greedy', 'heap', 'counting'],
  description: `A processor runs one task per time unit, or idles. Each task is a capital letter in the string \`tasks\`, and tasks may be run in **any order**.

After a task of some letter runs, the processor must wait at least \`n\` time units before it can run the **same letter** again (it may run other letters, or idle, in between). Return the **minimum** number of time units needed to finish all the tasks.`,
  constraints: ['1 <= tasks.length <= 10^4', 'tasks contains only uppercase English letters.', '0 <= n <= 100'],
  signature: { name: 'minimumTime', params: [{ name: 'tasks', type: 'string' }, { name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: ['AAABBB', 2], explanation: 'A B idle A B idle A B: 8 time units.' },
    { args: ['AAABBB', 0], explanation: 'No cooldown, so just run the 6 tasks: 6.' },
    { args: ['AAAAAABCDEFG', 2], explanation: 'A _ _ A _ _ A _ _ A _ _ A _ _ A with the other letters in the gaps: 16.' },
  ],
  hints: [
    'The most frequent letter creates the biggest constraint. Lay it out first with n gaps between its copies.',
    'If the highest frequency is m, there are m - 1 full "blocks" of length n + 1, plus a final partial block holding the letters that tie for the maximum.',
    'The answer is the larger of that formula and the number of tasks (when there are enough other tasks to fill every gap, nothing idles).',
  ],
  approach: `Let \`m\` be the maximum count of any letter and \`c\` the number of letters that reach that count. Arrange the most frequent letters in m - 1 rows of width n + 1, then one last row of width c. That layout takes (m - 1) * (n + 1) + c time units, and any gaps can be filled by other tasks. If the tasks are numerous enough to overflow the layout, no idle time is needed and the answer is the number of tasks. So the answer is max(tasks.length, (m - 1) * (n + 1) + c). A max-heap simulation reaches the same value.`,
  timeComplexity: 'O(L)',
  spaceComplexity: 'O(1)',
  solve([tasks, n]) {
    const cnt = new Array(26).fill(0);
    for (const ch of tasks) cnt[ch.charCodeAt(0) - 65]++;
    const m = Math.max(...cnt);
    const c = cnt.filter((x) => x === m).length;
    return Math.max(tasks.length, (m - 1) * (n + 1) + c);
  },
  brute([tasks, n]) {
    // step-by-step simulation: each time unit run the ready letter with the most tasks left
    const left = new Array(26).fill(0);
    for (const ch of tasks) left[ch.charCodeAt(0) - 65]++;
    const readyAt = new Array(26).fill(0);
    let remaining = tasks.length;
    let t = 0;
    while (remaining > 0) {
      let pick = -1;
      for (let i = 0; i < 26; i++) if (left[i] > 0 && readyAt[i] <= t && (pick < 0 || left[i] > left[pick])) pick = i;
      if (pick >= 0) { left[pick]--; remaining--; readyAt[pick] = t + n + 1; }
      t++;
    }
    return t;
  },
  hidden() {
    const r = rng(3102);
    const tests = [['A', 0], ['A', 5], ['AAABBB', 2], ['AAABBB', 0], ['AAAAAABCDEFG', 2], ['AB', 3], ['AAAA', 1], ['ABCDEF', 50], ['AABB', 1], ['AAABBBCC', 3], ['ABAB', 100], ['AAAAAAAAAA', 0]];
    for (const [len, al, n] of [[20, 'ABC', 2], [100, 'ABCD', 5], [500, 'ABCDEFGHIJ', 20], [3000, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 10], [3000, 'AB', 100], [3000, 'ABC', 50]]) tests.push([str(r, len, al), n]);
    return tests;
  },
};
