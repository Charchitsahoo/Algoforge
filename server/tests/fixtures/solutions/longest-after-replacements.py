class Solution:
    def longestAfterReplacements(self, s, k):
        cnt = {}
        l = 0
        best = 0
        maxc = 0
        for r, ch in enumerate(s):
            cnt[ch] = cnt.get(ch, 0) + 1
            maxc = max(maxc, cnt[ch])
            if r - l + 1 - maxc > k:
                cnt[s[l]] -= 1
                l += 1
            best = max(best, r - l + 1)
        return best
