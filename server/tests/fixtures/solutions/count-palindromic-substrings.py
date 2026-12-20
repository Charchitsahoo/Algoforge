class Solution:
    def countPalindromicSubstrings(self, s):
        count = 0
        for c in range(2 * len(s) - 1):
            l = c // 2
            r = l + c % 2
            while l >= 0 and r < len(s) and s[l] == s[r]:
                count += 1
                l -= 1
                r += 1
        return count
