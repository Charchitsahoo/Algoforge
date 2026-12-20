class Solution:
    def canRearrange(self, s):
        from collections import Counter
        return max(Counter(s).values()) <= (len(s) + 1) // 2
