class Solution:
    def addWithoutPlus(self, a, b):
        mask = 0xFFFFFFFF
        while b != 0:
            a, b = (a ^ b) & mask, ((a & b) << 1) & mask
        return a if a < (1 << 31) else a - (1 << 32)
