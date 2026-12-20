class Solution:
    def zigzagLevelOrder(self, root):
        if not root: return []
        out = []; q = [root]; rev = False
        while q:
            vals = [n.val for n in q]
            out.append(vals[::-1] if rev else vals)
            rev = not rev
            q = [c for n in q for c in (n.left, n.right) if c]
        return out
