class Solution:
    def countBridges(self, n, edges):
        import sys
        sys.setrecursionlimit(10000)
        g = [[] for _ in range(n)]
        for a, b in edges:
            g[a].append(b)
            g[b].append(a)
        disc = [-1] * n
        low = [0] * n
        timer = [0]
        bridges = [0]
        def dfs(u, p):
            disc[u] = low[u] = timer[0]
            timer[0] += 1
            for v in g[u]:
                if v == p:
                    continue
                if disc[v] == -1:
                    dfs(v, u)
                    low[u] = min(low[u], low[v])
                    if low[v] > disc[u]:
                        bridges[0] += 1
                else:
                    low[u] = min(low[u], disc[v])
        for i in range(n):
            if disc[i] == -1:
                dfs(i, -1)
        return bridges[0]
