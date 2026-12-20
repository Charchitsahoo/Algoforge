class Solution:
    def groupRearranged(self, words):
        d = {}
        for w in words:
            d.setdefault(''.join(sorted(w)), []).append(w)
        return list(d.values())
