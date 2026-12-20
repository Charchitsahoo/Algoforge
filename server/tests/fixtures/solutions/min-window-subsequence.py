class Solution:
    def minWindow(self, s1, s2):
        best = ''; best_len = float('inf'); i = 0
        while i < len(s1):
            j = 0; k = i
            while k < len(s1) and j < len(s2):
                if s1[k] == s2[j]: j += 1
                k += 1
            if j < len(s2): break
            e = k - 1; j = len(s2) - 1; st = e
            while j >= 0:
                if s1[st] == s2[j]: j -= 1
                st -= 1
            st += 1
            if e - st + 1 < best_len:
                best_len = e - st + 1; best = s1[st:e + 1]
            i = st + 1
        return best
