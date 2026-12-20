class Solution:
    def swimInRisingWater(self, elevation):
        n = len(elevation)
        def ok(t):
            if elevation[0][0] > t:
                return False
            seen = {(0, 0)}
            st = [(0, 0)]
            while st:
                i, j = st.pop()
                if (i, j) == (n - 1, n - 1):
                    return True
                for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                    if 0 <= a < n and 0 <= b < n and (a, b) not in seen and elevation[a][b] <= t:
                        seen.add((a, b))
                        st.append((a, b))
            return False
        lo, hi = 0, n * n - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if ok(mid):
                hi = mid
            else:
                lo = mid + 1
        return lo
