class Solution:
    def constructTree(self, preorder, inorder):
        idx = {v: i for i, v in enumerate(inorder)}
        def go(pl, il, ih):
            if il > ih: return None
            v = preorder[pl]; k = idx[v]
            return TreeNode(v, go(pl + 1, il, k - 1), go(pl + 1 + (k - il), k + 1, ih))
        return go(0, 0, len(inorder) - 1)
