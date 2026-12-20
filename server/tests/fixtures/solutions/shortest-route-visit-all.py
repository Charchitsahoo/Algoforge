class Solution:
    def shortestPathLength(self, graph):
        from collections import deque
        n = len(graph)
        full = (1 << n) - 1
        seen = set()
        q = deque()
        for i in range(n):
            seen.add((i, 1 << i))
            q.append((i, 1 << i, 0))
        while q:
            u, mask, d = q.popleft()
            if mask == full:
                return d
            for v in graph[u]:
                s = (v, mask | (1 << v))
                if s not in seen:
                    seen.add(s)
                    q.append((v, mask | (1 << v), d + 1))
        return 0
