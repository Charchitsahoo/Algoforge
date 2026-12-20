var countIslands = function(grid) {
    const r = grid.length, c = r ? grid[0].length : 0;
    let count = 0;
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
        if (grid[i][j] !== '1') continue;
        count++;
        grid[i][j] = '0';
        const st = [[i, j]];
        while (st.length) {
            const [x, y] = st.pop();
            for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
                if (a >= 0 && a < r && b >= 0 && b < c && grid[a][b] === '1') { grid[a][b] = '0'; st.push([a, b]); }
            }
        }
    }
    return count;
};
