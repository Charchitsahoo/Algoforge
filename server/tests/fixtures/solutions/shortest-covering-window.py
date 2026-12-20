class Solution:
    def shortestCoveringWindow(self, s, t):
        from collections import Counter
        need = Counter(t)
        missing = len(t)
        l = 0
        best = 0
        for r, ch in enumerate(s):
            if need[ch] > 0:
                missing -= 1
            need[ch] -= 1
            if missing == 0:
                while need[s[l]] < 0:
                    need[s[l]] += 1
                    l += 1
                length = r - l + 1
                if best == 0 or length < best:
                    best = length
                need[s[l]] += 1
                missing += 1
                l += 1
        return best
