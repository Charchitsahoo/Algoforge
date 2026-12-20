class Solution:
    def floorSquareRoot(self, x):
        lo, hi, ans = 0, min(x, 46341), 0
        while lo <= hi:
            mid = (lo + hi) // 2
            if mid * mid <= x:
                ans = mid
                lo = mid + 1
            else:
                hi = mid - 1
        return ans
