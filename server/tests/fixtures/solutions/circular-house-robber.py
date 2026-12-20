class Solution:
    def maxLootCircular(self, nums):
        if len(nums) == 1:
            return nums[0]
        def line(a):
            prev = cur = 0
            for x in a:
                prev, cur = cur, max(cur, prev + x)
            return cur
        return max(line(nums[:-1]), line(nums[1:]))
