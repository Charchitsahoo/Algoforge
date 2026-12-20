class Solution:
    def wordBreak(self, s, wordDict):
        n = len(s)
        ok = [False] * (n + 1)
        ok[0] = True
        for i in range(1, n + 1):
            for w in wordDict:
                if len(w) <= i and ok[i - len(w)] and s[i - len(w):i] == w:
                    ok[i] = True
                    break
        return ok[n]
