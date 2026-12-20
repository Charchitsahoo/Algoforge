class Solution:
    def countPathsWithSum(self, root, target):
        if not root:
            return 0
        from collections import defaultdict
        seen = defaultdict(int)
        seen[0] = 1
        total = 0
        # iterative DFS with explicit enter/exit markers
        stack = [(root, 0, False)]
        while stack:
            node, pre, leaving = stack.pop()
            if leaving:
                seen[pre] -= 1
                continue
            cur = pre + node.val
            total += seen[cur - target]
            seen[cur] += 1
            stack.append((node, cur, True))
            if node.right:
                stack.append((node.right, cur, False))
            if node.left:
                stack.append((node.left, cur, False))
        return total
