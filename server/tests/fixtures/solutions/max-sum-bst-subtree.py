class Solution:
    def maxSumBstSubtree(self, root):
        import sys
        sys.setrecursionlimit(10000)
        best = 0
        INF = float('inf')
        def go(n):
            nonlocal best
            if not n:
                return True, INF, -INF, 0
            lok, lmin, lmax, lsum = go(n.left)
            rok, rmin, rmax, rsum = go(n.right)
            if lok and rok and lmax < n.val < rmin:
                s = lsum + rsum + n.val
                best = max(best, s)
                return True, min(lmin, n.val), max(rmax, n.val), s
            return False, 0, 0, 0
        go(root)
        return best
