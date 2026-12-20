class Solution:
    def reverseBits(self, n):
        u = n & 0xFFFFFFFF
        r = int(format(u, '032b')[::-1], 2)
        return r - (1 << 32) if r >= (1 << 31) else r
