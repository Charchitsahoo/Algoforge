class Solution:
    def isBalanced(self, root):
        def go(n):
            if not n: return 0
            l = go(n.left)
            if l < 0: return -1
            r = go(n.right)
            if r < 0 or abs(l - r) > 1: return -1
            return 1 + max(l, r)
        return go(root) >= 0
