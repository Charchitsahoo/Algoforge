class Solution:
    def hasRepeatedValue(self, nums):
        return len(set(nums)) != len(nums)
