class Solution:
    def findAllMissing(self, nums):
        a = list(nums)
        for v in nums:
            i = abs(v) - 1
            if a[i] > 0:
                a[i] = -a[i]
        return [i + 1 for i in range(len(a)) if a[i] > 0]
