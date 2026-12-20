class Solution:
    def threeSumClosest(self, nums, target):
        a = sorted(nums)
        best = a[0] + a[1] + a[2]
        def better(s):
            return abs(s - target) < abs(best - target) or (abs(s - target) == abs(best - target) and s < best)
        for i in range(len(a) - 2):
            lo, hi = i + 1, len(a) - 1
            while lo < hi:
                s = a[i] + a[lo] + a[hi]
                if better(s): best = s
                if s < target: lo += 1
                elif s > target: hi -= 1
                else: return s
        return best
