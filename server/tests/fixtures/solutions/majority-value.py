class Solution:
    def findMajority(self, nums):
        from collections import Counter
        c = Counter(nums)
        return max(c, key=c.get)
