class Solution:
    def findAnagrams(self, s, p):
        out = []
        if len(p) > len(s):
            return out
        need = [0] * 26; have = [0] * 26
        for c in p: need[ord(c) - 97] += 1
        for i, c in enumerate(s):
            have[ord(c) - 97] += 1
            if i >= len(p): have[ord(s[i - len(p)]) - 97] -= 1
            if i >= len(p) - 1 and have == need: out.append(i - len(p) + 1)
        return out
