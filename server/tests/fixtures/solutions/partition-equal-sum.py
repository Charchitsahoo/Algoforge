class Solution:
    def canPartitionEqually(self, nums):
        total = sum(nums)
        if total % 2:
            return False
        bits = 1
        for x in nums:
            bits |= bits << x
        return bool((bits >> (total // 2)) & 1)
