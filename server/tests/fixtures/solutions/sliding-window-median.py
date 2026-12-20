class Solution:
    def slidingWindowMedian(self, nums, k):
        import bisect
        win = sorted(nums[:k])
        out = []
        def med():
            return float(win[k // 2]) if k % 2 else (win[k // 2 - 1] + win[k // 2]) / 2.0
        out.append(med())
        for i in range(k, len(nums)):
            win.pop(bisect.bisect_left(win, nums[i - k]))
            bisect.insort(win, nums[i])
            out.append(med())
        return out
