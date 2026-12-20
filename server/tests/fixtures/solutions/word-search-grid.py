class Solution:
    def exist(self, board, word):
        R, C = len(board), len(board[0])
        used = [[False] * C for _ in range(R)]
        def dfs(i, j, k):
            if board[i][j] != word[k]:
                return False
            if k == len(word) - 1:
                return True
            used[i][j] = True
            for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if 0 <= a < R and 0 <= b < C and not used[a][b] and dfs(a, b, k + 1):
                    used[i][j] = False
                    return True
            used[i][j] = False
            return False
        return any(dfs(i, j, 0) for i in range(R) for j in range(C))
