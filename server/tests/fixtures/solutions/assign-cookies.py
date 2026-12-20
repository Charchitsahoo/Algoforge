class Solution:
    def findContentChildren(self, g, s):
        g = sorted(g)
        i = 0
        for c in sorted(s):
            if i < len(g) and c >= g[i]:
                i += 1
        return i
