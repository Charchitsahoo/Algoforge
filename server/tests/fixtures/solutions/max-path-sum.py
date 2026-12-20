class Solution:
    def maxPathSum(self, root):
        best = [-10 ** 18]
        def down(n):
            if not n:
                return 0
            l = max(0, down(n.left))
            r = max(0, down(n.right))
            best[0] = max(best[0], n.val + l + r)
            return n.val + max(l, r)
        down(root)
        return best[0]
