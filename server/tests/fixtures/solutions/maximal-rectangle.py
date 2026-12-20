class Solution:
    def maximalRectangle(self, matrix):
        C = len(matrix[0]); h = [0] * (C + 1); best = 0
        for row in matrix:
            for j in range(C):
                h[j] = h[j] + 1 if row[j] == '1' else 0
            st = []
            for j in range(C + 1):
                while st and h[st[-1]] >= h[j]:
                    ht = h[st.pop()]
                    left = st[-1] if st else -1
                    best = max(best, ht * (j - left - 1))
                st.append(j)
        return best
