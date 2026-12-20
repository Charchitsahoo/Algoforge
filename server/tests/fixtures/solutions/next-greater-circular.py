class Solution:
    def nextGreaterCircular(self, nums):
        n = len(nums)
        ans = [-1] * n
        st = []
        for i in range(2 * n):
            v = nums[i % n]
            while st and nums[st[-1]] < v:
                ans[st.pop()] = v
            if i < n:
                st.append(i)
        return ans
