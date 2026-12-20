class Solution:
    def longestBalancedRun(self, bits):
        first = {0: -1}
        d = 0
        best = 0
        for i, b in enumerate(bits):
            d += 1 if b else -1
            if d in first:
                best = max(best, i - first[d])
            else:
                first[d] = i
        return best
