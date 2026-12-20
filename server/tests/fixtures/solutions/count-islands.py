from typing import List

class Solution:
    def countIslands(self, grid: List[List[str]]) -> int:
        r = len(grid)
        c = len(grid[0]) if r else 0
        count = 0
        for i in range(r):
            for j in range(c):
                if grid[i][j] != "1":
                    continue
                count += 1
                grid[i][j] = "0"
                st = [(i, j)]
                while st:
                    x, y = st.pop()
                    for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                        if 0 <= a < r and 0 <= b < c and grid[a][b] == "1":
                            grid[a][b] = "0"
                            st.append((a, b))
        return count
