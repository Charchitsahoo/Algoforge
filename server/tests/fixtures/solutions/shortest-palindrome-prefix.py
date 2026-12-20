class Solution:
    def shortestPalindrome(self, s):
        if not s:
            return ''
        t = s + '#' + s[::-1]
        f = [0] * len(t)
        for i in range(1, len(t)):
            k = f[i - 1]
            while k and t[i] != t[k]:
                k = f[k - 1]
            if t[i] == t[k]:
                k += 1
            f[i] = k
        return s[f[-1]:][::-1] + s
