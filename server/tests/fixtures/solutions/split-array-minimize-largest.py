class Solution:
    def minimizeLargestSum(self, nums, m):
        def pieces(cap):
            c, cur = 1, 0
            for x in nums:
                if cur + x > cap:
                    c += 1
                    cur = x
                else:
                    cur += x
            return c
        lo, hi = max(nums), sum(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if pieces(mid) <= m:
                hi = mid
            else:
                lo = mid + 1
        return lo
