class Solution:
    def hIndex(self, citations):
        s = sorted(citations, reverse=True)
        h = 0
        while h < len(s) and s[h] >= h + 1:
            h += 1
        return h
