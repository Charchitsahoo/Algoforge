class Solution:
    def mirrorTree(self, root):
        def mirror(n):
            if not n:
                return None
            n.left, n.right = mirror(n.right), mirror(n.left)
            return n
        return mirror(root)
