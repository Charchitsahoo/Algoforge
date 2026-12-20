class Solution:
    def shortestPathBinaryMatrix(self, grid):
        from collections import deque
        n = len(grid)
        if grid[0][0] or grid[n - 1][n - 1]:
            return -1
        dist = {(0, 0): 1}
        q = deque([(0, 0)])
        while q:
            x, y = q.popleft()
            if (x, y) == (n - 1, n - 1):
                return dist[(x, y)]
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    a, b = x + dx, y + dy
                    if 0 <= a < n and 0 <= b < n and grid[a][b] == 0 and (a, b) not in dist:
                        dist[(a, b)] = dist[(x, y)] + 1
                        q.append((a, b))
        return -1
