class Solution:
    def findMinArrowShots(self, points):
        pts = sorted(points, key=lambda p: p[1])
        arrows, pos = 1, pts[0][1]
        for a, b in pts:
            if a > pos:
                arrows += 1; pos = b
        return arrows
