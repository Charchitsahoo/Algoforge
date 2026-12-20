class Solution:
    def isIsomorphic(self, s, t):
        f = {}; b = {}
        for x, y in zip(s, t):
            if f.setdefault(x, y) != y or b.setdefault(y, x) != x:
                return False
        return True
