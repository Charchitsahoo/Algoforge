class Solution:
    def singleNumbers(self, nums):
        x = 0
        for v in nums:
            x ^= v
        low = x & -x
        a = b = 0
        for v in nums:
            if v & low:
                a ^= v
            else:
                b ^= v
        return [min(a, b), max(a, b)]
