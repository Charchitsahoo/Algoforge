class Solution:
    def maxCoins(self, nums):
        p = [1] + list(nums) + [1]
        n = len(p)
        dp = [[0] * n for _ in range(n)]
        for gap in range(2, n):
            for i in range(n - gap):
                j = i + gap
                dp[i][j] = max(dp[i][k] + dp[k][j] + p[i] * p[k] * p[j] for k in range(i + 1, j))
        return dp[0][n - 1]
