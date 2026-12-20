class Solution:
    def rotateClockwise(self, matrix):
        return [list(row) for row in zip(*matrix[::-1])]
