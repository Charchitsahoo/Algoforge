class Solution:
    def canReachEnd(self, nums):
        need = len(nums) - 1
        for i in range(len(nums) - 2, -1, -1):
            if i + nums[i] >= need:
                need = i
        return need == 0
