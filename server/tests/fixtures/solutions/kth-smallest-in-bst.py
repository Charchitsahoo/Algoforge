class Solution:
    def kthSmallest(self, root, k):
        vals = []
        st = []
        n = root
        while n or st:
            while n:
                st.append(n)
                n = n.left
            n = st.pop()
            vals.append(n.val)
            n = n.right
        return vals[k - 1]
