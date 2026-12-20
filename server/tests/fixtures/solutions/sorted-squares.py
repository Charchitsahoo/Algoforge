class Solution:
    def sortedSquares(self, nums):
        n = len(nums)
        out = [0] * n
        l, r = 0, n - 1
        for k in range(n - 1, -1, -1):
            if abs(nums[l]) > abs(nums[r]):
                out[k] = nums[l] ** 2
                l += 1
            else:
                out[k] = nums[r] ** 2
                r -= 1
        return out
