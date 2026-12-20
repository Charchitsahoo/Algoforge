class Solution:
    def floodFill(self, image, sr, sc, color):
        g = [row[:] for row in image]
        old = g[sr][sc]
        if old == color:
            return g
        st = [(sr, sc)]
        g[sr][sc] = color
        while st:
            x, y = st.pop()
            for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= a < len(g) and 0 <= b < len(g[0]) and g[a][b] == old:
                    g[a][b] = color
                    st.append((a, b))
        return g
