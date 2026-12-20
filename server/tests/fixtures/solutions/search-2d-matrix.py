class Solution:
    def searchMatrix(self, matrix, target):
        import bisect
        rows = [r[0] for r in matrix]
        i = bisect.bisect_right(rows, target) - 1
        if i < 0:
            return False
        row = matrix[i]
        j = bisect.bisect_left(row, target)
        return j < len(row) and row[j] == target
