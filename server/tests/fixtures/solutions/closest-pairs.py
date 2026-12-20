class Solution:
    def closestPairs(self, nums):
        s = sorted(nums)
        m = min(s[i] - s[i - 1] for i in range(1, len(s)))
        return [[s[i - 1], s[i]] for i in range(1, len(s)) if s[i] - s[i - 1] == m]
