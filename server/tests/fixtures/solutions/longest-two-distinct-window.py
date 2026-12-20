class Solution:
    def longestTwoKinds(self, trees):
        from collections import defaultdict
        cnt = defaultdict(int)
        left = best = 0
        for right, t in enumerate(trees):
            cnt[t] += 1
            while len(cnt) > 2:
                cnt[trees[left]] -= 1
                if cnt[trees[left]] == 0:
                    del cnt[trees[left]]
                left += 1
            best = max(best, right - left + 1)
        return best
