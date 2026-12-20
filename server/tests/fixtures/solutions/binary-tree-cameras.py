class Solution:
    def minCameraCover(self, root):
        cams = 0
        def go(n):
            nonlocal cams
            if not n: return 2
            l = go(n.left); r = go(n.right)
            if l == 0 or r == 0:
                cams += 1; return 1
            return 2 if (l == 1 or r == 1) else 0
        if go(root) == 0: cams += 1
        return cams
