class Solution:
    def countRangeSums(self, nums, lower, upper):
        import bisect
        P = [0]
        for x in nums:
            P.append(P[-1] + x)
        def go(a):
            if len(a) <= 1:
                return a, 0
            m = len(a) // 2
            L, cl = go(a[:m])
            R, cr = go(a[m:])
            cnt = cl + cr
            lo = hi = 0
            for x in L:
                while lo < len(R) and R[lo] - x < lower:
                    lo += 1
                while hi < len(R) and R[hi] - x <= upper:
                    hi += 1
                cnt += hi - lo
            return sorted(L + R), cnt
        return go(P)[1]
