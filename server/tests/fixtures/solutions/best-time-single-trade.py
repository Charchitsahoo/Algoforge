class Solution:
    def maxProfit(self, prices):
        mn = float('inf'); best = 0
        for x in prices:
            best = max(best, x - mn); mn = min(mn, x)
        return best
