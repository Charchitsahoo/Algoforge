class Solution:
    def setZeroes(self, matrix):
        R, C = len(matrix), len(matrix[0])
        rows = {i for i in range(R) for j in range(C) if matrix[i][j] == 0}
        cols = {j for i in range(R) for j in range(C) if matrix[i][j] == 0}
        return [[0 if (i in rows or j in cols) else matrix[i][j] for j in range(C)] for i in range(R)]
