class Solution:
    def countOutOfLine(self, heights):
        return sum(1 for a, b in zip(heights, sorted(heights)) if a != b)
