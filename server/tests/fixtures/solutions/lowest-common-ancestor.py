class Solution:
    def lowestCommonAncestor(self, root, p, q):
        import sys
        sys.setrecursionlimit(10000)
        def go(n):
            if not n:
                return None
            if n.val == p or n.val == q:
                return n
            l = go(n.left)
            r = go(n.right)
            if l and r:
                return n
            return l or r
        return go(root).val
