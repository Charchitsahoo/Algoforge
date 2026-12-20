class Solution:
    def smallestDivisor(self, nums, limit):
        lo, hi = 1, max(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if sum(-(-x // mid) for x in nums) <= limit:
                hi = mid
            else:
                lo = mid + 1
        return lo
