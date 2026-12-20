class Solution:
    def countProductBelow(self, nums, k):
        if k <= 1:
            return 0
        prod, left, ans = 1, 0, 0
        for right, x in enumerate(nums):
            prod *= x
            while prod >= k:
                prod //= nums[left]
                left += 1
            ans += right - left + 1
        return ans
