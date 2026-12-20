import { rng } from '../lib.js';

export default {
  slug: 'tower-of-hanoi-moves',
  title: 'Tower of Hanoi Moves',
  topic: 'recursion-backtracking',
  difficulty: 'easy',
  tags: ['recursion', 'divide-and-conquer'],
  description: `There are three pegs named \`"A"\`, \`"B"\` and \`"C"\`. Peg \`A\` holds \`n\` disks of different sizes, stacked with the smallest on top. In one move you take the top disk of one peg and put it on another peg, and you may never put a larger disk on a smaller one.

Return the sequence of moves of the **minimum length** that moves all disks from peg \`A\` to peg \`C\`. Write each move as a string \`"X->Y"\`, meaning "move the top disk of peg X to peg Y". For \`n = 0\` return an empty list. The shortest solution is unique.`,
  constraints: ['0 <= n <= 11'],
  signature: { name: 'hanoiMoves', params: [{ name: 'n', type: 'int' }], returns: 'string[]' },
  compare: 'exact',
  examples: [
    { args: [1], explanation: 'A single disk goes straight from A to C.' },
    { args: [2], explanation: 'Move the small disk aside to B, the large disk to C, then the small disk onto C.' },
    { args: [0], explanation: 'With no disks there is nothing to move.' },
  ],
  hints: [
    'To move n disks from A to C, first move the top n - 1 disks out of the way.',
    'Move n - 1 disks from A to B (using C as spare), move the largest disk from A to C, then move the n - 1 disks from B to C (using A as spare).',
    'The number of moves is 2^n - 1; the recursion appends moves to one shared list.',
  ],
  approach: `Recursive divide and conquer. hanoi(k, from, to, via): if k == 0 do nothing; otherwise hanoi(k-1, from, via, to), record the move from -> to for the largest of the k disks, then hanoi(k-1, via, to, from). The call hanoi(n, 'A', 'C', 'B') produces exactly 2^n - 1 moves in order, which is the optimal and unique minimum.`,
  timeComplexity: 'O(2^n)',
  spaceComplexity: 'O(n) recursion depth',
  solve([n]) {
    const out = [];
    const go = (k, from, to, via) => {
      if (k === 0) return;
      go(k - 1, from, via, to);
      out.push(`${from}->${to}`);
      go(k - 1, via, to, from);
    };
    go(n, 'A', 'C', 'B');
    return out;
  },
  brute([n]) {
    // iterative: simulate with stacks, alternating the smallest disk and the only other legal move
    const pegs = { A: Array.from({ length: n }, (_, i) => n - i), B: [], C: [] };
    const cycle = n % 2 === 1 ? ['A', 'C', 'B'] : ['A', 'B', 'C'];
    const out = [];
    let small = 0; // index of the peg holding the smallest disk in cycle
    for (let step = 1; step < 2 ** n; step++) {
      if (step % 2 === 1) {
        const from = cycle[small];
        small = (small + 1) % 3;
        const to = cycle[small];
        pegs[to].push(pegs[from].pop());
        out.push(`${from}->${to}`);
      } else {
        const [x, y] = ['A', 'B', 'C'].filter((p) => p !== cycle[small]);
        const tx = pegs[x][pegs[x].length - 1];
        const ty = pegs[y][pegs[y].length - 1];
        if (ty === undefined || (tx !== undefined && tx < ty)) { pegs[y].push(pegs[x].pop()); out.push(`${x}->${y}`); } else { pegs[x].push(pegs[y].pop()); out.push(`${y}->${x}`); }
      }
    }
    return out;
  },
  hidden() {
    rng(6402);
    return Array.from({ length: 12 }, (_, i) => [i]);
  },
};
