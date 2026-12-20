class Solution:
    def singleAmongTriples(self, nums):
        ans = 0
        for b in range(32):
            c = sum((x >> b) & 1 for x in nums)
            if c % 3:
                ans |= 1 << b
        return ans - (1 << 32) if ans >= (1 << 31) else ans
