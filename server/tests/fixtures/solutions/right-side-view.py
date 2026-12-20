class Solution:
    def rightSideView(self, root):
        if not root:
            return []
        out = []
        layer = [root]
        while layer:
            out.append(layer[-1].val)
            layer = [c for n in layer for c in (n.left, n.right) if c]
        return out
