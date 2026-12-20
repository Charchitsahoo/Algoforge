class Solution:
    def longestArithSeqLength(self, nums):
        maps = [dict() for _ in nums]
        best = 2
        for i in range(len(nums)):
            for j in range(i):
                d = nums[i] - nums[j]
                l = maps[j].get(d, 1) + 1
                if l > maps[i].get(d, 0):
                    maps[i][d] = l
                best = max(best, l)
        return best
