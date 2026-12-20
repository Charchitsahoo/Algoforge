class Solution:
    def findJudge(self, n, trust):
        trusts = [0] * (n + 1)
        trusted_by = [0] * (n + 1)
        for a, b in trust:
            trusts[a] += 1
            trusted_by[b] += 1
        for p in range(1, n + 1):
            if trusts[p] == 0 and trusted_by[p] == n - 1:
                return p
        return -1
