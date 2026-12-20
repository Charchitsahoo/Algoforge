class Solution:
    def eraseOverlapIntervals(self, intervals):
        end = float('-inf'); rem = 0
        for a, b in sorted(intervals, key=lambda p: p[1]):
            if a >= end: end = b
            else: rem += 1
        return rem
