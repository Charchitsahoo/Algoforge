class Solution:
    def shipWithinDays(self, weights, days):
        def need(c):
            d, cur = 1, 0
            for x in weights:
                if cur + x > c:
                    d += 1; cur = 0
                cur += x
            return d
        lo, hi = max(weights), sum(weights)
        while lo < hi:
            m = (lo + hi) // 2
            if need(m) <= days: hi = m
            else: lo = m + 1
        return lo
