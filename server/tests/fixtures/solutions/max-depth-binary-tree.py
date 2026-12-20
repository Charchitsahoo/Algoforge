from typing import Optional

class Solution:
    def maxDepthBinaryTree(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0
        level, d = [root], 0
        while level:
            d += 1
            level = [c for n in level for c in (n.left, n.right) if c]
        return d
