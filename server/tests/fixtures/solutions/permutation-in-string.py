class Solution:
    def checkInclusion(self, s1, s2):
        if len(s1) > len(s2):
            return False
        need = [0] * 26; have = [0] * 26
        for c in s1: need[ord(c) - 97] += 1
        for i, c in enumerate(s2):
            have[ord(c) - 97] += 1
            if i >= len(s1): have[ord(s2[i - len(s1)]) - 97] -= 1
            if i >= len(s1) - 1 and have == need: return True
        return False
