class Solution:
    def findKthNumber(self, m, n, k):
        lo, hi = 1, m * n
        while lo < hi:
            mid = (lo + hi) // 2
            c = sum(min(n, mid // i) for i in range(1, m + 1))
            if c >= k: hi = mid
            else: lo = mid + 1
        return lo
