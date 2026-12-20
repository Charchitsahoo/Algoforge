class Solution:
    def largestRectangle(self, heights):
        st = []
        best = 0
        h = heights + [0]
        for i, cur in enumerate(h):
            while st and h[st[-1]] >= cur:
                height = h[st.pop()]
                left = st[-1] if st else -1
                best = max(best, height * (i - left - 1))
            st.append(i)
        return best
