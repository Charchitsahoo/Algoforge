class Solution:
    def minutesToRot(self, grid):
        from collections import deque
        R, C = len(grid), len(grid[0])
        dist = {}
        q = deque()
        fresh = 0
        for i in range(R):
            for j in range(C):
                if grid[i][j] == 2:
                    dist[(i, j)] = 0
                    q.append((i, j))
                elif grid[i][j] == 1:
                    fresh += 1
        last = 0
        while q:
            i, j = q.popleft()
            for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if 0 <= a < R and 0 <= b < C and grid[a][b] == 1 and (a, b) not in dist:
                    dist[(a, b)] = dist[(i, j)] + 1
                    last = dist[(a, b)]
                    fresh -= 1
                    q.append((a, b))
        return -1 if fresh else last
