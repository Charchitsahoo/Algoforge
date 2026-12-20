class Solution:
    def isPerfectSquare(self, num):
        lo, hi = 1, num
        while lo <= hi:
            m = (lo + hi) // 2
            if m * m == num: return True
            if m * m < num: lo = m + 1
            else: hi = m - 1
        return False
