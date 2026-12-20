class Solution:
    def longestPalindrome(self, s):
        bs, bl = 0, 1
        def grow(l, r):
            nonlocal bs, bl
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1; r += 1
            ln = r - l - 1
            if ln > bl or (ln == bl and l + 1 < bs):
                bl, bs = ln, l + 1
        for i in range(len(s)):
            grow(i, i); grow(i, i + 1)
        return s[bs:bs + bl]
