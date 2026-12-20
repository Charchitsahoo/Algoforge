class Solution:
    def maximumGap(self, nums):
        if len(nums) < 2:
            return 0
        n = len(nums); mn, mx = min(nums), max(nums)
        if mn == mx:
            return 0
        g = max(1, -(-(mx - mn) // (n - 1)))
        k = (mx - mn) // g + 1
        bmin = [None] * k; bmax = [None] * k
        for x in nums:
            b = (x - mn) // g
            bmin[b] = x if bmin[b] is None else min(bmin[b], x)
            bmax[b] = x if bmax[b] is None else max(bmax[b], x)
        best = 0; prev = mn
        for b in range(k):
            if bmin[b] is None: continue
            best = max(best, bmin[b] - prev)
            prev = bmax[b]
        return best
