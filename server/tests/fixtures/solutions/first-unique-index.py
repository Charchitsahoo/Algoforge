class Solution:
    def firstUniqueIndex(self, nums):
        from collections import Counter
        c = Counter(nums)
        for i, x in enumerate(nums):
            if c[x] == 1:
                return i
        return -1
