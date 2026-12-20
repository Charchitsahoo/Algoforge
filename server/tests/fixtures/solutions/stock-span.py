class Solution:
    def stockSpans(self, prices):
        st = []; out = []
        for i, x in enumerate(prices):
            while st and prices[st[-1]] <= x:
                st.pop()
            out.append(i - st[-1] if st else i + 1)
            st.append(i)
        return out
