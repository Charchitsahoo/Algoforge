class Solution:
    def sortByPopularity(self, nums):
        from collections import Counter
        c = Counter(nums)
        return sorted(nums, key=lambda v: (c[v], -v))
