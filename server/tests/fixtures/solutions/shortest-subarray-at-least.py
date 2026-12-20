class Solution:
    def shortestSubarrayAtLeast(self, target, nums):
        best = 0
        s = 0
        l = 0
        for r, x in enumerate(nums):
            s += x
            while s >= target:
                if best == 0 or r - l + 1 < best:
                    best = r - l + 1
                s -= nums[l]
                l += 1
        return best
