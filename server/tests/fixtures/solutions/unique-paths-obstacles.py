class Solution:
    def uniquePathsWithObstacles(self, obstacleGrid):
        R, C = len(obstacleGrid), len(obstacleGrid[0])
        dp = [[0] * C for _ in range(R)]
        for i in range(R):
            for j in range(C):
                if obstacleGrid[i][j] == 1:
                    continue
                if i == 0 and j == 0:
                    dp[i][j] = 1
                else:
                    dp[i][j] = (dp[i - 1][j] if i else 0) + (dp[i][j - 1] if j else 0)
        return dp[R - 1][C - 1]
