class Solution:
    def removeKdigits(self, num, k):
        st = []
        for c in num:
            while k and st and st[-1] > c:
                st.pop(); k -= 1
            st.append(c)
        while k:
            st.pop(); k -= 1
        return ''.join(st).lstrip('0') or '0'
