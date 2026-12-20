class Solution:
    def numEnclaves(self, grid):
        R, C = len(grid), len(grid[0])
        seen = set()
        st = []
        for i in range(R):
            for j in range(C):
                if grid[i][j] == 1 and (i in (0, R - 1) or j in (0, C - 1)):
                    seen.add((i, j))
                    st.append((i, j))
        while st:
            x, y = st.pop()
            for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= a < R and 0 <= b < C and grid[a][b] == 1 and (a, b) not in seen:
                    seen.add((a, b))
                    st.append((a, b))
        return sum(v for row in grid for v in row) - len(seen)
