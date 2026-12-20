export default {
  slug: 'queens-arrangements',
  title: 'Queens That Cannot Attack',
  topic: 'recursion-backtracking',
  difficulty: 'hard',
  tags: ['backtracking', 'bitmask', 'chessboard'],
  description: `Place \`n\` queens on an \`n x n\` chessboard so that no two queens attack each other. A queen attacks every square in its own row, its own column, and both of its diagonals.

Return the **number** of distinct ways to place the \`n\` queens. Two placements are different if some square holds a queen in one but not in the other.`,
  constraints: ['1 <= n <= 12'],
  signature: { name: 'countQueenArrangements', params: [{ name: 'n', type: 'int' }], returns: 'int' },
  compare: 'exact',
  examples: [
    { args: [4], explanation: 'A 4 x 4 board has exactly 2 valid arrangements.' },
    { args: [1], explanation: 'One queen on a 1 x 1 board: one arrangement.' },
    { args: [3], explanation: 'On a 3 x 3 board every placement of 3 queens has two that attack, so the answer is 0.' },
  ],
  hints: [
    'Every row must contain exactly one queen. Place queens one row at a time.',
    'For each row, try every column and skip the ones that share a column or diagonal with an earlier queen.',
    'Track used columns and the two diagonal directions (row + col and row - col) in sets or bitmasks so each check is O(1).',
  ],
  approach: `Backtracking row by row. Keep three sets: occupied columns, occupied "down-right" diagonals (identified by row - col), and occupied "down-left" diagonals (row + col). In row r, try each column c that is free in all three; mark it, recurse into row r + 1, then unmark. When r reaches n, count one arrangement. Bitmasks make the search fast enough for n = 12 (14200 solutions). Symmetry can halve the work but is not needed.`,
  timeComplexity: 'O(n!) in the worst case, far fewer in practice',
  spaceComplexity: 'O(n)',
  solve([n]) {
    const full = (1 << n) - 1;
    const go = (cols, d1, d2) => {
      if (cols === full) return 1;
      let avail = full & ~(cols | d1 | d2);
      let total = 0;
      while (avail) {
        const bit = avail & -avail;
        avail ^= bit;
        total += go(cols | bit, ((d1 | bit) << 1) & full, (d2 | bit) >> 1);
      }
      return total;
    };
    return go(0, 0, 0);
  },
  brute([n]) {
    const col = [];
    let count = 0;
    const go = (row) => {
      if (row === n) { count++; return; }
      for (let c = 0; c < n; c++) {
        let ok = true;
        for (let r = 0; r < row; r++) if (col[r] === c || Math.abs(col[r] - c) === row - r) { ok = false; break; }
        if (ok) { col[row] = c; go(row + 1); }
      }
    };
    go(0);
    return count;
  },
  hidden() { return Array.from({ length: 12 }, (_, i) => [i + 1]); },
};
